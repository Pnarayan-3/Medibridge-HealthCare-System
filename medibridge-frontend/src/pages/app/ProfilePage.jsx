import { useQuery } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../components/ui/ToastProvider'
import { useNavigate, Link } from 'react-router-dom'
import { Shield, ShieldCheck, Star } from 'lucide-react'

export function ProfilePage() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()
  const { pushToast } = useToast()
  const isAdmin = role === 'ADMIN'

  const [reviewRating, setReviewRating] = useState(0)
  const [reviewHover, setReviewHover] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [hasExistingReview, setHasExistingReview] = useState(false)

  const patientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username) && !isAdmin,
  })

  const patient = patientQuery.data

  // Load existing review for this user
  useEffect(() => {
    if (!patient?.name) return
    healthcareService.getAllReviews()
      .then((data) => {
        if (!Array.isArray(data)) return
        const mine = data.find(r => r.patientName === patient.name)
        if (mine) {
          setReviewRating(mine.rating)
          setReviewComment(mine.comment || '')
          setHasExistingReview(true)
        }
      })
      .catch(() => {})
  }, [patient?.name])

  const handleReviewSubmit = async () => {
    if (reviewRating < 1) { pushToast('Please select a rating'); return }
    if (!reviewComment.trim()) { pushToast('Please write a comment'); return }
    setReviewLoading(true)
    try {
      await healthcareService.submitReview({ patientName: patient?.name || user?.username, rating: reviewRating, comment: reviewComment.trim() })
      pushToast('Thank you for your review!')
      setHasExistingReview(true)
    } catch (err) {
      pushToast(readErrorMessage(err))
    } finally {
      setReviewLoading(false)
    }
  }

  const [avatarUrl, setAvatarUrl] = useState(null)
  useEffect(() => {
    if (user?.username && !isAdmin) {
      healthcareService.getProfileImage(user.username)
        .then((url) => setAvatarUrl(url))
        .catch(() => setAvatarUrl(null))
    }
  }, [user?.username, isAdmin])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px', maxWidth: '760px' }}>
      <Card title="Account" subtitle="View and manage your profile, identity, and assigned roles.">
        <div className="grid grid-2" style={{ marginBottom: '12px' }}>
          <Input label="User ID" value={user?.id != null ? String(user.id) : '—'} readOnly />
          <Input label="Username" value={user?.username || ''} readOnly />
          <Input label="Email" value={user?.email || '—'} readOnly />
          <Input label="Role" value={user?.role || 'USER'} readOnly />
        </div>
      </Card>

      {isAdmin ? (
        <Card title="Admin Profile" subtitle="You are signed in as a system administrator.">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 0' }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={24} style={{ color: '#16a34a' }} />
            </div>
            <div>
              <h3 style={{ margin: 0 }}>{user?.username}</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>System Administrator</p>
            </div>
          </div>
          <div style={{ display: 'grid', gap: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <p>You can manage centers, tests, plans, appointments, prescriptions, results, notifications, and patient records.</p>
          </div>
        </Card>
      ) : (
        <Card title="Patient Profile" subtitle="View your medical profile and personal details linked to your account.">
          {patientQuery.isLoading ? <Skeleton height={100} /> : null}
          {patientQuery.isError ? (
            <div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
                No patient profile linked to this account yet.
              </p>
              <Button variant="secondary" onClick={() => navigate('/app/patients')}>
                Register as Patient
              </Button>
            </div>
          ) : null}
          {patient ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile"
                    style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-soft)' }}
                  />
                ) : null}
                <div>
                  <h3 style={{ margin: 0 }}>{patient.name}</h3>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Patient ID: {patient.patientId}</span>
                </div>
              </div>
              <div className="grid grid-2">
                <Input label="Patient ID" value={String(patient.patientId || '')} readOnly />
                <Input label="User ID" value={String(patient.userId || '')} readOnly />
                <Input label="Full Name" value={patient.name || ''} readOnly />
                <Input label="Email" value={patient.email || ''} readOnly />
                <Input label="Phone" value={patient.phoneNo || ''} readOnly />
                <Input label="Age" value={String(patient.age ?? '')} readOnly />
                <Input label="Gender" value={patient.gender || ''} readOnly />
                <Input label="Height" value={patient.heightCm != null ? `${patient.heightCm} cm` : ''} readOnly />
                <Input label="Weight" value={patient.weightKg != null ? `${patient.weightKg} kg` : ''} readOnly />
                <Input label="BMI" value={patient.bmi != null ? `${patient.bmi} — ${patient.bmi < 18.5 ? 'Underweight' : patient.bmi < 25 ? 'Normal' : patient.bmi < 30 ? 'Overweight' : 'Obese'}` : ''} readOnly />
              </div>
            </>
          ) : null}
        </Card>
      )}

      {!isAdmin && (
        <Card title="Data Access &amp; Privacy" subtitle="Your consent status and data privacy information.">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: user?.consentGiven ? '#f0fdf4' : '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={22} style={{ color: user?.consentGiven ? '#16a34a' : '#dc2626' }} />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 600 }}>
                {user?.consentGiven ? 'Consent Given' : 'Consent Not Recorded'}
              </p>
              {user?.consentDate && (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  Agreed on {new Date(user.consentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              )}
            </div>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            By using MediBridge you agreed to the collection and processing of your personal and health data as described in
            our <Link to="/privacy" style={{ color: 'var(--brand-600)', fontWeight: 600, textDecoration: 'underline' }}>Privacy Policy</Link>.
          </p>
        </Card>
      )}

      {!isAdmin && patient && (
        <Card title="Rate MediBridge" subtitle={hasExistingReview ? 'Update your review anytime.' : 'Share your experience to help others.'}>
          <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={28}
                onClick={() => setReviewRating(star)}
                onMouseEnter={() => setReviewHover(star)}
                onMouseLeave={() => setReviewHover(0)}
                style={{ cursor: 'pointer', transition: 'color 0.15s, fill 0.15s', color: (reviewHover || reviewRating) >= star ? '#f59e0b' : 'var(--text-muted)', fill: (reviewHover || reviewRating) >= star ? '#f59e0b' : 'none' }}
              />
            ))}
            {reviewRating > 0 && <span style={{ marginLeft: '8px', fontSize: '0.85rem', color: 'var(--text-muted)', alignSelf: 'center' }}>{reviewRating}/5</span>}
          </div>
          <textarea
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Write your review..."
            maxLength={1000}
            rows={3}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-soft)', background: 'var(--bg-input, var(--bg-secondary))', color: 'var(--text-primary)', fontSize: '0.9rem', resize: 'vertical', fontFamily: 'inherit' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{reviewComment.length}/1000</span>
            <Button onClick={handleReviewSubmit} disabled={reviewLoading}>
              {reviewLoading ? 'Submitting...' : hasExistingReview ? 'Update Review' : 'Submit Review'}
            </Button>
          </div>
        </Card>
      )}

      <Card title="Session" subtitle="Manage your active session.">
        <Button variant="secondary" onClick={handleLogout}>
          Sign out
        </Button>
      </Card>
    </section>
  )
}
