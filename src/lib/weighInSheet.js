// Printable paper weigh-in sheet. The weighmaster keeps a paper record
// alongside the app (in case of challenges, and for most-meritorious
// nominations, which are decided on paper rather than in the app).
//
// One block per team: every species in alphabetical order with boxes to tick
// and write an individual weight, then bulk weight, total, a most-meritorious
// nomination line and signatures.

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export function sortSpecies(fish) {
  return [...(fish || [])].sort((a, b) =>
    (a.species_name || '').localeCompare(b.species_name || '', 'en', { sensitivity: 'base' }))
}

// Expand allow_multiples species into one line per fish (#1, #2, ...).
export function speciesLines(fish) {
  const lines = []
  for (const f of sortSpecies(fish)) {
    const n = f.allow_multiples ? Math.max(1, parseInt(f.max_count, 10) || 1) : 1
    for (let i = 1; i <= n; i++) lines.push(n > 1 ? `${f.species_name} #${i}` : f.species_name)
  }
  return lines
}

/**
 * @param {object} opts
 * @param {string} opts.title     e.g. "SNZ Nationals 2027 — Open"
 * @param {string} [opts.subtitle] e.g. "Day 1 weigh-in"
 * @param {{name: string, divers?: string}[]} opts.teams
 * @param {object[]} opts.fish    comp fish rows (species_name, allow_multiples, max_count)
 */
export function buildWeighInSheetHtml({ title, subtitle = '', teams, fish }) {
  const lines = speciesLines(fish)
  const half = Math.ceil(lines.length / 2)
  const cols = [lines.slice(0, half), lines.slice(half)]
  const speciesTable = rows => `
    <table class="sp"><thead><tr><th>Species</th><th class="tk">✓</th><th class="kg">kg</th></tr></thead>
    <tbody>${rows.map(n => `<tr><td>${esc(n)}</td><td></td><td></td></tr>`).join('')}</tbody></table>`

  const blocks = (teams || []).map(t => `
    <section class="team">
      <header>
        <div><div class="tn">${esc(t.name)}</div><div class="dv">${esc(t.divers || '')}</div></div>
        <div class="meta">${esc(subtitle)}</div>
      </header>
      <div class="cols">${cols.map(speciesTable).join('')}</div>
      <table class="foot">
        <tr><td>Bulk weight of the rest (not individually weighed fish)</td><td class="box">kg</td></tr>
        <tr><td>Total points</td><td class="box"></td></tr>
        <tr><td>Most meritorious nomination (species, weight, diver)</td><td class="box wide"></td></tr>
      </table>
      <div class="sig"><span>Weighmaster: ____________________</span><span>Diver: ____________________</span><span>Time: ________</span></div>
    </section>`).join('')

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} ${esc(subtitle)}</title>
<style>
  @page { size: A4; margin: 12mm; }
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: #111; font-size: 11px; margin: 0; }
  h1 { font-size: 16px; margin: 0 0 2px; } .sub { color: #555; margin-bottom: 10px; }
  .team { border: 1.5px solid #111; border-radius: 6px; padding: 8px 10px; margin-bottom: 10px; page-break-inside: avoid; break-inside: avoid; }
  header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #999; padding-bottom: 4px; margin-bottom: 6px; }
  .tn { font-size: 14px; font-weight: 800; } .dv { color: #444; } .meta { font-weight: 700; }
  .cols { display: flex; gap: 10px; } .cols table { flex: 1; }
  table { border-collapse: collapse; width: 100%; }
  .sp th, .sp td { border: 1px solid #bbb; padding: 3px 5px; text-align: left; height: 14px; }
  .sp th { background: #f1f1f1; } .sp .tk { width: 22px; } .sp .kg { width: 48px; }
  .foot { margin-top: 6px; } .foot td { border: 1px solid #bbb; padding: 5px; }
  .foot .box { width: 90px; text-align: right; color: #888; } .foot .wide { width: 45%; }
  .sig { display: flex; justify-content: space-between; margin-top: 8px; }
  .noprint { margin: 10px 0; } @media print { .noprint { display: none; } }
</style></head><body>
<div class="noprint"><button onclick="window.print()">Print</button></div>
<h1>${esc(title)}</h1><div class="sub">${esc(subtitle)} · ${(teams || []).length} teams · Any fish may be weighed on its own (counts up to 8 kg); leave those out of the bulk weight.</div>
${blocks || '<p>No teams.</p>'}
</body></html>`
}

export function printWeighInSheet(opts) {
  const w = window.open('', '_blank')
  if (!w) { alert('Allow pop-ups to print the weigh-in sheet.'); return }
  w.document.open()
  w.document.write(buildWeighInSheetHtml(opts))
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 300)
}
