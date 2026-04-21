import { useState, useEffect } from 'react'
import { Outlet, Link } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import { Button } from '../ui/Button'
import logoImage from '../../assets/logo.png'

export function PublicLayout() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <div className="public-shell">
      <header className="public-nav">
        <Link to="/" className="brand public-brand">
          <img src={logoImage} alt="MediBridge" className="brand-logo" />
          <div>
            <h2>MediBridge</h2>
            <p>Healthcare Operations Cloud</p>
          </div>
        </Link>
        <div className="public-nav-actions">
          <Button variant="ghost" aria-label="Toggle theme" onClick={() => setDark((d) => !d)}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </Button>
          <Link to="/login"><Button variant="ghost">Sign in</Button></Link>
          <Link to="/register"><Button>Start free</Button></Link>
        </div>
      </header>
      <main className="public-main">
        <Outlet />
      </main>
      <footer className="public-footer">
        <div className="public-footer-inner">
          <p>&copy; 2026 MediBridge. All rights reserved.</p>
          <nav className="footer-links">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/security">Security</Link>
            <Link to="/contact">Contact</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
