import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Mail, Phone, MapPin } from 'lucide-react'

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <div className="slide-up" style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-8) var(--space-4)' }}>
      <div style={{ display: 'grid', gap: '16px' }}>
        <Card title="Contact Us" subtitle="We'd love to hear from you.">
          {submitted ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
              <h3 style={{ color: 'var(--success)', marginBottom: '8px' }}>Thank you!</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Your message has been received. We'll get back to you within 24 hours.</p>
              <Button variant="secondary" onClick={() => setSubmitted(false)} style={{ marginTop: '16px' }}>Send another message</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
              <div className="grid grid-2">
                <Input id="contact-name" label="Full Name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
                <Input id="contact-email" type="email" label="Email Address" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
              <Input id="contact-subject" label="Subject" required value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} />
              <div className="ui-field">
                <label className="ui-label" htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  className="ui-input"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <Button type="submit">Send Message</Button>
            </form>
          )}
        </Card>

        <Card title="Other Ways to Reach Us">
          <div style={{ display: 'grid', gap: '16px', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <Mail size={20} style={{ color: 'var(--brand)', flexShrink: 0 }} />
              <div>
                <strong>Email</strong>
                <p>support@medibridge.health</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <Phone size={20} style={{ color: 'var(--brand)', flexShrink: 0 }} />
              <div>
                <strong>Phone</strong>
                <p>+91 1800-123-4567 (Toll Free)</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <MapPin size={20} style={{ color: 'var(--brand)', flexShrink: 0 }} />
              <div>
                <strong>Address</strong>
                <p>MediBridge Healthcare Pvt. Ltd., Bengaluru, Karnataka, India</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
