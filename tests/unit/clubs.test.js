import { describe, it, expect } from 'vitest'
import { createRequire } from 'module'
import {
  CLUB_OFFERS, youtubeId, parseVideoLines, videosToLines, parseLinkLines, linksToLines,
  distanceKm, matchesClub, sortClubs, fmtKm, clubVideos, locationLabel,
} from '../../src/lib/clubs.js'

const require = createRequire(import.meta.url)
const {
  sanitizeOffers, sanitizeVideos, sanitizeLinks, sanitizeFoundedYear,
} = require('../../netlify/functions/lib/clubProfile.js')

const AKL = { latitude: -36.85, longitude: 174.76 }
const WLG = { latitude: -41.29, longitude: 174.78 }
const DUD = { latitude: -45.87, longitude: 170.5 }

const club = (over = {}) => ({
  id: 1, name: 'Test Club', slug: 'test-club', region: 'Auckland', town: 'Auckland',
  offers: [], videos: [], links: [], ...AKL, ...over,
})

describe('youtubeId', () => {
  it('reads bare ids and common URL shapes', () => {
    expect(youtubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://vimeo.com/123')).toBeNull()
  })
})

describe('admin text parsing', () => {
  it('parses video lines with optional titles, skips duplicates, reports bad lines', () => {
    const { videos, bad } = parseVideoLines(
      'https://youtu.be/dQw4w9WgXcQ | Club champs\n\nhttps://youtube.com/watch?v=dQw4w9WgXcQ\nnot a link\naaaaaaaaaaa'
    )
    expect(videos).toEqual([
      { youtube_id: 'dQw4w9WgXcQ', title: 'Club champs' },
      { youtube_id: 'aaaaaaaaaaa', title: '' },
    ])
    expect(bad).toEqual(['not a link'])
  })

  it('round-trips videos to text', () => {
    const v = [{ youtube_id: 'dQw4w9WgXcQ', title: 'A | B' }, { youtube_id: 'aaaaaaaaaaa', title: '' }]
    expect(parseVideoLines(videosToLines(v)).videos).toEqual(v)
  })

  it('parses link lines, adding https and a label when missing', () => {
    const { links, bad } = parseLinkLines('Join online | example.org/join\nhttps://www.club.nz/\nnope')
    expect(links).toEqual([
      { label: 'Join online', url: 'https://example.org/join' },
      { label: 'club.nz', url: 'https://www.club.nz/' },
    ])
    expect(bad).toEqual(['nope'])
    expect(parseLinkLines(linksToLines(links)).links).toEqual(links)
  })
})

describe('finder', () => {
  it('computes distances in km', () => {
    expect(distanceKm(AKL, WLG)).toBeGreaterThan(480)
    expect(distanceKm(AKL, WLG)).toBeLessThan(500)
    expect(distanceKm(AKL, { latitude: null })).toBeNull()
  })

  it('matches on search words, region and offers', () => {
    const c = club({ name: 'Lazy Seal Freediving Club', town: 'Wellington', region: 'Wellington', offers: ['Freediving', 'Pool sessions'] })
    expect(matchesClub(c, {})).toBe(true)
    expect(matchesClub(c, { q: 'lazy wellington' })).toBe(true)
    expect(matchesClub(c, { q: 'pool' })).toBe(true)
    expect(matchesClub(c, { q: 'dunedin' })).toBe(false)
    expect(matchesClub(c, { region: 'Otago' })).toBe(false)
    expect(matchesClub(c, { offers: ['Freediving'] })).toBe(true)
    expect(matchesClub(c, { offers: ['Freediving', 'Competitions'] })).toBe(false)
    expect(matchesClub(club({ offers: null }), { offers: ['Freediving'] })).toBe(false)
  })

  it('sorts by distance from an origin, unplaced clubs last, else by name', () => {
    const clubs = [
      club({ id: 1, name: 'Zed', ...AKL }),
      club({ id: 2, name: 'Alpha', ...DUD }),
      club({ id: 3, name: 'Mid', ...WLG }),
      club({ id: 4, name: 'Nowhere', latitude: null, longitude: null }),
    ]
    expect(sortClubs(clubs, null).map(r => r.club.name)).toEqual(['Alpha', 'Mid', 'Nowhere', 'Zed'])
    expect(sortClubs(clubs, WLG).map(r => r.club.name)).toEqual(['Mid', 'Zed', 'Alpha', 'Nowhere'])
    expect(sortClubs(clubs, WLG)[0].km).toBe(0)
  })

  it('formats km and locations', () => {
    expect(fmtKm(null)).toBe('')
    expect(fmtKm(3.24)).toBe('3.2 km')
    expect(fmtKm(1234.4)).toBe('1,234 km')
    expect(locationLabel({ town: 'Napier', region: "Hawke's Bay" })).toBe("Napier, Hawke's Bay")
    expect(locationLabel({ region: 'Otago' })).toBe('Otago')
  })
})

describe('clubVideos', () => {
  it('puts Grassroots episodes first and skips club videos that duplicate them', () => {
    const c = club({ videos: [{ youtube_id: 'aaaaaaaaaaa', title: '' }, { youtube_id: 'bbbbbbbbbbb', title: 'Champs' }] })
    const eps = [{ id: 'e1', youtube_video_id: 'aaaaaaaaaaa', title: 'Episode 1', published_at: '2026-10-01' }]
    const v = clubVideos(c, eps)
    expect(v.map(x => [x.youtube_id, x.kind, x.title])).toEqual([
      ['aaaaaaaaaaa', 'episode', 'Episode 1'],
      ['bbbbbbbbbbb', 'club', 'Champs'],
    ])
  })

  it('copes with clubs that have no videos column yet', () => {
    expect(clubVideos({ name: 'X' }, [])).toEqual([])
  })
})

describe('server-side sanitising (grassroots-admin saveClub)', () => {
  it('cleans offer tags', () => {
    expect(sanitizeOffers([' Freediving ', 'Freediving', '', 'Scuba'])).toEqual(['Freediving', 'Scuba'])
    expect(sanitizeOffers('Freediving')).toEqual([])
    expect(CLUB_OFFERS.length).toBeGreaterThan(5)
  })

  it('keeps only valid YouTube videos', () => {
    expect(sanitizeVideos([
      { youtube_id: 'https://youtu.be/dQw4w9WgXcQ', title: ' Hi ' },
      { youtube_id: 'dQw4w9WgXcQ' },
      { youtube_id: 'bad' },
      null,
    ])).toEqual([{ youtube_id: 'dQw4w9WgXcQ', title: 'Hi' }])
  })

  it('keeps only http(s) links', () => {
    expect(sanitizeLinks([
      { label: 'Join', url: 'example.org/join' },
      { label: 'Bad', url: 'javascript:alert(1)' },
      { label: '', url: 'https://x.nz' },
    ])).toEqual([
      { label: 'Join', url: 'https://example.org/join' },
      { label: 'https://x.nz', url: 'https://x.nz' },
    ])
  })

  it('validates founded year', () => {
    expect(sanitizeFoundedYear('')).toBeNull()
    expect(sanitizeFoundedYear('1956')).toBe(1956)
    expect(sanitizeFoundedYear('56')).toBeNaN()
    expect(sanitizeFoundedYear('3000')).toBeNaN()
  })
})
