// Helpers for turning survey_responses rows (answers jsonb) into CSV
// columns and quick tallies. Question definitions come from
// src/lib/nationalSurvey2026.js.

const labelOf = (list, value) => list?.find(o => o.value === value)?.label ?? value

// One CSV column per question; matrix / checks questions get one column per row.
// Answers are exported as their human-readable labels.
export function surveyCsvColumns(questions) {
  const cols = [
    { label: 'Response ID', key: 'id' },
    { label: 'Submitted', key: 'created_at' },
    { label: 'Signed-in member', value: r => (r.user_id ? 'yes' : 'no') },
  ]
  for (const q of questions) {
    const n = `Q${q.id.slice(1)}`
    const a = (r) => r.answers?.[q.id]
    if (q.type === 'single') {
      cols.push({ label: `${n} ${q.text}`, value: r => (a(r) ? labelOf(q.options, a(r)) : '') })
    } else if (q.type === 'multi') {
      cols.push({ label: `${n} ${q.text}`, value: r => (a(r) || []).map(v => labelOf(q.options, v)).join('; ') })
    } else if (q.type === 'matrix') {
      for (const row of q.rows) cols.push({ label: `${n} ${row.label}`, value: r => a(r)?.[row.value] || '' })
    } else if (q.type === 'checks') {
      for (const row of q.rows) {
        cols.push({ label: `${n} ${row.label}`, value: r => (a(r)?.[row.value] || []).map(v => labelOf(q.columns, v)).join('; ') })
      }
    } else if (q.type === 'text') {
      cols.push({ label: `${n} ${q.text}`, value: r => a(r) || '' })
    } else if (q.type === 'contact') {
      cols.push({ label: 'Contact name', key: 'contact_name' })
      cols.push({ label: 'Contact email', key: 'contact_email' })
    }
    if (q.options?.some(o => o.other)) {
      cols.push({ label: `${n} Other (please specify)`, value: r => r.answers?.[`${q.id}_other`] || '' })
    }
  }
  return cols
}

// Counts per option for a single / multi question.
export function tallyQuestion(q, responses) {
  const counts = q.options.map(o => ({ value: o.value, label: o.label, count: 0 }))
  let answered = 0
  for (const r of responses) {
    const v = r.answers?.[q.id]
    const picked = Array.isArray(v) ? v : v ? [v] : []
    if (!picked.length) continue
    answered++
    for (const p of picked) {
      const c = counts.find(x => x.value === p)
      if (c) c.count++
    }
  }
  return { counts, answered }
}
