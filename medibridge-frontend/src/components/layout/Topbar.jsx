import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, LogOut, Moon, Sun } from 'lucide-react'
import { Button } from '../ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../ui/ToastProvider'
import { healthcareService } from '../../services/healthcareService'

export function Topbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pushToast } = useToast()
  const [photoPopup, setPhotoPopup] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  const photoRef = useRef(null)
  const [avatarUrl, setAvatarUrl] = useState(null)

  useEffect(() => {
    if (user?.role !== 'ADMIN' && user?.username) {
      healthcareService.getProfileImage(user.username)
        .then((url) => setAvatarUrl(url))
        .catch(() => setAvatarUrl(null))
    }
  }, [user?.username, user?.role])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (photoRef.current && !photoRef.current.contains(e.target)) setPhotoPopup(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="topbar">
      <div />
      <div className="topbar-right">
        <Button variant="ghost" aria-label="Toggle theme" onClick={() => setDark((d) => !d)}>
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </Button>
        <Button variant="ghost" aria-label="Notifications" onClick={() => navigate('/app/notifications')}>
          <Bell size={16} />
        </Button>
        <span className="ui-badge info" style={{ cursor: 'pointer' }} onClick={() => pushToast(`Logged in as ${user?.role === 'ADMIN' ? 'Admin' : 'User'}`)}>{user?.role || 'USER'}</span>

        {/* Photo popup on avatar click */}
        {avatarUrl ? (
          <div ref={photoRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setPhotoPopup((p) => !p)}
              style={{ cursor: 'pointer', padding: 0, border: 'none', background: 'none', width: '34px', height: '34px', borderRadius: '50%', overflow: 'hidden' }}
              aria-label="View photo"
            >
              <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            </button>
            {photoPopup ? (
              <div style={{
                position: 'absolute', right: 0, top: 'calc(100% + 8px)', zIndex: 200,
                background: 'var(--user-menu-bg, #fff)', border: '1px solid var(--border-soft)',
                borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', padding: '12px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', width: '180px',
              }}>
                <img src={avatarUrl} alt="Profile" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--brand-600)', marginBottom: '8px' }} />
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>{user?.username}</p>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{user?.role}</p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Sign out button */}
        <Button variant="ghost" aria-label="Sign out" onClick={logout} title="Sign out">
          <LogOut size={16} />
        </Button>
      </div>
    </header>
  )
}
