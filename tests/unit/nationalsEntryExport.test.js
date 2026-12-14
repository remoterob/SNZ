import { describe, it, expect } from 'vitest'
import { toCSV } from '../../src/lib/csvExport'
import { nationalsEntryColumns, eventNames } from '../../src/lib/nationalsEntryExport'

const team = {
  id: 'team-1',
  team_name: 'Reef Raiders',
  status: 'active',
  payment_status: 'paid',
  diver2_payment_status: 'pending',
  diver2_email: 'b@example.com',
  entry_fee_cents: 25000,
  registered_at: '2026-11-01T00:00:00Z',
  rules_accepted: true,
  nationals_event: { open: true, womens: false, finswim_d1: true, safety_diver_name: 'Sam' },
  merch_d1: { jacket: null, shirt: { gender: 'Male', size: 'L' }, meal_qty: 2 },
  merch_d2: { jacket: { gender: 'Female', size: 'S' }, shirt: null, meal_qty: 0 },
  _d1: { name: 'Ana', email: 'a@example.com', phone: '021', club: 'Akl', emergency_contact: 'Mum', emergency_phone: '022' },
  _d2: null,
}

function row(t) {
  const cols = nationalsEntryColumns({ open: 'Open', finswim_d1: 'FinSwim D1' })
  return Object.fromEntries(cols.map(c => [c.label, c.value(t)]))
}

describe('nationalsEntryColumns', () => {
  it('splits each diver’s t-shirt, jacket and meals into their own columns', () => {
    const r = row(team)
    expect(r['D1 T-Shirt']).toBe('Yes')
    expect(r['D1 T-Shirt Gender']).toBe('Male')
    expect(r['D1 T-Shirt Size']).toBe('L')
    expect(r['D1 Jacket']).toBe('')
    expect(r['D1 Meals']).toBe(2)
    expect(r['D2 T-Shirt']).toBe('')
    expect(r['D2 Jacket Size']).toBe('S')
    expect(r['D2 Meals']).toBe('')
  })

  it('includes contact, emergency and team details', () => {
    const r = row(team)
    expect(r['Diver 1 Phone']).toBe('021')
    expect(r['Diver 1 Emergency Contact']).toBe('Mum')
    expect(r['Diver 1 Emergency Phone']).toBe('022')
    expect(r['Diver 2 Email']).toBe('b@example.com')
    expect(r['D2 Payment']).toBe('pending')
    expect(r['Safety Diver']).toBe('Sam')
    expect(r['Rules Accepted']).toBe('Yes')
    expect(r['Entry Fee ($)']).toBe('250.00')
    expect(r['Registered']).not.toBe('')
  })

  it('copes with entries that have no merch at all', () => {
    const r = row({ ...team, merch_d1: null, merch_d2: undefined })
    expect(r['D1 T-Shirt Size']).toBe('')
    expect(r['D2 Jacket']).toBe('')
  })

  it('produces a CSV with one header row and one row per entry', () => {
    const csv = toCSV([team], nationalsEntryColumns())
    const lines = csv.split('\r\n')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toContain('D1 T-Shirt Size')
    expect(lines[1]).toContain('Reef Raiders')
  })
})

describe('eventNames', () => {
  it('lists entered events only, skipping settings', () => {
    expect(eventNames(team, { open: 'Open' })).toBe('Open; finswim_d1')
  })
})
