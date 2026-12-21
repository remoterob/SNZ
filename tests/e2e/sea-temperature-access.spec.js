import { test, expect } from '@playwright/test'
import { deflateSync, crc32 } from 'node:zlib'

// A solid 256 x 256 PNG standing in for a NASA temperature tile.
function solidTile([r, g, b]) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data])
    const out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length, 0)
    body.copy(out, 4)
    out.writeUInt32BE(crc32(body), body.length + 4)
    return out
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(256, 0)
  header.writeUInt32BE(256, 4)
  header.set([8, 2], 8)
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(768, Buffer.from([r, g, b]))])
  const pixels = deflateSync(Buffer.concat(Array(256).fill(row)))
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', pixels), chunk('IEND', Buffer.alloc(0))])
}

const headers = { 'access-control-allow-origin': '*' }
async function mockNasa(page, { dates = '2002-06-01/2026-12-20/P1D' } = {}) {
  const requests = { tiles: 0, other: [] }
  await page.route(/open-meteo\.com|openstreetmap\.org/, route => { requests.other.push(route.request().url()); return route.abort() })
  await page.route('https://gibs.earthdata.nasa.gov/**', route => {
    const url = route.request().url()
    if (url.includes('all.xml')) return route.fulfill({ headers, contentType: 'text/xml', body: `<a><Domain>${dates}</Domain></a>` })
    if (url.includes('colormaps')) return route.fulfill({ headers, contentType: 'text/xml', body: '<ColorMap><ColorMapEntry rgb="0,0,0" transparent="true"/><ColorMapEntry rgb="43,142,221" value="[15.00,15.15)"/></ColorMap>' })
    requests.tiles++
    return route.fulfill({ headers, contentType: 'image/png', body: solidTile([43, 142, 221]) })
  })
  return requests
}

test('anyone can open the page from the Hub without signing in', async ({ page }) => {
  await mockNasa(page)
  await page.goto('/')
  await page.getByText('Sea Temperature', { exact: true }).click()
  await expect(page).toHaveURL(/\/sea-temperature$/)
  await expect(page.getByRole('heading', { name: 'Sea-surface temperature' })).toBeVisible()
  await expect(page.getByText(/sign in|paid-up/i)).toHaveCount(0)
})

test('a region shows its NASA reading on the map and in the panel', async ({ page }) => {
  const requests = await mockNasa(page)
  await page.goto('/sea-temperature')
  await page.getByRole('button', { name: 'Auckland / Hauraki Gulf' }).click()
  await expect(page.locator('.sea-temperature-reading')).toHaveText('15.1°C')
  await expect(page.locator('section').getByText('15.1°C')).toBeVisible()
  await expect(page.getByText('Estimate for 20 December 2026')).toBeVisible()
  expect(requests.other).toEqual([])
})

test('refreshing updates the reading without rebuilding the map colours', async ({ page }) => {
  await mockNasa(page)
  await page.goto('/sea-temperature')
  await page.getByRole('button', { name: 'Taranaki' }).click()
  await expect(page.locator('.sea-temperature-reading')).toHaveText('15.1°C')
  await page.waitForTimeout(1000)
  await page.evaluate(() => document.querySelectorAll('canvas.leaflet-tile').forEach(tile => { tile.dataset.kept = 'yes' }))
  await page.getByRole('button', { name: 'Refresh' }).click()
  await page.waitForTimeout(500)
  await expect(page.locator('.sea-temperature-reading')).toHaveText('15.1°C')
  expect(await page.locator('canvas.leaflet-tile:not([data-kept])').count()).toBe(0)
  expect(await page.locator('canvas.leaflet-tile[data-kept]').count()).toBeGreaterThan(0)
})

test('says so when NASA data is unavailable', async ({ page }) => {
  await page.route('https://gibs.earthdata.nasa.gov/**', route => route.abort())
  await page.goto('/sea-temperature')
  await page.getByRole('button', { name: 'Taranaki' }).click()
  await expect(page.getByText('Temperature data is unavailable right now. Please try again.')).toBeVisible()
})
