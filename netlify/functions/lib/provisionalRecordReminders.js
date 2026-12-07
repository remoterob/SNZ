// Daily "this provisional record is due to be made active" reminder for the
// national records keeper.
//
// A national record published as provisional sits in a 30-day dispute period
// (nz_records.provisional / provisional_since). Once that period is up the
// records keeper needs to make it active, so this emails him a list of every
// provisional record that has passed 30 days.
//
// Called from runBackup() so it piggybacks on the existing daily schedule.
// Each record is emailed about once per provisional period: after a successful
// send, nz_records.provisional_reminder_sent_at (migration 047) is stamped, and
// a record only counts as due again if it is made provisional afresh (which
// moves provisional_since past that stamp).

const RECIPIENT = 'Blair.Herbert@gmail.com'
const PROVISIONAL_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000
const ADMIN_URL = 'https://spearfishingnz.netlify.app/records/admin'

// When the provisional period started. Older records may predate
// provisional_since; fall back to when the record was created.
const provisionalStart = r => r.provisional_since || r.created_at || null

// Pure: which of these records should be emailed about now?
function findDueRecords(records, now, days = PROVISIONAL_DAYS) {
  const cutoff = now.getTime() - days * DAY_MS
  return (records || []).filter(r => {
    if (!r || !r.provisional) return false
    const start = provisionalStart(r)
    const startMs = start ? new Date(start).getTime() : NaN
    if (!Number.isFinite(startMs) || startMs > cutoff) return false
    // Already reminded during this provisional period?
    if (r.provisional_reminder_sent_at) {
      const sentMs = new Date(r.provisional_reminder_sent_at).getTime()
      if (Number.isFinite(sentMs) && sentMs >= startMs) return false
    }
    return true
  })
}

const nzDate = d => new Date(d).toLocaleDateString('en-NZ', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Pacific/Auckland',
})

function divisionsOf(r) {
  if (Array.isArray(r.divisions) && r.divisions.length) return r.divisions.join(' / ')
  return r.division || ''
}

// Pure: the email for a list of due records.
function buildReminderEmail(records, now) {
  const n = records.length
  const lines = [
    'Hi Blair,',
    '',
    `${n === 1 ? 'This provisional national record has' : `These ${n} provisional national records have`} ` +
      `passed the ${PROVISIONAL_DAYS}-day provisional period and ${n === 1 ? 'is' : 'are'} due to be made active:`,
    '',
  ]
  for (const r of records) {
    const start = provisionalStart(r)
    const days = Math.floor((now.getTime() - new Date(start).getTime()) / DAY_MS)
    const div = divisionsOf(r)
    lines.push(
      `  • ${r.species || 'Unknown species'}${r.weight_kg ? `, ${r.weight_kg} kg` : ''}` +
      ` — ${r.diver || 'Unknown diver'}${div ? ` (${div})` : ''}`,
      `    Provisional since ${nzDate(start)} (${days} days)`,
    )
  }
  lines.push(
    '',
    `To make a record active, open Records Admin and click "⚠ Provisional" on it: ${ADMIN_URL}`,
    '',
    'You will only get this email once per record.',
    '',
    '— Spearfishing New Zealand (automated daily check)',
  )
  return {
    to: RECIPIENT,
    subject: n === 1
      ? `SNZ — provisional record due to be made active: ${records[0].species || 'record'}`
      : `SNZ — ${n} provisional records due to be made active`,
    text: lines.join('\n'),
  }
}

// Find due records, send one email listing them, then mark them reminded.
// supabase and sendEmail are passed in so this can be tested without a
// database or a real email.
async function sendProvisionalRecordReminders({ supabase, sendEmail, now = new Date() }) {
  const { data, error } = await supabase
    .from('nz_records')
    .select('id, species, weight_kg, diver, division, divisions, provisional, provisional_since, provisional_reminder_sent_at, created_at')
    .eq('provisional', true)
  if (error) throw error

  const due = findDueRecords(data, now)
  if (!due.length) {
    console.log('No provisional records due to be made active — no reminder sent')
    return { due: 0, sent: false }
  }

  await sendEmail(buildReminderEmail(due, now))

  const { error: markErr } = await supabase
    .from('nz_records')
    .update({ provisional_reminder_sent_at: now.toISOString() })
    .in('id', due.map(r => r.id))
  if (markErr) {
    // The email went out but the stamp didn't stick, so tomorrow's run would
    // repeat it. Surface loudly rather than silently re-sending.
    console.error('Provisional reminder sent but marking records failed:', markErr.message)
    throw markErr
  }

  console.log(`Provisional record reminder sent to ${RECIPIENT}: ${due.length} record(s)`)
  return { due: due.length, sent: true }
}

module.exports = {
  RECIPIENT,
  PROVISIONAL_DAYS,
  findDueRecords,
  buildReminderEmail,
  sendProvisionalRecordReminders,
}
