// Server-side validation for the public club profile fields (migration 049),
// used by grassroots-admin's saveClub. Mirrors the parsing in src/lib/clubs.js.

function youtubeId(input) {
  const s = String(input || '').trim()
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s
  const m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/)
  return m ? m[1] : null
}

const clip = (s, n) => String(s || '').trim().slice(0, n)

// text[] of short tags, de-duplicated, at most 30.
function sanitizeOffers(v) {
  if (!Array.isArray(v)) return []
  const out = []
  for (const t of v) {
    const s = clip(t, 60)
    if (s && !out.includes(s)) out.push(s)
  }
  return out.slice(0, 30)
}

// [{ youtube_id, title }] — invalid links dropped, at most 20.
function sanitizeVideos(v) {
  if (!Array.isArray(v)) return []
  const out = []
  for (const item of v) {
    const id = youtubeId(item?.youtube_id || item?.url)
    if (!id || out.some(x => x.youtube_id === id)) continue
    out.push({ youtube_id: id, title: clip(item.title, 200) })
  }
  return out.slice(0, 20)
}

// [{ label, url }] — http(s) only, at most 20.
function sanitizeLinks(v) {
  if (!Array.isArray(v)) return []
  const out = []
  for (const item of v) {
    let url = clip(item?.url, 500)
    if (!url) continue
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`
    if (/\s/.test(url) || !/^https?:\/\/[^/]+\.[^/]+/i.test(url)) continue
    out.push({ label: clip(item.label, 80) || url, url })
  }
  return out.slice(0, 20)
}

function sanitizeFoundedYear(v) {
  if (v == null || v === '') return null
  const n = Number(v)
  if (!Number.isInteger(n) || n < 1850 || n > new Date().getFullYear()) return NaN
  return n
}

module.exports = { youtubeId, sanitizeOffers, sanitizeVideos, sanitizeLinks, sanitizeFoundedYear }
