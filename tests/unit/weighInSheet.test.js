import { describe, it, expect } from 'vitest'
import { sortSpecies, speciesLines, buildWeighInSheetHtml } from '../../src/lib/weighInSheet'

const fish = [
  { species_name: 'snapper' },
  { species_name: 'Kingfish', allow_multiples: true, max_count: 2 },
  { species_name: 'Butterfish' },
]

describe('weigh-in sheet', () => {
  it('sorts species alphabetically, case-insensitive', () => {
    expect(sortSpecies(fish).map(f => f.species_name)).toEqual(['Butterfish', 'Kingfish', 'snapper'])
  })
  it('expands multiples into numbered lines', () => {
    expect(speciesLines(fish)).toEqual(['Butterfish', 'Kingfish #1', 'Kingfish #2', 'snapper'])
  })
  it('renders a block per team with escaped names and a meritorious line', () => {
    const html = buildWeighInSheetHtml({ title: 'Nats', subtitle: 'Day 2 weigh-in', teams: [{ name: 'Fish & <Chips>', divers: 'A & B' }, { name: 'Two' }], fish })
    expect(html.match(/class="team"/g)).toHaveLength(2)
    expect(html).toContain('Fish &amp; &lt;Chips&gt;')
    expect(html).toContain('Most meritorious nomination')
    expect(html).toContain('Day 2 weigh-in')
    expect(html.indexOf('Butterfish')).toBeLessThan(html.indexOf('snapper'))
  })
})
