// Reads sea temperatures back out of NASA's coloured map tiles. Each colour in
// NASA's published palette stands for a 0.15 °C band, so a pixel's colour gives
// the temperature there to within about 0.1 °C.

export const READING_ZOOM = 7 // the sharpest level NASA publishes, about 1 km per pixel
export const SEARCH_RADIUS = 8 // how many pixels to look around a point on the shoreline
const TILE = 256
const MAX_COLOUR_DISTANCE = 1024

export const wrapLongitude = lng => ((lng + 180) % 360 + 360) % 360 - 180

// entries: [{ value: '[15.00,15.15)', rgb: '43,142,221' }]. Open-ended bands and
// the "no data" entry have no single temperature, so they are skipped.
export function buildPalette(entries) {
  const colors = []
  for (const entry of entries) {
    const band = (entry.value || '').match(/^\[(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\)$/)
    const rgb = (entry.rgb || '').split(',').map(Number)
    if (!band || rgb.length !== 3 || rgb.some(Number.isNaN)) continue
    colors.push({ rgb, value: (Number(band[1]) + Number(band[2])) / 2 })
  }
  if (!colors.length) throw new Error('Colour scale unavailable')
  return { colors, exact: new Map(colors.map(item => [item.rgb.join(','), item])), cache: new Map() }
}

// The palette entry for a pixel colour, or null when it isn't a temperature.
export function matchColour(palette, r, g, b) {
  const key = `${r},${g},${b}`
  if (palette.cache.has(key)) return palette.cache.get(key)
  let item = palette.exact.get(key)
  if (!item) {
    let best = Infinity
    for (const candidate of palette.colors) {
      const dist = (candidate.rgb[0] - r) ** 2 + (candidate.rgb[1] - g) ** 2 + (candidate.rgb[2] - b) ** 2
      if (dist < best) { best = dist; item = candidate }
    }
    if (best > MAX_COLOUR_DISTANCE) item = null
  }
  palette.cache.set(key, item)
  return item
}

// Position of a point on the whole-world pixel grid at a zoom level.
export function worldPixel(lat, lng, zoom) {
  const size = TILE * 2 ** zoom
  const sin = Math.sin(lat * Math.PI / 180)
  return {
    x: Math.floor((wrapLongitude(lng) + 180) / 360 * size),
    y: Math.floor((0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size),
  }
}

// The tiles needed to cover the search square around a pixel, with the offset
// at which each one is drawn. Columns wrap at the 180° line, just east of NZ.
export function tilesAround({ x, y }, zoom, radius = SEARCH_RADIUS) {
  const count = 2 ** zoom
  const left = x - radius
  const top = y - radius
  const tiles = []
  for (let ty = Math.floor(top / TILE); ty <= Math.floor((y + radius) / TILE); ty++) {
    if (ty < 0 || ty >= count) continue
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((x + radius) / TILE); tx++) {
      tiles.push({ x: (tx + count) % count, y: ty, dx: tx * TILE - left, dy: ty * TILE - top })
    }
  }
  return tiles
}

// The nearest temperature to the centre of a square of RGBA pixels.
export function nearestTemperature(data, palette, radius = SEARCH_RADIUS) {
  const width = radius * 2 + 1
  let found = null
  for (let row = 0; row < width; row++) {
    for (let col = 0; col < width; col++) {
      const distance = Math.hypot(col - radius, row - radius)
      if (distance > radius || (found && distance >= found.distance)) continue
      const i = (row * width + col) * 4
      if (!data[i + 3]) continue
      const item = matchColour(palette, data[i], data[i + 1], data[i + 2])
      if (item) found = { value: item.value, distance }
    }
  }
  return found
}

export const kmPerPixel = (lat, zoom) => 40075 / (TILE * 2 ** zoom) * Math.cos(lat * Math.PI / 180)

// The newest date in the list of periods NASA publishes for the layer.
export function latestDate(domain) {
  const dates = domain.split(',').map(period => period.trim().split('/')).map(p => p[1] || p[0]).filter(Boolean).sort()
  return dates[dates.length - 1] || ''
}
