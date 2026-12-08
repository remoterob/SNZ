import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { toCSV, downloadCSV } from '../lib/csvExport'
import { adminToken } from '../lib/supabase'
import { QUESTIONS, SURVEY_TITLE } from '../lib/nationalSurvey2026'
import { surveyCsvColumns, tallyQuestion } from '../lib/surveyResults'

const SNZ_BLUE = '#2B6CB0'
const SNZ_DARK = '#1e3a5f'

function Tally({ q, responses }) {
  const { counts, answered } = tallyQuestion(q, responses)
  const max = Math.max(1, ...counts.map(c => c.count))
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <p className="text-sm font-bold text-gray-800"><span className="text-gray-400 mr-1">{q.id.slice(1)}.</span>{q.text}</p>
      <p className="text-xs text-gray-400 mb-3">{answered} answered</p>
      <div className="space-y-1.5">
        {counts.map(c => (
          <div key={c.label} className="text-xs">
            <div className="flex justify-between gap-2 text-gray-700">
              <span className="truncate">{c.label}</span>
              <span className="font-bold flex-shrink-0">{c.count}{answered ? ` · ${Math.round((c.count / answered) * 100)}%` : ''}</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${(c.count / max) * 100}%`, background: SNZ_BLUE }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// One response, expandable to every answer (same labels and formatting as the CSV).
function RawResponse({ response, index, columns }) {
  const [open, setOpen] = useState(false)
  const region = columns.find(c => c.label.startsWith('Q1 '))?.value(response) || 'No region'
  const answered = columns.filter(c => {
    const v = c.value ? c.value(response) : response[c.key]
    return v !== '' && v != null
  })
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden" data-testid="raw-response">
      <button type="button" onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-gray-50">
        <div className="min-w-0">
          <p className="font-bold text-gray-900 text-sm truncate">#{index} · {region}</p>
          <p className="text-xs text-gray-400">
            {new Date(response.created_at).toLocaleString('en-NZ')}
            {response.contact_email ? ` · ${response.contact_email}` : ''}
          </p>
        </div>
        <span className="text-xs text-gray-400 flex-shrink-0">{open ? 'Hide' : 'Show answers'}</span>
      </button>
      {open && (
        <dl className="border-t border-gray-100 px-4 py-3 bg-gray-50 text-xs divide-y divide-gray-100">
          {answered.map(c => (
            <div key={c.label} className="py-1.5 grid sm:grid-cols-2 gap-x-4">
              <dt className="text-gray-500">{c.label}</dt>
              <dd className="text-gray-900 font-semibold whitespace-pre-wrap break-words">{String(c.value ? c.value(response) : response[c.key])}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

export default function NationalSurveyAdmin() {
  const navigate = useNavigate()
  const [responses, setResponses] = useState(null)
  const [error, setError] = useState('')
  const [view, setView] = useState('raw') // 'raw' | 'counts'
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/.netlify/functions/national-survey-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminToken: adminToken(), action: 'list' }),
    })
      .then(async r => {
        const data = await r.json().catch(() => ({}))
        if (r.status === 401) throw new Error('Your admin login has expired — please sign in again.')
        if (!r.ok) throw new Error(data.error || 'Failed to load responses')
        setResponses(data.responses)
      })
      .catch(e => setError(e.message))
  }, [])

  const columns = useMemo(() => surveyCsvColumns(QUESTIONS), [])
  const tallied = QUESTIONS.filter(q => q.type === 'single' || q.type === 'multi')

  // Free-text search across every exported value of a response.
  const filtered = useMemo(() => {
    if (!responses) return []
    const term = search.trim().toLowerCase()
    if (!term) return responses
    return responses.filter(r => columns.some(c => String((c.value ? c.value(r) : r[c.key]) ?? '').toLowerCase().includes(term)))
  }, [responses, search, columns])

  const exportCSV = () => {
    downloadCSV(`national-survey-2026-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(responses || [], columns))
  }

  const tabCls = (v) => `px-4 py-2 rounded-lg text-sm font-bold transition ${
    view === v ? 'bg-blue-50 text-blue-700 border-2 border-blue-500' : 'border-2 border-gray-200 text-gray-600 hover:border-gray-300'
  }`

  return (
    <div className="min-h-screen bg-gray-50">
      <div style={{ background: SNZ_DARK }} className="px-6 py-3 flex items-center gap-3 border-b border-blue-900">
        <button onClick={() => navigate('/admin')}
          className="flex items-center gap-1.5 text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          ← Admin
        </button>
        <span className="text-white font-bold text-sm">{SURVEY_TITLE} · Results</span>
        <button onClick={() => navigate('/national-survey')}
          className="ml-auto text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          View survey
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
        {error && <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">{error}</div>}
        {responses === null && !error && <p className="text-gray-400 text-sm">Loading…</p>}

        {responses && (
          <>
            <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-3xl font-black text-gray-900" data-testid="response-count">{responses.length}</p>
                <p className="text-xs text-gray-400">Responses</p>
              </div>
              <button onClick={exportCSV} disabled={!responses.length} data-testid="export-csv"
                className="px-5 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-40" style={{ background: SNZ_BLUE }}>
                Export CSV (all answers)
              </button>
            </div>

            <div className="flex gap-2">
              <button type="button" className={tabCls('raw')} onClick={() => setView('raw')}>Raw responses</button>
              <button type="button" className={tabCls('counts')} onClick={() => setView('counts')}>Counts</button>
            </div>

            {view === 'raw' && (
              <>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search any answer, comment or email"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
                {responses.length === 0 && <p className="text-gray-400 text-sm">No responses yet.</p>}
                {responses.length > 0 && filtered.length === 0 && <p className="text-gray-400 text-sm">No responses match that search.</p>}
                <div className="space-y-2">
                  {filtered.map(r => (
                    <RawResponse key={r.id} response={r} columns={columns}
                      index={responses.length - responses.indexOf(r)} />
                  ))}
                </div>
              </>
            )}

            {view === 'counts' && (
              <>
                <p className="text-xs text-gray-500">
                  Quick counts for the pick-one and tick-all questions. The CSV has every answer, including the rating
                  grids and written comments, one column per question (and per row for grids).
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {tallied.map(q => <Tally key={q.id} q={q} responses={responses} />)}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
