import { describe, it, expect } from 'vitest'
import { nationalsLanes, lanesOverlap, findLaneClash, laneLabel } from '../../src/lib/nationalsLanes.js'
import { toggleDivision, appTypeToDivisions, toRecordDate, divsOf } from '../../src/lib/recordDivisions.js'
import { toCSV } from '../../src/lib/csvExport.js'

describe('nationalsLanes', () => {
  it('maps events to lanes', () => {
    expect(nationalsLanes({ open: true })).toEqual({ open: true, junior: false, go: false })
    expect(nationalsLanes({ photography_d2: true })).toMatchObject({ open: true })
    expect(nationalsLanes({ under23_d1: true })).toMatchObject({ junior: true, open: false })
    expect(nationalsLanes({ goldenoldie: true })).toMatchObject({ go: true, open: false })
  })
  it('defaults an empty entry to the Open lane', () => {
    expect(nationalsLanes(null)).toEqual({ open: true, junior: false, go: false })
  })
  it('detects a diver on two teams in the same lane', () => {
    expect(lanesOverlap({ open: true }, { finswim_d1: true })).toBe(true)
    expect(lanesOverlap({ open: true }, { juniors: true })).toBe(false)
    const teams = [{ id: 1, nationals_event: { juniors: true } }, { id: 2, nationals_event: { open: true } }]
    expect(findLaneClash(teams, { open: true })?.id).toBe(2)
    expect(findLaneClash(teams, { open: true }, 2)).toBeNull()
  })
  it('labels combined lanes', () => {
    expect(laneLabel({ open: true, goldenoldie: true })).toBe('Open + 60+ Boat')
  })
})

describe('recordDivisions', () => {
  it('combines Open / Women\'s / Junior in canonical order', () => {
    expect(toggleDivision(['Junior U18'], 'Open')).toEqual(['Open', 'Junior U18'])
    expect(toggleDivision(['Open', "Women's"], 'Open')).toEqual(["Women's"])
  })
  it('solo categories replace everything else', () => {
    expect(toggleDivision(['Open', "Women's"], 'Meritorious')).toEqual(['Meritorious'])
    expect(toggleDivision(['Meritorious'], 'Open')).toEqual(['Open'])
  })
  it('maps application types to categories', () => {
    expect(appTypeToDivisions("Women's, Junior")).toEqual(["Women's", 'Junior U18'])
    expect(appTypeToDivisions('Meritorious Fish')).toEqual(['Meritorious'])
    expect(appTypeToDivisions('')).toEqual(['Open'])
  })
  it('falls back to the legacy single division column', () => {
    expect(divsOf({ division: 'Open' })).toEqual(['Open'])
    expect(divsOf({ divisions: [], division: null })).toEqual([])
  })
  it('formats dates for the records table', () => {
    expect(toRecordDate('7/11/2026')).toBe('07.11.26')
    expect(toRecordDate('whenever')).toBe('whenever')
  })
})

describe('toCSV', () => {
  it('escapes commas, quotes and newlines', () => {
    const csv = toCSV(
      [{ name: 'Smith, J', note: 'said "hi"\nbye', n: 3 }],
      [{ label: 'Name', key: 'name' }, { label: 'Note', key: 'note' }, { label: 'N2', value: r => r.n * 2 }],
    )
    expect(csv).toBe('Name,Note,N2\r\n"Smith, J","said ""hi""\nbye",6')
  })
})
