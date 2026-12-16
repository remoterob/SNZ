// Shared AGM helpers (online attendance, start-time wording).

export const AGM_ONLINE_PATH = '/nationals/agm-online'

// The AGM runs at Nationals after day-one weigh-in, so the start can slip.
export const AGM_START_CAVEAT =
  'subject to the competition weigh-in finishing and any protests being dealt with'

export const AGM_START_LABEL = `6pm, Thursday 21 January 2027, ${AGM_START_CAVEAT}`

// The Meet button appears this long before the scheduled start.
export const JOIN_LEAD_MS = 60 * 60 * 1000

// Same rule as AGM voting and the agm_join_link() database function.
export function isEligibleMember(m) {
  return !!m && m.payment_status === 'paid' && m.membership_status === 'active'
}

// True from 1 hour before the start until the meeting is closed. There is
// no fixed end time, so a late start (weigh-in, protests) never locks anyone out.
export function isJoinWindowOpen(meeting, now = new Date()) {
  if (!meeting?.meeting_date) return false
  if (!['published', 'open'].includes(meeting.status)) return false
  const start = new Date(meeting.meeting_date).getTime()
  return now.getTime() >= start - JOIN_LEAD_MS
}

// What the online-attendance card should show.
//   loading | signin | not_member | closed | register | registered | join
export function onlineCardState({ loading, session, member, meeting, registered, now = new Date() }) {
  if (loading) return 'loading'
  if (meeting?.status === 'closed') return 'closed'
  if (!session) return 'signin'
  if (!isEligibleMember(member)) return 'not_member'
  if (!registered) return 'register'
  return isJoinWindowOpen(meeting, now) ? 'join' : 'registered'
}
