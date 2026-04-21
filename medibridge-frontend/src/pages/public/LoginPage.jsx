import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../components/ui/ToastProvider'

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { pushToast } = useToast()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form)
      pushToast('Signed in successfully.')
      navigate('/app/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || 'Sign in failed. Please verify your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page-wrap">
      <div style={{ width: '100%', maxWidth: '460px' }}>
        <Card title="Sign in" subtitle="Access your MediBridge workspace">
          {error ? (
            <div className="inline-form-error">{error}</div>
          ) : null}
          <form onSubmit={onSubmit} style={{ display: 'grid', gap: '14px' }}>
            <Input id="username" label="Username" required value={form.username} onChange={(e) => { setForm((p) => ({ ...p, username: e.target.value })); setError('') }} />
            <Input id="password" type="password" label="Password" required value={form.password} onChange={(e) => { setForm((p) => ({ ...p, password: e.target.value })); setError('') }} />
            <Button type="submit" disabled={loading} style={{ marginTop: '4px' }}>{loading ? 'Signing in...' : 'Sign in'}</Button>
          </form>
          <p style={{ marginTop: '14px', fontSize: '0.88rem' }}>No account? <Link to="/register" style={{ color: 'var(--brand-600)', fontWeight: 600 }}>Create one</Link></p>
          <p style={{ marginTop: '6px', fontSize: '0.88rem' }}><Link to="/forgot-password" style={{ color: 'var(--brand-600)', fontWeight: 600 }}>Forgot password?</Link></p>
        </Card>
      </div>
    </div>
  )
}
