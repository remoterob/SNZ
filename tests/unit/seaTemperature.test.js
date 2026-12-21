import { describe, it, expect } from 'vitest'
import { buildPalette, matchColour, worldPixel, tilesAround, nearestTemperature, latestDate, wrapLongitude } from '../../src/lib/seaTemperature'

const palette = buildPalette([
  { rgb: '0,0,0' },
  { rgb: '43,0,26', value: '[-INF,0.00)' },
  { rgb: '43,142,221', value: '[15.00,15.15)' },
  { rgb: '200,20,20', value: '[25.05,25.20)' },
])
const square = (radius, pixels) => {
  const width = radius * 2 + 1
  const data = new Uint8ClampedArray(width * width * 4)
  for (const [col, row, rgb] of pixels) data.set([...rgb, 255], (row * width + col) * 4)
  return data
}

describe('sea temperature readings', () => {
  it('uses the middle of each colour band and skips open-ended bands', () => {
    expect(palette.colors).toHaveLength(2)
    expect(matchColour(palette, 43, 142, 221).value).toBeCloseTo(15.075)
  })
  it('accepts a slightly different shade but not an unrelated colour', () => {
    expect(matchColour(palette, 45, 143, 220).value).toBeCloseTo(15.075)
    expect(matchColour(palette, 0, 255, 0)).toBeNull()
  })
  it('reads the closest sea pixel, and nothing when there is no sea nearby', () => {
    const data = square(2, [[0, 2, [200, 20, 20]], [3, 2, [43, 142, 221]]])
    expect(nearestTemperature(data, palette, 2)).toEqual({ value: palette.colors[0].value, distance: 1 })
    expect(nearestTemperature(square(2, []), palette, 2)).toBeNull()
  })
  it('places points on the world grid, including past the 180° line', () => {
    expect(worldPixel(0, 0, 0)).toEqual({ x: 128, y: 128 })
    expect(worldPixel(-43.8, 184, 7)).toEqual(worldPixel(-43.8, -176, 7))
    expect(wrapLongitude(184)).toBe(-176)
  })
  it('wraps to the first tile column across the 180° line', () => {
    const tiles = tilesAround({ x: 128 * 256 - 1, y: 1000 }, 7, 8)
    expect(tiles.map(t => t.x)).toEqual([127, 0])
    expect(tiles[1].dx - tiles[0].dx).toBe(256)
  })
  it('finds the newest published date', () => {
    expect(latestDate('2002-06-01/2026-12-18/P1D,2026-12-20')).toBe('2026-12-20')
    expect(latestDate('')).toBe('')
  })
})
