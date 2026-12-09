import { describe, it, expect } from 'vitest'
import { myEntryPayment, isPaidStatus } from '../../src/lib/teamPayment.js'

const nationalsTeam = {
  id: 146,
  nationals_event: { open: true },
  diver1_member_id: 'pat',
  diver2_member_id: 'shane',
  payment_status: 'paid',
  diver2_payment_status: 'pending',
}

describe('myEntryPayment', () => {
  it("shows a Nationals Diver 2 their own fee, not their partner's", () => {
    const me = myEntryPayment(nationalsTeam, 'shane')
    expect(me).toMatchObject({ slot: 2, status: 'pending', paid: false, ownFee: true })
    expect(me.confirmPath).toBe('/nationals/confirm?team=146&slot=2')
  })

  it("shows Diver 1 the team's payment status", () => {
    expect(myEntryPayment(nationalsTeam, 'pat')).toMatchObject({ slot: 1, status: 'paid', paid: true, ownFee: false, confirmPath: null })
  })

  it('treats a missing Diver 2 status as pending and waived as paid', () => {
    expect(myEntryPayment({ ...nationalsTeam, diver2_payment_status: null }, 'shane').status).toBe('pending')
    expect(myEntryPayment({ ...nationalsTeam, diver2_payment_status: 'waived' }, 'shane').paid).toBe(true)
  })

  it('uses the single team payment for other competitions', () => {
    const club = { ...nationalsTeam, nationals_event: null, diver2_payment_status: 'pending' }
    expect(myEntryPayment(club, 'shane')).toMatchObject({ slot: 2, status: 'paid', paid: true, ownFee: false })
  })

  it('handles no team', () => {
    expect(myEntryPayment(null, 'x').paid).toBe(false)
  })
})

describe('isPaidStatus', () => {
  it('accepts paid and waived only', () => {
    expect(isPaidStatus('paid')).toBe(true)
    expect(isPaidStatus('waived')).toBe(true)
    expect(isPaidStatus('pending')).toBe(false)
    expect(isPaidStatus(undefined)).toBe(false)
  })
})
