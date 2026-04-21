import { Card } from '../../components/ui/Card'

export function TermsPage() {
  return (
    <div className="slide-up" style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-8) var(--space-4)' }}>
      <Card title="Terms of Service" subtitle="Last updated: April 2026">
        <div style={{ display: 'grid', gap: '16px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <section>
            <h4>1. Acceptance of Terms</h4>
            <p>By accessing or using MediBridge, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you must not use the platform.</p>
          </section>
          <section>
            <h4>2. Description of Service</h4>
            <p>MediBridge is a healthcare management platform that facilitates patient management, appointment scheduling, diagnostic test tracking, prescription management, health plan subscriptions, and notification services.</p>
          </section>
          <section>
            <h4>3. User Accounts</h4>
            <p>You are responsible for maintaining the confidentiality of your account credentials.
              <p>You agree to:</p>
              <ul>
                <li>Keep your login information secure</li>
                <li>Notify us immediately of any unauthorized access</li>
                <li>Ensure that all information provided is accurate and up to date</li>
              </ul>
              Each account is intended for individual use and must not be shared.
            </p>
          </section>
          <section>
            <h4>4. User Responsibilities</h4>
            <p>By using MediBridge, you agree to:
              <ul>
                <li>Provide accurate and complete information</li>
                <li>Use the platform only for lawful purposes</li>
                <li>Not attempt to gain unauthorized access to systems or data</li>
                <li>Not misuse or disrupt the platform’s functionality</li>
              </ul>
            </p>
          </section>
          <section>
            <h4>5. Health Plan Purchases</h4>
            <p>All health plan purchases are subject to the terms specified in each plan. Cancellations are processed as per the plan's cancellation policy. Payments are processed in Indian Rupees (INR).</p>
          </section>
          <section>
            <h4>6. Service Availability</h4>
            <p>We strive to ensure that MediBridge is available at all times; however, we do not guarantee uninterrupted access. The platform may be temporarily unavailable due to maintenance, updates, or technical issues.</p>
          </section>
          <section>
            <h4>7. Limitation of Liability</h4>
            <p>MediBridge is a technology platform and does not provide medical advice, diagnosis, or treatment.
              <p>Users are solely responsible for medical decisions, and should always consult qualified healthcare professionals.</p>
              MediBridge shall not be liable for:
              <ul>
                <li>Any medical outcomes</li>
                <li>Delays in services</li>
                <li>Data inaccuracies provided by users or third parties</li>
              </ul>
            </p>
          </section>
          <section>
            <h4>8. Termination</h4>
            <p>We reserve the right to suspend or terminate access to the platform at any time if users violate these terms or misuse the system.
              <p>Users may also request account deletion at any time.</p>
            </p>
          </section>
          <section>
            <h4>9. Modifications to Terms</h4>
            <p>We reserve the right to update or modify these Terms of Service at any time. Continued use of the platform after changes constitutes acceptance of the revised terms.</p>
          </section>
          <section>
            <h4>10. Governing Law</h4>
            <p>These Terms shall be governed by and interpreted in accordance with the laws of India.</p>
          </section>
          <section>
            <h4>11. Contact</h4>
            <p>For any questions regarding these Terms, please contact:<strong> support@medibridge.health</strong></p>
          </section>
        </div>
      </Card>
    </div>
  )
}
