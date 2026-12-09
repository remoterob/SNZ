// Page chrome for "Clubs throughout NZ" and the Grassroots pages under it.
import { useNavigate } from 'react-router-dom'

export const SNZ_BLUE = '#2B6CB0'
export const SNZ_DARK = '#1e3a5f'
export const COMING_SOON = '#D97706'

export default function ClubsShell({ children, wide = false }) {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-gray-50">
      <div style={{ background: SNZ_DARK }} className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2 print:hidden">
        <button onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          ← SNZ Hub
        </button>
        <button onClick={() => navigate('/clubs')}
          className="text-white/80 hover:text-white text-xs font-semibold">
          Clubs throughout NZ
        </button>
        <button onClick={() => navigate('/admin/grassroots')}
          className="text-xs font-bold text-white bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          ⚙ Admin
        </button>
      </div>
      <div className={`${wide ? 'max-w-6xl' : 'max-w-3xl'} mx-auto px-4 py-6 space-y-5`}>{children}</div>
    </div>
  )
}
