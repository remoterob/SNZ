// "Be Better Informed" — article library (/informed) and article reader
// (/informed/:slug). Content comes from src/lib/informedArticles.js.
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ARTICLES, CATEGORIES, articleBySlug, groupByCategory, searchArticles, parseInline,
} from '../lib/informedArticles'

const SNZ_BLUE = '#2B6CB0'
const SNZ_DARK = '#1e3a5f'

function Shell({ children }) {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-gray-50">
      <div style={{ background: SNZ_DARK }} className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2 print:hidden">
        <button onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          ← SNZ Hub
        </button>
        <button onClick={() => navigate('/informed')}
          className="text-white/80 hover:text-white text-xs font-semibold">
          Be Better Informed
        </button>
      </div>
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">{children}</div>
    </div>
  )
}

function Inline({ text }) {
  return parseInline(text).map((s, i) => s.bold ? <strong key={i} className="font-bold text-gray-900">{s.text}</strong> : <span key={i}>{s.text}</span>)
}

function Thumb({ article, className = '' }) {
  if (article.image) {
    return <img src={article.image} alt="" loading="lazy" className={`object-cover bg-gray-100 ${className}`} />
  }
  return (
    <div className={`flex items-center justify-center bg-blue-50 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={SNZ_BLUE} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .5 8 1.5 3 3.5 3.5 3.77 3.5a8.23 8.23 0 0 1 0-6.33Z"/></svg>
    </div>
  )
}

function ArticleCard({ article }) {
  const navigate = useNavigate()
  return (
    <button onClick={() => navigate(`/informed/${article.slug}`)}
      className="w-full text-left bg-white border-2 border-gray-200 rounded-2xl p-3 sm:p-4 flex gap-4 items-center hover:shadow-md transition group"
      onMouseEnter={e => { e.currentTarget.style.borderColor = SNZ_BLUE }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb' }}>
      <Thumb article={article} className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="font-black text-gray-900 leading-snug">{article.title}</div>
        <p className="text-sm text-gray-500 leading-relaxed mt-1">{article.summary}</p>
      </div>
      <span className="font-bold group-hover:translate-x-1 transition-transform flex-shrink-0" style={{ color: SNZ_BLUE }}>→</span>
    </button>
  )
}

export function InformedLibrary() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const groups = useMemo(() => {
    const filtered = searchArticles(query).filter(a => category === 'all' || a.category === category)
    return groupByCategory(filtered)
  }, [query, category])
  const usedCats = useMemo(() => groupByCategory().map(g => g.key), [])

  return (
    <Shell>
      <section className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
        <h1 className="text-3xl font-black text-gray-900 leading-tight">Be Better Informed</h1>
        <p className="text-gray-500 mt-2 leading-relaxed">
          Practical reading on safety, technique, warm ups, training and recovery, to help you dive safer and hunt better.
          {' '}{ARTICLES.length} articles.
        </p>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search articles"
          className="mt-4 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
        <div className="flex flex-wrap gap-2 mt-3">
          {['all', ...usedCats].map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className="text-xs font-bold px-3 py-1.5 rounded-full border transition"
              style={category === c
                ? { background: SNZ_BLUE, color: 'white', borderColor: SNZ_BLUE }
                : { background: 'white', color: '#4b5563', borderColor: '#d1d5db' }}>
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
      </section>

      {groups.length === 0 && (
        <p className="text-center text-sm text-gray-400 py-8">No articles match that search.</p>
      )}

      {groups.map(g => (
        <section key={g.key} className="space-y-3">
          <div>
            <h2 className="text-xs font-bold tracking-widest text-gray-400 uppercase">{g.key}</h2>
            <p className="text-sm text-gray-500">{g.blurb}</p>
          </div>
          {g.articles.map(a => <ArticleCard key={a.slug} article={a} />)}
        </section>
      ))}
    </Shell>
  )
}

function Block({ b }) {
  if (b.h) return <h2 className="text-xl font-black text-gray-900 pt-4">{b.h}</h2>
  if (b.sub) return <h3 className="font-bold pt-2" style={{ color: SNZ_DARK }}>{b.sub}</h3>
  if (b.p) return <p className="text-gray-700 leading-relaxed"><Inline text={b.p} /></p>
  if (b.ul) return <ul className="list-disc pl-6 space-y-1 text-gray-700">{b.ul.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul>
  if (b.ol) return <ol className="list-decimal pl-6 space-y-1.5 text-gray-700">{b.ol.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol>
  if (b.good) return <ul className="space-y-1">{b.good.map((t, i) => <li key={i} className="text-green-700 flex gap-2"><span>✓</span><span>{t}</span></li>)}</ul>
  if (b.bad) return <ul className="space-y-1">{b.bad.map((t, i) => <li key={i} className="text-red-700 flex gap-2"><span>✗</span><span>{t}</span></li>)}</ul>
  if (b.rows) return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {b.rows.map(([k, v], i) => (
        <div key={i} className={`flex gap-4 px-4 py-2 text-sm ${i % 2 ? 'bg-gray-50' : 'bg-white'}`}>
          <span className="font-bold text-gray-900 w-40 flex-shrink-0">{k}</span>
          <span className="text-gray-700">{v}</span>
        </div>
      ))}
    </div>
  )
  if (b.cards) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {b.cards.map((c, i) => (
        <div key={i} className="bg-blue-50 border border-blue-100 rounded-xl p-4">
          <div className="font-bold text-gray-900">{c.title}</div>
          <p className="text-sm text-gray-700 mt-1 leading-relaxed">{c.text}</p>
        </div>
      ))}
    </div>
  )
  if (b.warn) return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900 leading-relaxed flex gap-3">
      <span className="text-lg leading-none">⚠</span><span>{b.warn}</span>
    </div>
  )
  if (b.image) return <img src={b.image} alt={b.alt || ''} className="w-full rounded-xl border border-gray-200" />
  if (b.closing) return <p className="italic text-gray-500 border-t border-gray-200 pt-4 mt-2 leading-relaxed">{b.closing}</p>
  return null
}

export function InformedArticle() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const article = articleBySlug(slug)
  useEffect(() => { window.scrollTo(0, 0) }, [slug])

  if (!article) {
    return (
      <Shell>
        <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center">
          <p className="text-gray-600">We couldn't find that article.</p>
          <button onClick={() => navigate('/informed')} className="mt-3 font-bold text-sm" style={{ color: SNZ_BLUE }}>See all articles →</button>
        </div>
      </Shell>
    )
  }

  const related = ARTICLES.filter(a => a.slug !== article.slug && a.category === article.category).slice(0, 3)
  const cat = CATEGORIES.find(c => c.key === article.category)
  const heroIsBodyImage = article.body.some(b => b.image === article.image)

  return (
    <Shell>
      <article className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {article.image && !heroIsBodyImage && (
          <img src={article.image} alt="" className="w-full h-56 sm:h-72 object-cover" />
        )}
        <div className="p-5 sm:p-8 space-y-4">
          <div>
            <button onClick={() => navigate('/informed')}
              className="text-xs font-bold tracking-widest uppercase" style={{ color: SNZ_BLUE }}>
              {cat?.key || article.category}
            </button>
            <h1 className="text-3xl font-black text-gray-900 leading-tight mt-1">{article.title}</h1>
            {article.subtitle && <p className="text-gray-500 mt-1">{article.subtitle}</p>}
          </div>
          {article.body.map((b, i) => <Block key={i} b={b} />)}
          {article.download && (
            <a href={article.download.href} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-lg text-white"
              style={{ background: SNZ_BLUE }}>
              {article.download.label}
            </a>
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-bold tracking-widest text-gray-400 uppercase">More on {article.category}</h2>
          {related.map(a => <ArticleCard key={a.slug} article={a} />)}
        </section>
      )}

      <button onClick={() => navigate('/informed')} className="font-bold text-sm" style={{ color: SNZ_BLUE }}>
        ← All articles
      </button>
    </Shell>
  )
}

export default InformedLibrary
