import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'
import { authService } from '../../services/authService'
import { useToast } from '../../components/ui/ToastProvider'
import { readErrorMessage } from '../../services/queryUtils'

export function RegisterPage() {
  const navigate = useNavigate()
  const { pushToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'USER',
    consent: false,
  })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const normalizedUsername = form.username.trim()
    const normalizedRole = form.role.toUpperCase()

    if (normalizedUsername.length < 3) {
      setError('Username must be at least 3 characters.')
      return
    }

    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (normalizedRole === 'USER' && !form.consent) {
      setError('You must agree to the Privacy Policy and consent to data processing.')
      return
    }

    setLoading(true)
    try {
      await authService.register({
        username: normalizedUsername,
        email: form.email.trim(),
        password: form.password,
        role: normalizedRole,
        consentGiven: normalizedRole === 'USER' ? true : false,
      })
      pushToast('Account created. You can now sign in.')
      navigate('/login')
    } catch (err) {
      setError(readErrorMessage(err, 'Registration failed. Please review your details.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page-wrap">
      <div style={{ width: '100%', maxWidth: '460px' }}>
        <Card title="Create your account" subtitle="Set up your MediBridge workspace">
          {error ? (
            <div className="inline-form-error">{error}</div>
          ) : null}
          <form onSubmit={onSubmit} style={{ display: 'grid', gap: '14px' }}>
            <Input id="username" label="Username" required value={form.username} onChange={(e) => { setForm((p) => ({ ...p, username: e.target.value })); setError('') }} />
            <Input id="email" type="email" label="Email" required value={form.email} onChange={(e) => { setForm((p) => ({ ...p, email: e.target.value })); setError('') }} />
            <Input id="password" type="password" label="Password" required value={form.password} onChange={(e) => { setForm((p) => ({ ...p, password: e.target.value })); setError('') }} />
            <Input id="confirmPassword" type="password" label="Confirm Password" required value={form.confirmPassword} onChange={(e) => { setForm((p) => ({ ...p, confirmPassword: e.target.value })); setError('') }} />
            <Select id="role" label="Role" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} options={[{ value: 'USER', label: 'User' }, { value: 'ADMIN', label: 'Admin' }]} />
            {form.role === 'USER' && (
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer', lineHeight: 1.5 }}>
                <input type="checkbox" checked={form.consent} onChange={(e) => { setForm((p) => ({ ...p, consent: e.target.checked })); setError('') }} style={{ marginTop: '3px', accentColor: 'var(--brand-600)' }} />
                <span>I agree to the <Link to="/privacy" target="_blank" style={{ color: 'var(--brand-600)', fontWeight: 600, textDecoration: 'underline' }}>Privacy Policy</Link> and consent to the collection and processing of my personal and health data as described therein.</span>
              </label>
            )}
            <Button type="submit" disabled={loading} style={{ marginTop: '4px' }}>{loading ? 'Creating...' : 'Create account'}</Button>
          </form>
          <p style={{ marginTop: '14px', fontSize: '0.88rem' }}>Already have an account? <Link to="/login" style={{ color: 'var(--brand-600)', fontWeight: 600 }}>Sign in</Link></p>
        </Card>
      </div>
    </div>
  )
}
