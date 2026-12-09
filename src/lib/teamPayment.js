// Which entry-fee status belongs to the signed-in member on a team.
//
// At Nationals every diver pays their own fee: Diver 1's lives in
// payment_status, Diver 2's in diver2_payment_status. The membership
// dashboard used to show payment_status to everyone, so a Diver 2 whose
// partner had paid saw "✓ Paid" on an entry they still owed money on.
// Other competitions take one payment for the whole team, so there the
// team's payment_status is everyone's status.

const PAID_STATUSES = ['paid', 'waived']

export function isPaidStatus(status) {
  return PAID_STATUSES.includes(status)
}

export function myEntryPayment(team, memberId) {
  if (!team) return { slot: null, status: null, paid: false, ownFee: false, confirmPath: null }
  let slot = null
  if (memberId && team.diver1_member_id === memberId) slot = 1
  else if (memberId && team.diver2_member_id === memberId) slot = 2
  else if (memberId && team.diver3_member_id === memberId) slot = 3

  const ownFee = !!team.nationals_event && slot === 2
  const status = ownFee ? (team.diver2_payment_status || 'pending') : team.payment_status
  return {
    slot,
    status,
    paid: isPaidStatus(status),
    ownFee,
    // Diver 2 confirms and pays on the same page their invite email links to.
    confirmPath: ownFee ? `/nationals/confirm?team=${team.id}&slot=2` : null,
  }
}
