// Netlify Function: admin view / export for the National Spearfishing Survey.
//
// survey_responses has no client RLS policies (migration 048), so this is
// the only read path. Gated by the shared SNZ admin token (lib/adminAuth.js).
//
// Actions (POST, `action` in the body):
//   list — every response for this survey, newest first (answers jsonb
//          included; the admin page flattens it into CSV columns using the
//          question definitions).

import { createClient } from '@supabase/supabase-js'
import adminAuth from './lib/adminAuth.js'
import { SURVEY_SLUG } from '../../src/lib/nationalSurvey2026.js'

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' }

  let body
  try { body = JSON.parse(event.body || '{}') } catch { return json(400, { error: 'Bad request' }) }

  if (!adminAuth.requireAdmin(event, body)) return json(401, { error: 'Unauthorised' })

  const supabase = createClient(
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  if (body.action === 'list') {
    // Page through in 1,000-row chunks (PostgREST's default cap).
    const rows = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from('survey_responses')
        .select('id, created_at, user_id, answers, contact_name, contact_email')
        .eq('survey', SURVEY_SLUG)
        .order('created_at', { ascending: false })
        .range(from, from + 999)
      if (error) {
        console.error('national-survey-admin list:', error)
        return json(500, { error: error.message })
      }
      rows.push(...data)
      if (data.length < 1000) break
    }
    return json(200, { responses: rows })
  }

  return json(400, { error: `Unknown action: ${body.action}` })
}
