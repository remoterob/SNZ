import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import {
  ARTICLES, CATEGORIES, articleBySlug, groupByCategory, searchArticles, parseInline,
} from '../../src/lib/informedArticles.js'

const PUBLIC = join(__dirname, '../../public')
const BLOCK_KEYS = ['p', 'h', 'sub', 'ul', 'ol', 'good', 'bad', 'rows', 'cards', 'warn', 'image', 'closing']

describe('Be Better Informed articles', () => {
  it('has the 8 imported articles with unique slugs', () => {
    expect(ARTICLES).toHaveLength(8)
    expect(new Set(ARTICLES.map(a => a.slug)).size).toBe(ARTICLES.length)
  })

  it('puts every article in a known category', () => {
    const keys = CATEGORIES.map(c => c.key)
    for (const a of ARTICLES) expect(keys).toContain(a.category)
  })

  it('only uses known body block types', () => {
    for (const a of ARTICLES) {
      expect(a.body.length).toBeGreaterThan(0)
      for (const b of a.body) expect(BLOCK_KEYS.some(k => k in b)).toBe(true)
    }
  })

  it('ships every referenced image and download', () => {
    for (const a of ARTICLES) {
      const files = [a.image, a.download?.href, ...a.body.filter(b => b.image).map(b => b.image)].filter(Boolean)
      for (const f of files) expect(existsSync(join(PUBLIC, f)), f).toBe(true)
    }
  })

  it('carries no links or branding from the source site', () => {
    const text = readFileSync(join(__dirname, '../../src/lib/informedArticles.js'), 'utf8').toLowerCase()
    expect(text).not.toMatch(/fundamentals|fundees|https?:\/\//)
  })

  it('groups by category in display order, skipping empty categories', () => {
    const groups = groupByCategory()
    expect(groups.map(g => g.key)).toEqual(CATEGORIES.map(c => c.key).filter(k => ARTICLES.some(a => a.category === k)))
    expect(groups.reduce((n, g) => n + g.articles.length, 0)).toBe(ARTICLES.length)
  })

  it('searches title, summary and category', () => {
    expect(searchArticles('duck').map(a => a.slug)).toContain('duck-dive-and-streamlining')
    expect(searchArticles('NUTRITION').map(a => a.slug)).toEqual(['eat-to-dive'])
    expect(searchArticles('')).toHaveLength(ARTICLES.length)
  })

  it('looks up articles by slug', () => {
    expect(articleBySlug('eat-to-dive')?.title).toBe('Eat to dive')
    expect(articleBySlug('nope')).toBeNull()
  })

  it('parses **bold** segments', () => {
    expect(parseInline('a **b** c')).toEqual([
      { text: 'a ', bold: false }, { text: 'b', bold: true }, { text: ' c', bold: false },
    ])
    expect(parseInline('plain')).toEqual([{ text: 'plain', bold: false }])
  })
})
