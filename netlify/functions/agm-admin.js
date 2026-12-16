// Netlify Function: AGM admin actions that touch private data.
//
// The Google Meet link lives in agm_meeting_links (RLS on, no policies — see
// migration 051), and agm_virtual_registrations is only readable by each
// member for their own row. This function is how the AGM admin page reads
// and sets the link and lists who has registered to attend online.
// Gated by the shared admin token (lib/adminAuth.js), then the service-role
// key bypasses RLS.
//
// Actions (POST, dispatched via `action`):
//   getLink         { meetingId }       -> { url }
//   setLink         { meetingId, url }  -> { success }   (empty url removes it)
//   listRegistrants { meetingId }       -> { registrants: [{ member_id, name, email, created_at, joined }] }

const { createClient } = require('@supabase/supabase-js')
const { requireAdmin } = require('./lib/adminAuth')

const supabase = createClient(
  process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

function normaliseUrl(url) {
  const u = String(url || '').trim()
  if (!u) return ''
  return /^https?:\/\//i.test(u) ? u : `https://${u}`
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' }
  }

  let body
  try {
    body = JSON.parse(event.body || '{}')
  } catch {
    return json(400, { error: 'Bad request' })
  }

  if (!requireAdmin(event, body)) {
    return json(401, { error: 'Unauthorised' })
  }

  const { action, meetingId } = body
  if (!meetingId) return json(400, { error: 'meetingId is required' })

  try {
    if (action === 'getLink') {
      const { data, error } = await supabase.from('agm_meeting_links')
        .select('virtual_join_url').eq('meeting_id', meetingId).maybeSingle()
      if (error) throw error
      return json(200, { url: data?.virtual_join_url || '' })
    }

    if (action === 'setLink') {
      const url = normaliseUrl(body.url)
      if (url) {
        const { error } = await supabase.from('agm_meeting_links')
          .upsert({ meeting_id: meetingId, virtual_join_url: url, updated_at: new Date().toISOString() },
            { onConflict: 'meeting_id' })
        if (error) throw error
      } else {
        const { error } = await supabase.from('agm_meeting_links').delete().eq('meeting_id', meetingId)
        if (error) throw error
      }
      const { error: flagErr } = await supabase.from('agm_meetings')
        .update({ virtual_enabled: !!url, virtual_join_url: null }).eq('id', meetingId)
      if (flagErr) throw flagErr
      return json(200, { success: true })
    }

    if (action === 'listRegistrants') {
      const { data: regs, error } = await supabase.from('agm_virtual_registrations')
        .select('member_id, created_at').eq('meeting_id', meetingId).order('created_at')
      if (error) throw error
      const ids = (regs || []).map(r => r.member_id)
      let members = [], attendees = []
      if (ids.length) {
        const [{ data: m, error: mErr }, { data: a, error: aErr }] = await Promise.all([
          supabase.from('members').select('id, name, email').in('id', ids),
          supabase.from('agm_attendees').select('member_id').eq('meeting_id', meetingId).in('member_id', ids),
        ])
        if (mErr) throw mErr
        if (aErr) throw aErr
        members = m || []
        attendees = a || []
      }
      const byId = Object.fromEntries(members.map(m => [m.id, m]))
      const joined = new Set(attendees.map(a => a.member_id))
      return json(200, {
        registrants: (regs || []).map(r => ({
          member_id: r.member_id,
          name: byId[r.member_id]?.name || 'Unknown member',
          email: byId[r.member_id]?.email || '',
          created_at: r.created_at,
          joined: joined.has(r.member_id),
        })),
      })
    }

    return json(400, { error: `Unknown action: ${action}` })
  } catch (err) {
    console.error('agm-admin error:', err)
    return json(500, { error: err.message })
  }
}
