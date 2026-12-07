import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createRequire } from 'node:module'
import { perCompetitorCents, isEarlyBirdNow, dollars } from '../../src/lib/compFees.js'

// The Netlify function lib is CommonJS.
const require = createRequire(import.meta.url)
const { buildNationalsEntryLineItems, buildNationalsExtraLineItems } =
  require('../../netlify/functions/lib/nationalsFees.js')

// Freeze the clock so early-bird checks are deterministic.
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-06-01T00:00:00Z')) })
afterEach(() => { vi.useRealTimers() })

describe('compFees', () => {
  const comp = {
    early_bird_cutoff: '2026-07-01T00:00:00Z',
    category_fees: { Open: { early_bird: 4000, standard: 5000 }, Junior: { standard: 2000 } },
  }

  it('charges the early-bird price before the cutoff', () => {
    expect(isEarlyBirdNow(comp)).toBe(true)
    expect(perCompetitorCents(comp, 'Open')).toBe(4000)
  })
  it('charges the standard price after the cutoff', () => {
    vi.setSystemTime(new Date('2026-07-02T00:00:00Z'))
    expect(perCompetitorCents(comp, 'Open')).toBe(5000)
  })
  it('uses standard when a category has no early-bird price', () => {
    expect(perCompetitorCents(comp, 'Junior')).toBe(2000)
  })
  it('falls back to entry_fee_cents, then the default', () => {
    expect(perCompetitorCents({ entry_fee_cents: 3000 }, 'Open')).toBe(3000)
    expect(perCompetitorCents(null)).toBe(5000)
  })
  it('formats cents as whole dollars', () => {
    expect(dollars(4000)).toBe('$40')
    expect(dollars(null)).toBe('$0')
  })
})

describe('nationalsFees (server-side checkout amounts)', () => {
  const categoryFees = {
    open: { early_bird: 100, standard: 120 },
    photography: { standard: 20 },
    finswim: { standard: 15 },
    merch: { jacket: { price: 80 }, shirt: { price: 35 } },
    meal: { price: 60 },
  }

  it('returns null when fees are TBC so nothing is charged', () => {
    expect(buildNationalsEntryLineItems({ diverSlot: 1, nationalsEvent: { open: true }, categoryFees: null })).toBeNull()
    expect(buildNationalsExtraLineItems({ categoryFees: undefined })).toBeNull()
  })

  it('charges team events, this diver\'s per-diver events, and merch', () => {
    const items = buildNationalsEntryLineItems({
      diverSlot: 2,
      nationalsEvent: { open: true, photography_d1: true, finswim_d2: true },
      merch: { jacket: { gender: 'M', size: 'L' }, meal_qty: 2 },
      categoryFees,
      isEarlyBird: true,
    })
    expect(items.map(i => i.amountCents)).toEqual([10000, 1500, 8000, 12000])
    expect(items.some(i => i.name.includes('Photography'))).toBe(false) // that was diver 1's
  })

  it('reads bare per-diver keys for an individual entry', () => {
    const items = buildNationalsEntryLineItems({
      diverSlot: 1, nationalsEvent: { is_individual: true, photography: true }, categoryFees, isEarlyBird: false,
    })
    expect(items).toEqual([{ name: '📸 Snorkel Photography', amountCents: 2000 }])
  })

  it('skips merch with no size chosen', () => {
    const items = buildNationalsEntryLineItems({
      diverSlot: 1, nationalsEvent: {}, merch: { shirt: { gender: 'F' } }, categoryFees,
    })
    expect(items).toEqual([])
  })

  it('prices extras from category fees, with shirt quantity', () => {
    const items = buildNationalsExtraLineItems({
      categoryFees, extraMealQty: '3', extraShirt: { gender: 'F', size: 'S' }, extraShirtQty: 2,
    })
    expect(items).toEqual([
      { name: '👕 Event T-Shirt (F S) × 2', amountCents: 7000 },
      { name: '🍽️ Prize Giving Dinner × 3', amountCents: 18000 },
    ])
  })
})
