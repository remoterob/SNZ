import { describe, it, expect } from 'vitest'
import { isEligibleMember, isJoinWindowOpen, onlineCardState, AGM_ONLINE_PATH } from '../../src/lib/agm.js'

const start = '2027-01-21T05:00:00Z' // 6pm NZDT Thu 21 Jan 2027
const at = (iso) => new Date(iso)
const paid = { id: 'm1', payment_status: 'paid', membership_status: 'active' }
const mtg = (status = 'published') => ({ id: 'g1', status, meeting_date: start })

describe('AGM online attendance', () => {
  it('uses the newsletter deep link path', () => {
    expect(AGM_ONLINE_PATH).toBe('/nationals/agm-online')
  })

  it('only treats paid, active members as eligible', () => {
    expect(isEligibleMember(paid)).toBe(true)
    expect(isEligibleMember({ ...paid, payment_status: 'pending' })).toBe(false)
    expect(isEligibleMember({ ...paid, membership_status: 'expired' })).toBe(false)
    expect(isEligibleMember(null)).toBe(false)
  })

  it('opens the join window 1 hour before the start, with no fixed end', () => {
    expect(isJoinWindowOpen(mtg(), at('2027-01-21T03:59:00Z'))).toBe(false)
    expect(isJoinWindowOpen(mtg(), at('2027-01-21T04:00:00Z'))).toBe(true)
    // Late start after weigh-in / protests: still open hours later
    expect(isJoinWindowOpen(mtg('open'), at('2027-01-21T09:30:00Z'))).toBe(true)
  })

  it('closes the join window once the meeting is closed', () => {
    expect(isJoinWindowOpen(mtg('closed'), at('2027-01-21T05:30:00Z'))).toBe(false)
    expect(isJoinWindowOpen(mtg('draft'), at('2027-01-21T05:30:00Z'))).toBe(false)
  })

  it('walks the card through sign-in, membership, register and join', () => {
    const base = { loading: false, session: { user: {} }, member: paid, meeting: mtg(), registered: false, now: at('2027-01-10T00:00:00Z') }
    expect(onlineCardState({ ...base, loading: true })).toBe('loading')
    expect(onlineCardState({ ...base, session: null, member: null })).toBe('signin')
    expect(onlineCardState({ ...base, member: { ...paid, payment_status: 'unpaid' } })).toBe('not_member')
    expect(onlineCardState(base)).toBe('register')
    expect(onlineCardState({ ...base, registered: true })).toBe('registered')
    expect(onlineCardState({ ...base, registered: true, now: at('2027-01-21T04:30:00Z') })).toBe('join')
    expect(onlineCardState({ ...base, meeting: mtg('closed') })).toBe('closed')
  })
})
