// Nationals team events run on different days, each its own pairs comp, so a
// diver may have a different partner for each. Entries live in three "lanes":
//
//   open    — 2-Day Open, plus the per-person Photography / Fin Swim that ride
//             with it
//   junior  — Juniors and Under 23 (both on the Juniors day)
//   go      — Golden Oldie (60+ Boat Comp)
//
// A diver may be on at most ONE team per lane. A team entered in several
// (e.g. Open + Golden Oldie) occupies each of them.
//
// The DB backstop is the comp_teams_one_per_diver1_per_lane index
// (migrations 047/048) — keep the two in step.

const OPEN_PER_DIVER = ['photography', 'finswim']

// Under 23 used to be stored per diver (under23_d1/_d2); it is now a pairs
// event stored as a bare `under23` key. Accept both.
export const hasUnder23 = (e) => !!(e?.under23 || e?.under23_d1 || e?.under23_d2)

export function nationalsLanes(ev) {
  const e = ev || {}
  let open = !!(e.open || OPEN_PER_DIVER.some(k => e[k] || e[`${k}_d1`] || e[`${k}_d2`]))
  const junior = !!(e.juniors || hasUnder23(e))
  const go = !!e.goldenoldie
  // A team with nothing recognisable counts as open — the conservative default.
  if (!open && !junior && !go) open = true
  return { open, junior, go }
}

export function lanesOverlap(a, b) {
  const la = nationalsLanes(a)
  const lb = nationalsLanes(b)
  return (la.open && lb.open) || (la.junior && lb.junior) || (la.go && lb.go)
}

// First team in `teams` that would clash with a team entered for `events`.
export function findLaneClash(teams, events, excludeTeamId = null) {
  return (teams || []).find(t => t.id !== excludeTeamId && lanesOverlap(t.nationals_event, events)) || null
}

export function laneLabel(events) {
  const { open, junior, go } = nationalsLanes(events)
  return [open && 'Open', junior && 'Juniors / Under 23', go && '60+ Boat'].filter(Boolean).join(' + ')
}

export const ONE_TEAM_PER_LANE_MSG =
  'Each diver can be in one Open team, one Juniors / Under 23 team and one 60+ Boat team.'
