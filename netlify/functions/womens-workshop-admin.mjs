// Netlify Function: admin list for the women's workshop signups.
//
// Gated by the shared SNZ admin token (lib/adminAuth.js). workshop_signups has
// no client RLS policies (migration 052), so this is the only read path.
//
// Actions (POST, `action` in the body):
//   list      every signup, newest first, plus whether signups are open
//   set_open  open or close signups ({ open: boolean })

import { createClient } from '@supabase/supabase-js'
import adminAuth from './lib/adminAuth.js'
import { WORKSHOP_SLUG } from '../../src/lib/womensWorkshop.js'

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
    const [ws, su] = await Promise.all([
      supabase.from('workshops').select('signups_open').eq('slug', WORKSHOP_SLUG).maybeSingle(),
      supabase.from('workshop_signups').select('*').eq('workshop_slug', WORKSHOP_SLUG)
        .order('created_at', { ascending: false }),
    ])
    const error = ws.error || su.error
    if (error) {
      console.error('womens-workshop-admin list:', error.message)
      return json(500, { error: error.message })
    }
    return json(200, { signups: su.data, open: !!ws.data?.signups_open })
  }

  if (body.action === 'set_open') {
    if (typeof body.open !== 'boolean') return json(400, { error: 'Missing open' })
    const { data, error } = await supabase.from('workshops')
      .update({ signups_open: body.open }).eq('slug', WORKSHOP_SLUG).select('signups_open').single()
    if (error) return json(500, { error: error.message })
    return json(200, { open: data.signups_open })
  }

  return json(400, { error: `Unknown action: ${body.action}` })
}
