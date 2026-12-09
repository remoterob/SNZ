// Small shared pieces for the club finder and club profile pages.
import { normalizeUrl } from '../lib/clubs'
import { SNZ_BLUE } from './ClubsShell'

export function ClubAvatar({ club, size = 'md' }) {
  const cls = size === 'lg' ? 'w-20 h-20 text-3xl rounded-2xl' : size === 'sm' ? 'w-9 h-9 text-sm rounded-lg' : 'w-12 h-12 text-lg rounded-xl'
  return club.logo_url
    ? <img src={club.logo_url} alt="" className={`${cls} object-contain bg-white border border-gray-100 shrink-0`} />
    : (
      <div className={`${cls} shrink-0 flex items-center justify-center text-white font-black`} style={{ background: SNZ_BLUE }}>
        {club.name.charAt(0)}
      </div>
    )
}

export function AffiliationBadge({ club }) {
  return (
    <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${club.is_affiliated ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
      {club.is_affiliated ? 'SNZ affiliated club' : 'Club'}
    </span>
  )
}

export function OfferChips({ offers, max, size = 'sm' }) {
  const list = Array.isArray(offers) ? offers : []
  if (!list.length) return null
  const shown = max ? list.slice(0, max) : list
  const cls = size === 'xs' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map(o => (
        <span key={o} className={`${cls} rounded-full bg-sky-50 text-sky-800 font-semibold border border-sky-100`}>{o}</span>
      ))}
      {max && list.length > max && <span className={`${cls} text-gray-400 font-semibold`}>+{list.length - max} more</span>}
    </div>
  )
}

export function ExtLink({ href, children }) {
  const url = normalizeUrl(href)
  if (!url) return null
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm font-bold px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50"
      style={{ color: SNZ_BLUE }}>
      {children} ↗
    </a>
  )
}

// "Contact the club" + website / social links + any extra links.
export function ClubLinks({ club, extra = true }) {
  const links = extra && Array.isArray(club.links) ? club.links : []
  if (!club.contact_email && !club.website && !club.facebook_url && !club.instagram_url && !links.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {club.contact_email && (
        <a href={`mailto:${club.contact_email}`}
          className="inline-flex items-center gap-1 text-sm font-bold px-3 py-1.5 rounded-lg text-white"
          style={{ background: SNZ_BLUE }}>
          ✉ Contact the club
        </a>
      )}
      <ExtLink href={club.website}>Website</ExtLink>
      <ExtLink href={club.facebook_url}>Facebook</ExtLink>
      <ExtLink href={club.instagram_url}>Instagram</ExtLink>
      {links.map(l => <ExtLink key={l.url} href={l.url}>{l.label}</ExtLink>)}
    </div>
  )
}
