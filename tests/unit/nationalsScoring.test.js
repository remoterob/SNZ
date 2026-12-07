import { describe, it, expect } from 'vitest'
import {
  ageOn,
  deriveOpenSubFlags,
  teamLeaderboard,
  openTeamLeaderboard,
  photographyLeaderboard,
  finSwimLeaderboard,
  superDiverLeaderboard,
  medalFor,
} from '../../src/lib/nationalsScoring.js'

describe('ageOn', () => {
  it('counts a birthday only once it has passed', () => {
    expect(ageOn('1976-03-10', '2026-03-09')).toBe(49)
    expect(ageOn('1976-03-10', '2026-03-10')).toBe(50)
  })
  it('returns null for missing or bad dates', () => {
    expect(ageOn(null, '2026-01-01')).toBeNull()
    expect(ageOn('not a date', '2026-01-01')).toBeNull()
  })
})

describe('deriveOpenSubFlags', () => {
  const start = '2026-02-01'
  it("flags Women's only when both divers are female", () => {
    const f = { gender: 'Female', dob: '1995-01-01' }
    const m = { gender: 'Male', dob: '1995-01-01' }
    expect(deriveOpenSubFlags({ open: true }, f, f, start).womens).toBe(true)
    expect(deriveOpenSubFlags({ open: true }, f, m, start).womens).toBeUndefined()
  })
  it('flags Silver Oldie when either diver is 50+ on the first day', () => {
    const old = { gender: 'Male', dob: '1976-01-15' }
    const young = { gender: 'Male', dob: '1990-01-01' }
    expect(deriveOpenSubFlags({ open: true }, young, old, start).silveroldie).toBe(true)
  })
  it('leaves non-Open entries alone and keeps admin overrides', () => {
    expect(deriveOpenSubFlags({ juniors: true }, null, null, start)).toEqual({ juniors: true })
    expect(deriveOpenSubFlags({ open: true, womens: true }, null, null, start).womens).toBe(true)
  })
})

describe('teamLeaderboard', () => {
  const teams = [
    { id: 1, nationals_event: { juniors: true } },
    { id: 2, nationals_event: { juniors: true } },
    { id: 3, nationals_event: { juniors: true } },
    { id: 4, nationals_event: { open: true } },
  ]
  const weighins = [
    { team_id: 1, division: 'juniors', points_awarded: 50 },
    { team_id: 2, division: 'juniors', points_awarded: 80 },
    { team_id: 2, division: 'juniors', points_awarded: 5, is_bulk: true },
  ]
  it('ranks by total points, unranked teams last', () => {
    const rows = teamLeaderboard(teams, weighins, 'juniors')
    expect(rows.map(r => [r.id, r.rank, r.total])).toEqual([[2, 1, 85], [1, 2, 50], [3, null, 0]])
    expect(rows[0].fishCount).toBe(1) // bulk weigh-ins aren't fish
  })
})

describe('openTeamLeaderboard', () => {
  const teams = [
    { id: 'a', nationals_event: { open: true } },
    { id: 'b', nationals_event: { open: true, womens: true } },
  ]
  const weighins = [
    { team_id: 'a', division: 'open', day: 1, points_awarded: 100 },
    { team_id: 'b', division: 'open', day: 1, points_awarded: 50 },
    { team_id: 'a', division: 'open', day: 2, points_awarded: 40 },
    { team_id: 'b', division: 'open', day: 2, points_awarded: 80 },
  ]
  it('scores each day as a percentage of that day\'s top score', () => {
    const rows = openTeamLeaderboard(teams, weighins)
    const a = rows.find(r => r.id === 'a')
    const b = rows.find(r => r.id === 'b')
    expect(a.total).toBeCloseTo(100 + 50)
    expect(b.total).toBeCloseTo(50 + 100)
  })
  it("sub-boards keep the whole-field benchmark", () => {
    const rows = openTeamLeaderboard(teams, weighins, 'womens')
    expect(rows).toHaveLength(1)
    expect(rows[0].day1Pct).toBeCloseTo(50) // still benchmarked against team a
  })
  it('treats a weigh-in with no day as day 1', () => {
    const rows = openTeamLeaderboard([teams[0]], [{ team_id: 'a', division: 'open', points_awarded: 10 }])
    expect(rows[0].day1Total).toBe(10)
  })
})

describe('individual events and Super Diver', () => {
  const teams = [
    {
      id: 't1', _d1: { name: 'Aroha' }, _d2: { name: 'Ben' },
      nationals_event: { open: true, photography_d1: true, finswim_d1: true, superdiver_d1: true, photography_d2: true },
    },
    {
      id: 't2', _d1: { name: 'Cara' }, _d2: null,
      nationals_event: { open: true, photography_d1: true, finswim_d1: true, superdiver_d1: true },
    },
  ]
  const weighins = [
    { team_id: 't1', division: 'open', day: 1, points_awarded: 100 },
    { team_id: 't2', division: 'open', day: 1, points_awarded: 60 },
    { team_id: 't1', division: 'photography', instance: 1, points_awarded: 5 },
    { team_id: 't1', division: 'photography', instance: 2, points_awarded: 9 },
    { team_id: 't2', division: 'photography', instance: 1, points_awarded: 12 },
    { team_id: 't1', division: 'finswim', instance: 1, points_awarded: 2 },
    { team_id: 't2', division: 'finswim', instance: 1, points_awarded: 1 },
  ]

  it('ranks photography by species count', () => {
    expect(photographyLeaderboard(teams, weighins).map(r => [r.name, r.rank]))
      .toEqual([['Cara', 1], ['Ben', 2], ['Aroha', 3]])
  })
  it('orders fin swim by placing', () => {
    expect(finSwimLeaderboard(teams, weighins).map(r => r.name)).toEqual(['Cara', 'Aroha'])
  })
  it('Super Diver: lowest aggregate placing wins', () => {
    const rows = superDiverLeaderboard(teams, weighins)
    // Aroha: open 1 + photo 3 + swim 2 = 6; Cara: open 2 + photo 1 + swim 1 = 4
    expect(rows.map(r => [r.name, r.aggregate, r.rank])).toEqual([['Cara', 4, 1], ['Aroha', 6, 2]])
  })
})

describe('medalFor', () => {
  it('gives medals for the podium and a number after', () => {
    expect([1, 2, 3, 4, null].map(medalFor)).toEqual(['🥇', '🥈', '🥉', '#4', '–'])
  })
})
