import { describe, it, expect, vi } from 'vitest'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const {
  RECIPIENT, findDueRecords, buildReminderEmail, sendProvisionalRecordReminders,
} = require('../../netlify/functions/lib/provisionalRecordReminders.js')

const NOW = new Date('2026-12-07T18:00:00Z')
const daysAgo = n => new Date(NOW.getTime() - n * 86400000).toISOString()

const rec = (over = {}) => ({
  id: 1, species: 'Kingfish', weight_kg: 32.4, diver: 'Jane Diver',
  divisions: ['Open', "Women's"], division: 'Open',
  provisional: true, provisional_since: daysAgo(31), provisional_reminder_sent_at: null,
  created_at: daysAgo(40), ...over,
})

describe('findDueRecords', () => {
  it('picks provisional records past 30 days', () => {
    expect(findDueRecords([rec()], NOW).map(r => r.id)).toEqual([1])
  })
  it('includes a record at exactly 30 days', () => {
    expect(findDueRecords([rec({ provisional_since: daysAgo(30) })], NOW)).toHaveLength(1)
  })
  it('skips records still inside the 30 days', () => {
    expect(findDueRecords([rec({ provisional_since: daysAgo(29) })], NOW)).toHaveLength(0)
  })
  it('skips records that are not provisional', () => {
    expect(findDueRecords([rec({ provisional: false })], NOW)).toHaveLength(0)
  })
  it('skips records already reminded during this provisional period', () => {
    expect(findDueRecords([rec({ provisional_reminder_sent_at: daysAgo(1) })], NOW)).toHaveLength(0)
  })
  it('reminds again if the record was made provisional afresh after the last reminder', () => {
    const r = rec({ provisional_reminder_sent_at: daysAgo(100), provisional_since: daysAgo(35) })
    expect(findDueRecords([r], NOW)).toHaveLength(1)
  })
  it('falls back to created_at when provisional_since is missing', () => {
    expect(findDueRecords([rec({ provisional_since: null, created_at: daysAgo(45) })], NOW)).toHaveLength(1)
    expect(findDueRecords([rec({ provisional_since: null, created_at: daysAgo(5) })], NOW)).toHaveLength(0)
    expect(findDueRecords([rec({ provisional_since: null, created_at: null })], NOW)).toHaveLength(0)
  })
})

describe('buildReminderEmail', () => {
  it('goes to Blair and lists each record', () => {
    const email = buildReminderEmail([rec(), rec({ id: 2, species: 'Snapper', weight_kg: 9.1, diver: 'Sam', divisions: null, division: 'Junior U18' })], NOW)
    expect(email.to).toBe('Blair.Herbert@gmail.com')
    expect(email.subject).toMatch(/2 provisional records due to be made active/)
    expect(email.text).toContain("Kingfish, 32.4 kg — Jane Diver (Open / Women's)")
    expect(email.text).toContain('Snapper, 9.1 kg — Sam (Junior U18)')
    expect(email.text).toContain('(31 days)')
    expect(email.text).toContain('records/admin')
  })
  it('uses a singular subject for one record', () => {
    expect(buildReminderEmail([rec()], NOW).subject).toMatch(/provisional record due to be made active: Kingfish/)
  })
})

// Minimal stand-in for the supabase query builder calls the job makes.
function fakeSupabase(rows, { updateError = null } = {}) {
  const updates = []
  return {
    updates,
    from: () => ({
      select: () => ({
        eq: async (col, val) => ({ data: rows.filter(r => r[col] === val), error: null }),
      }),
      update: patch => ({
        in: async (col, ids) => { updates.push({ patch, ids }); return { error: updateError } },
      }),
    }),
  }
}

describe('sendProvisionalRecordReminders', () => {
  it('sends one email for all due records and marks them', async () => {
    const supabase = fakeSupabase([
      rec({ id: 1 }),
      rec({ id: 2, provisional_since: daysAgo(10) }),
      rec({ id: 3, provisional: false }),
      rec({ id: 4, provisional_since: daysAgo(60) }),
    ])
    const sendEmail = vi.fn().mockResolvedValue({})
    const res = await sendProvisionalRecordReminders({ supabase, sendEmail, now: NOW })
    expect(res).toEqual({ due: 2, sent: true })
    expect(sendEmail).toHaveBeenCalledTimes(1)
    expect(sendEmail.mock.calls[0][0].to).toBe(RECIPIENT)
    expect(supabase.updates).toEqual([{ patch: { provisional_reminder_sent_at: NOW.toISOString() }, ids: [1, 4] }])
  })

  it('sends nothing when no records are due', async () => {
    const supabase = fakeSupabase([rec({ provisional_since: daysAgo(3) })])
    const sendEmail = vi.fn()
    const res = await sendProvisionalRecordReminders({ supabase, sendEmail, now: NOW })
    expect(res).toEqual({ due: 0, sent: false })
    expect(sendEmail).not.toHaveBeenCalled()
    expect(supabase.updates).toEqual([])
  })

  it('does not repeat on the next run once records are marked', async () => {
    const rows = [rec({ id: 1 })]
    const supabase = fakeSupabase(rows)
    const sendEmail = vi.fn().mockResolvedValue({})
    await sendProvisionalRecordReminders({ supabase, sendEmail, now: NOW })
    // Apply the stamp the job wrote, then run again a day later.
    rows[0].provisional_reminder_sent_at = supabase.updates[0].patch.provisional_reminder_sent_at
    const tomorrow = new Date(NOW.getTime() + 86400000)
    const res = await sendProvisionalRecordReminders({ supabase, sendEmail, now: tomorrow })
    expect(res.sent).toBe(false)
    expect(sendEmail).toHaveBeenCalledTimes(1)
  })

  it('does not mark records if the email fails, so they are retried tomorrow', async () => {
    const supabase = fakeSupabase([rec()])
    const sendEmail = vi.fn().mockRejectedValue(new Error('Resend 500'))
    await expect(sendProvisionalRecordReminders({ supabase, sendEmail, now: NOW })).rejects.toThrow('Resend 500')
    expect(supabase.updates).toEqual([])
  })
})
