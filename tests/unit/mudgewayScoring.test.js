import { describe, it, expect } from 'vitest'
import {
  roundBulkDown,
  complianceReason,
  scoreTeam,
  determineOutcome,
} from '../../src/lib/mudgewayScoring.js'

const fish = (species_name, weight_g, extra = {}) => ({ species_name, weight_g, ...extra })

describe('roundBulkDown (rule 24.3)', () => {
  it('rounds down to the nearest 100 g', () => {
    expect(roundBulkDown(1299)).toBe(1200)
    expect(roundBulkDown(1300)).toBe(1300)
  })
  it('treats bad or negative input as zero', () => {
    expect(roundBulkDown(-50)).toBe(0)
    expect(roundBulkDown('abc')).toBe(0)
    expect(roundBulkDown(undefined)).toBe(0)
  })
})

describe('complianceReason (rule 23.6)', () => {
  const fishList = [
    { species_name: 'Snapper', max_count: 2 },
    { species_name: 'Kingfish', min_weight_g_override: 5000 },
  ]

  it('accepts a good fish', () => {
    expect(complianceReason(fish('Snapper', 1000), { fishList })).toBeNull()
  })
  it('matches species case-insensitively', () => {
    expect(complianceReason(fish('snapper', 1000), { fishList })).toBeNull()
  })
  it('flags a species that is not on the list', () => {
    expect(complianceReason(fish('Trevally', 1000), { fishList })).toBe('ineligible_species')
  })
  it('flags a fish under 80% of the minimum weight', () => {
    // default min 500 g → 400 g is exactly 80% and passes; 399 g fails
    expect(complianceReason(fish('Snapper', 400), {})).toBeNull()
    expect(complianceReason(fish('Snapper', 399), {})).toBe('under_80_percent_min')
  })
  it('uses a per-species minimum override', () => {
    expect(complianceReason(fish('Kingfish', 3999), { fishList })).toBe('under_80_percent_min')
    expect(complianceReason(fish('Kingfish', 4000), { fishList })).toBeNull()
  })
  it('flags fish over the species count', () => {
    expect(complianceReason(fish('Snapper', 1000), { fishList }, 2)).toBe('over_species_count')
  })
  it('a hand-applied penalty always stands', () => {
    expect(complianceReason(fish('Snapper', 1000, { penalty_flag: true, penalty_reason: 'regs' }), {})).toBe('regs')
    expect(complianceReason(fish('Snapper', 1000, { penalty_flag: true }), {})).toBe('other')
  })
})

describe('scoreTeam', () => {
  it('scores 100 per fish plus 10 per kg of rounded bulk weight', () => {
    const s = scoreTeam([fish('Snapper', 1250), fish('Snapper', 1260)])
    // 2510 g → 2500 g → 25 pts (penaltyPoints is -0 here, which is harmless)
    expect(s).toMatchObject({
      fishCount: 2, bulkWeightG: 2500, speciesPoints: 200, weightPoints: 25,
      totalPoints: 225,
    })
  })
  it('caps a fish over 8 kg at 8 kg (rule 24.1c)', () => {
    const s = scoreTeam([fish('Kingfish', 12000)])
    expect(s.bulkWeightG).toBe(8000)
    expect(s.totalPoints).toBe(100 + 80)
  })
  it('deducts 100 per non-compliant fish and does not count its weight', () => {
    const s = scoreTeam([fish('Snapper', 1000), fish('Snapper', 100)])
    expect(s.fishCount).toBe(1)
    expect(s.penalties).toHaveLength(1)
    expect(s.totalPoints).toBe(100 + 10 - 100)
  })
  it('only counts up to max_count per species', () => {
    const fishList = [{ species_name: 'Snapper', max_count: 1 }]
    const s = scoreTeam([fish('Snapper', 1000), fish('Snapper', 1000)], { fishList })
    expect(s.fishCount).toBe(1)
    expect(s.penalties[0].reason).toBe('over_species_count')
  })
  it('applies a CD adjustment and zeroes a disqualified team', () => {
    expect(scoreTeam([fish('Snapper', 1000)], { cdAdjustment: -20 }).totalPoints).toBe(90)
    expect(scoreTeam([fish('Snapper', 1000)], { disqualified: true }).totalPoints).toBe(0)
  })
})

describe('determineOutcome', () => {
  const team = (teamId, clubId, n, weight = 1000) => ({
    teamId, clubId, score: scoreTeam(Array.from({ length: n }, () => fish('Snapper', weight))),
  })

  it('is a No Contest when the leading team has fewer than 4 fish (rule 1.10)', () => {
    const r = determineOutcome(team('d', 'A', 3), [team('c', 'B', 2)])
    expect(r.isNoContest).toBe(true)
    expect(r.trophyMovesTo).toBeNull()
  })
  it('the holder retains on a tie', () => {
    const r = determineOutcome(team('d', 'A', 5), [team('c', 'B', 5)])
    expect(r.isNoContest).toBe(false)
    expect(r.trophyMovesTo).toBeNull()
    expect(r.starsFor).toEqual(['B'])
  })
  it('the trophy moves to the best challenger when they win', () => {
    const r = determineOutcome(team('d', 'A', 4), [team('c1', 'B', 5), team('c2', 'C', 6)])
    expect(r.trophyMovesTo).toBe('C')
    expect(r.results.find(x => x.teamId === 'c2').outcome).toBe('won')
    expect(r.results.find(x => x.teamId === 'c1').outcome).toBe('lost')
  })
  it('ignores disqualified challengers', () => {
    const dq = { teamId: 'c', clubId: 'B', score: { ...team('c', 'B', 9).score, disqualified: true } }
    const r = determineOutcome(team('d', 'A', 4), [dq])
    expect(r.trophyMovesTo).toBeNull()
  })
  it('throws without a defender', () => {
    expect(() => determineOutcome(null, [])).toThrow()
  })
})
