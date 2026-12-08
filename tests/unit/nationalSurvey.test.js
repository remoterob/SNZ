import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  SECTIONS, QUESTIONS, QUESTION_BY_ID, validateQuestion, validateAll, cleanAnswers,
} from '../../src/lib/nationalSurvey2026.js'
import { surveyCsvColumns, tallyQuestion } from '../../src/lib/surveyResults.js'

// A complete, valid set of answers: first option for every required single /
// multi, every row of required matrices.
function fullAnswers() {
  const a = {}
  for (const q of QUESTIONS) {
    if (!q.required) continue
    if (q.type === 'single') a[q.id] = q.options[0].value
    if (q.type === 'multi') a[q.id] = [q.options[0].value]
    if (q.type === 'matrix') a[q.id] = Object.fromEntries(q.rows.filter(r => r.value !== 'other').map(r => [r.value, q.scale[0]]))
  }
  return a
}

describe('question definitions', () => {
  it('has all 55 AUF questions, numbered 1–55 in order', () => {
    expect(QUESTIONS.map(q => q.id)).toEqual(Array.from({ length: 55 }, (_, i) => `q${i + 1}`))
  })

  it('has unique option / row values within each question', () => {
    for (const q of QUESTIONS) {
      for (const list of [q.options, q.rows, q.columns].filter(Boolean)) {
        const values = list.map(o => o.value)
        expect(new Set(values).size, q.id).toBe(values.length)
      }
    }
  })

  it('exclusive values exist among the options', () => {
    for (const q of QUESTIONS.filter(q => q.exclusive)) {
      for (const x of q.exclusive) expect(q.options.some(o => o.value === x), `${q.id} ${x}`).toBe(true)
    }
  })

  it('keeps Australian references out of the NZ wording', () => {
    const text = JSON.stringify(SECTIONS.map(s => ({ ...s, questions: s.questions.map(({ au, ...q }) => q) })))
    expect(text).not.toMatch(/Australia|AUF|interstate|\bQld\b|\bNSW\b/)
  })
})

describe('validation', () => {
  it('accepts a complete response', () => {
    expect(validateAll(fullAnswers())).toEqual({})
  })

  it('flags missing required answers', () => {
    const a = fullAnswers()
    delete a.q1
    a.q29 = { physical_health: 'Agree' }
    const errors = validateAll(a)
    expect(errors.q1).toBe('Required')
    expect(errors.q29).toBe('Please answer every row')
  })

  it('rejects unknown options and too many picks', () => {
    expect(validateQuestion(QUESTION_BY_ID.q1, { q1: 'nsw' })).toBe('Invalid option')
    expect(validateQuestion(QUESTION_BY_ID.q8, { q8: ['pelagic', 'temperate_reef', 'crustaceans', 'shellfish'] })).toBe('Select up to 3')
    expect(validateQuestion(QUESTION_BY_ID.q29, { q29: { physical_health: 'Strongly agree' } })).toBe('Invalid answer')
    expect(validateQuestion(QUESTION_BY_ID.q45, { q45: { blackout: ['maybe'] } })).toBe('Invalid answer')
  })

  it('allows optional questions to be skipped', () => {
    for (const id of ['q23', 'q37', 'q38', 'q45', 'q46', 'q53', 'q54', 'q55']) {
      expect(validateQuestion(QUESTION_BY_ID[id], {}), id).toBeNull()
    }
  })

  it('checks the contact email format only when given', () => {
    expect(validateQuestion(QUESTION_BY_ID.q54, {})).toBeNull()
    expect(validateQuestion(QUESTION_BY_ID.q54, { contact_email: 'nope' })).toMatch(/valid email/)
    expect(validateQuestion(QUESTION_BY_ID.q54, { contact_email: 'a@b.nz' })).toBeNull()
  })
})

describe('cleanAnswers', () => {
  it('drops unknown keys and contact fields, keeps "other" text only when other is picked', () => {
    const out = cleanAnswers({
      q1: 'auckland', q6: ['shore', 'other'], q6_other: ' Kayak ', q27: 'no_preference', q27_other: 'ignored',
      evil: 'x', contact_email: 'a@b.nz', q55: '  hello  ', q18: [],
    })
    expect(out).toEqual({ q1: 'auckland', q6: ['shore', 'other'], q6_other: 'Kayak', q27: 'no_preference', q55: 'hello' })
  })
})

describe('admin export helpers', () => {
  const rows = [
    { id: '1', created_at: 't', user_id: null, contact_name: null, contact_email: null,
      answers: { q1: 'auckland', q6: ['shore', 'boat'], q29: { physical_health: 'Agree' }, q45: { blackout: ['personally', 'witnessed'] } } },
    { id: '2', created_at: 't', user_id: 'u', contact_name: 'Jo', contact_email: 'jo@x.nz', answers: { q1: 'otago', q6: ['shore'] } },
  ]

  it('builds labelled CSV columns, one per matrix row', () => {
    const cols = surveyCsvColumns(QUESTIONS)
    const get = (label) => cols.find(c => c.label.startsWith(label))
    expect(get('Q1 ').value(rows[0])).toBe('Auckland')
    expect(get('Q6 ').value(rows[0])).toBe('Shore diving; Boat diving')
    expect(get('Q29 Spearfishing has improved my physical health').value(rows[0])).toBe('Agree')
    expect(get('Q45 Shallow water blackout').value(rows[0])).toBe('Personally; Witnessed')
    expect(cols.some(c => c.label === 'Contact email')).toBe(true)
  })

  it('tallies picks per option', () => {
    const { counts, answered } = tallyQuestion(QUESTION_BY_ID.q6, rows)
    expect(answered).toBe(2)
    expect(counts.find(c => c.value === 'shore').count).toBe(2)
    expect(counts.find(c => c.value === 'boat').count).toBe(1)
  })
})

// ── Submit function ──────────────────────────────────────────────────────────
const inserted = []
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: (table) => ({
      select: () => ({ eq: () => ({ gte: async () => ({ count: 0, error: null }) }) }),
      insert: (row) => {
        inserted.push({ table, row })
        return { select: () => ({ single: async () => ({ data: { id: 'new-id' }, error: null }) }) }
      },
    }),
  }),
}))

describe('national-survey-submit', () => {
  let handler
  beforeEach(async () => {
    inserted.length = 0
    ;({ handler } = await import('../../netlify/functions/national-survey-submit.mjs'))
  })

  const post = (body) => handler({ httpMethod: 'POST', headers: {}, body: JSON.stringify(body) })
  const longAgo = Date.now() - 10 * 60 * 1000

  it('stores a valid response', async () => {
    const answers = { ...fullAnswers(), contact_name: ' Jo ', contact_email: 'JO@X.NZ', bogus: 1 }
    const res = await post({ answers, form_started_at: longAgo })
    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.body).id).toBe('new-id')
    const row = inserted.find(i => i.table === 'survey_responses').row
    expect(row.survey).toBe('national-2026')
    expect(row.contact_email).toBe('jo@x.nz')
    expect(row.contact_name).toBe('Jo')
    expect(row.answers.bogus).toBeUndefined()
    expect(row.answers.contact_email).toBeUndefined()
  })

  it('rejects an incomplete response with the question numbers', async () => {
    const answers = fullAnswers()
    delete answers.q12
    const res = await post({ answers, form_started_at: longAgo })
    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.body).error).toMatch(/12/)
    expect(inserted).toHaveLength(0)
  })

  it('silently drops honeypot and too-fast submissions', async () => {
    for (const extra of [{ honeypot: 'x', form_started_at: longAgo }, { form_started_at: Date.now() }]) {
      const res = await post({ answers: fullAnswers(), ...extra })
      expect(res.statusCode).toBe(200)
      expect(JSON.parse(res.body).id).toBeNull()
    }
    expect(inserted).toHaveLength(0)
  })
})
