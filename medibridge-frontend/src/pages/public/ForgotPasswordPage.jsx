import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { authService } from '../../services/authService'
import { useToast } from '../../components/ui/ToastProvider'
import { readErrorMessage } from '../../services/queryUtils'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { pushToast } = useToast()

  const [step, setStep] = useState(1) // 1 = request OTP, 2 = verify + reset
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const requestOtp = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      await authService.forgotPassword(email.trim())
      pushToast('OTP sent to your registered email.')
      setStep(2)
    } catch (err) {
      setError(readErrorMessage(err, 'Failed to send OTP. Please check your input.'))
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (e) => {
    e.preventDefault()
    setError('')

    if (!otp.trim() || otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP.')
      return
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await authService.resetPassword({
        usernameOrEmail: email.trim(),
        otp: otp.trim(),
        newPassword,
      })
      pushToast('Password reset successfully! Please sign in.')
      navigate('/login')
    } catch (err) {
      setError(readErrorMessage(err, 'Failed to reset password.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page-wrap">
      <div style={{ width: '100%', maxWidth: '460px' }}>
        {step === 1 ? (
          <Card title="Forgot Password" subtitle="Enter your registered email to receive a reset OTP">
            {error ? <div className="inline-form-error">{error}</div> : null}
            <form onSubmit={requestOtp} style={{ display: 'grid', gap: '14px' }}>
              <Input
                id="email"
                type="email"
                label="Email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError('') }}
                placeholder="you@example.com"
              />
              <Button type="submit" disabled={loading} style={{ marginTop: '4px' }}>
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </Button>
            </form>
            <p style={{ marginTop: '14px', fontSize: '0.88rem' }}>
              Remember your password? <Link to="/login" style={{ color: 'var(--brand-600)', fontWeight: 600 }}>Sign in</Link>
            </p>
          </Card>
        ) : (
          <Card title="Reset Password" subtitle={`An OTP has been sent to your email. It expires in 10 minutes.`}>
            {error ? <div className="inline-form-error">{error}</div> : null}
            <form onSubmit={resetPassword} style={{ display: 'grid', gap: '14px' }}>
              <Input
                id="otp"
                label="OTP Code"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError('') }}
                placeholder="6-digit code"
              />
              <Input
                id="newPassword"
                type="password"
                label="New Password"
                required
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setError('') }}
              />
              <Input
                id="confirmPassword"
                type="password"
                label="Confirm New Password"
                required
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setError('') }}
              />
              <Button type="submit" disabled={loading} style={{ marginTop: '4px' }}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </Button>
            </form>
            <div style={{ marginTop: '14px', fontSize: '0.88rem', display: 'flex', justifyContent: 'space-between' }}>
              <button
                type="button"
                onClick={() => { setStep(1); setOtp(''); setNewPassword(''); setConfirmPassword(''); setError('') }}
                style={{ color: 'var(--brand-600)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: 'inherit' }}
              >
                Resend OTP
              </button>
              <Link to="/login" style={{ color: 'var(--brand-600)', fontWeight: 600 }}>Back to Sign in</Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
