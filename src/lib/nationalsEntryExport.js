// Column set for the Nationals Admin "Export CSV" of entries.
//
// Every field an entrant gives us goes in the export: each diver's profile
// details, emergency contact, events, payment, and their merch order split
// into its own columns (t-shirt, jacket, meals) so it can be sorted and
// totalled in a spreadsheet.
//
// Rows are comp_teams records enriched by NationalsAdmin with `_d1` / `_d2`
// member profiles.

const fmtDate = v => (v ? new Date(v).toLocaleString('en-NZ') : '')
const yesNo = v => (v == null ? '' : v ? 'Yes' : 'No')
const dollars = cents => (cents ? (cents / 100).toFixed(2) : '')

// Keys in nationals_event that are settings, not events entered.
const NON_EVENT_KEYS = new Set(['is_individual', 'safety_diver_name'])

export function eventNames(team, labels = {}) {
  return Object.entries(team.nationals_event || {})
    .filter(([k, v]) => v === true && !NON_EVENT_KEYS.has(k))
    .map(([k]) => labels[k] || k)
    .join('; ')
}

function merchColumns(n) {
  const m = t => t[`merch_d${n}`] || {}
  return [
    { label: `D${n} T-Shirt`, value: t => (m(t).shirt?.size ? 'Yes' : '') },
    { label: `D${n} T-Shirt Gender`, value: t => m(t).shirt?.gender || '' },
    { label: `D${n} T-Shirt Size`, value: t => m(t).shirt?.size || '' },
    { label: `D${n} Jacket`, value: t => (m(t).jacket?.size ? 'Yes' : '') },
    { label: `D${n} Jacket Gender`, value: t => m(t).jacket?.gender || '' },
    { label: `D${n} Jacket Size`, value: t => m(t).jacket?.size || '' },
    { label: `D${n} Meals`, value: t => m(t).meal_qty || '' },
  ]
}

function diverColumns(n) {
  const d = t => t[`_d${n}`] || {}
  const email = t => d(t).email || (n === 1 ? t.diver1_email : t.diver2_email) || ''
  const payment = n === 1 ? 'payment_status' : 'diver2_payment_status'
  const present = t => n === 1 || !!(t._d2 || t.diver2_email)
  return [
    { label: `Diver ${n}`, value: t => d(t).name || '' },
    { label: `Diver ${n} Email`, value: email },
    { label: `Diver ${n} Phone`, value: t => d(t).phone || '' },
    { label: `Diver ${n} Club`, value: t => d(t).club || '' },
    { label: `Diver ${n} Region`, value: t => d(t).region || '' },
    { label: `Diver ${n} Gender`, value: t => d(t).gender || '' },
    { label: `Diver ${n} DOB`, value: t => d(t).dob || '' },
    { label: `Diver ${n} Member No`, value: t => d(t).member_number || '' },
    { label: `Diver ${n} Emergency Contact`, value: t => d(t).emergency_contact || '' },
    { label: `Diver ${n} Emergency Phone`, value: t => d(t).emergency_phone || '' },
    { label: `D${n} Payment`, value: t => (present(t) ? t[payment] || '' : '') },
    ...merchColumns(n),
  ]
}

export function nationalsEntryColumns(labels = {}) {
  return [
    { label: 'Team Name', value: t => t.team_name || '' },
    { label: 'Type', value: t => (t.nationals_event?.is_individual ? 'Individual' : 'Pair') },
    { label: 'Status', value: t => t.status || '' },
    { label: 'Events', value: t => eventNames(t, labels) },
    ...diverColumns(1),
    ...diverColumns(2),
    { label: 'Diver 2 Accepted', value: t => fmtDate(t.diver2_accepted_at) },
    { label: 'Entry Fee ($)', value: t => dollars(t.entry_fee_cents) },
    { label: 'Safety Diver', value: t => t.nationals_event?.safety_diver_name || '' },
    { label: 'Boat Name', value: t => t.boat_name || '' },
    { label: 'Boat Details', value: t => t.boat_details || '' },
    { label: 'Rules Accepted', value: t => yesNo(t.rules_accepted) },
    { label: 'Waiver Accepted', value: t => yesNo(t.waiver_accepted) },
    { label: 'Checked In', value: t => yesNo(t.checked_in) },
    { label: 'Paid At', value: t => fmtDate(t.paid_at) },
    { label: 'Withdrawn At', value: t => fmtDate(t.withdrawn_at) },
    { label: 'Stripe PI', value: t => t.stripe_payment_intent_id || t.stripe_payment_intent || '' },
    { label: 'Registered', value: t => fmtDate(t.registered_at || t.created_at) },
    { label: 'Team ID', value: t => t.id || '' },
  ]
}
