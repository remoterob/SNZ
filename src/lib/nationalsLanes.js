// Nationals entries live in two independent "lanes":
//
//   main — Open, Juniors, and the per-person events tied to them
//          (Photography, Fin Swim, Under 23), plus solo/individual entries
//   go   — Golden Oldie (60+ Boat Comp), which runs on its own day
//
// A diver may be on at most ONE team per lane, so they can dive the Open with
// one partner and the 60+ Boat Comp with another. A team entered in both
// (e.g. Open + Golden Oldie together) occupies both lanes.
//
// The same rule is enforced in the DB by the comp_teams_one_per_diver1_per_lane
// index (migration 046) — keep the two in step.

const PER_DIVER = ['photography', 'finswim', 'under23']

export function nationalsLanes(ev) {
  const e = ev || {}
  const go = !!e.goldenoldie
  let main = !!(e.open || e.juniors || e.is_individual ||
    PER_DIVER.some(k => e[k] || e[`${k}_d1`] || e[`${k}_d2`]))
  // A team with nothing recognisable counts as main — the conservative default.
  if (!main && !go) main = true
  return { main, go }
}

export function lanesOverlap(a, b) {
  const la = nationalsLanes(a)
  const lb = nationalsLanes(b)
  return (la.main && lb.main) || (la.go && lb.go)
}

// First team in `teams` that would clash with a team entered for `events`.
export function findLaneClash(teams, events, excludeTeamId = null) {
  return (teams || []).find(t => t.id !== excludeTeamId && lanesOverlap(t.nationals_event, events)) || null
}

export function laneLabel(events) {
  const { main, go } = nationalsLanes(events)
  if (main && go) return 'Open and 60+ Boat'
  return go ? '60+ Boat (Golden Oldie)' : 'Open'
}
