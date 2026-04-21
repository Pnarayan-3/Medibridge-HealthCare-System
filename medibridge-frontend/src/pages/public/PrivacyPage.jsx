import { Card } from '../../components/ui/Card'

export function PrivacyPage() {
  return (
    <div className="slide-up" style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-8) var(--space-4)' }}>
      <Card title="Privacy Policy" subtitle="Last updated: April 2026">
        <div style={{ display: 'grid', gap: '16px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <section>
            <h4>1. Information We Collect</h4>
            <p>MediBridge collects personal and health-related information that you voluntarily provide when registering, booking appointments, or using our services. This may include your name, email address, phone number, age, gender, and diagnostic or medical data.</p>
          </section>
          <section>
            <h4>2. How We Use Your Information</h4>
            <p>We use your information to:
              <ul>
                <li>Provide and manage healthcare services</li>
                <li>Process appointments and diagnostic requests</li>
                <li>Generate prescriptions and test reports</li>
                <li>Send notifications and service updates</li>
                <li>Improve platform performance and user experience</li>
              </ul>
              Your data is used strictly for healthcare-related operations and platform functionality.
            </p>
          </section>
          <section>
            <h4>3. Data Security</h4>
            <p>We implement industry-standard security measures to protect your data, including:
              <ul>
                <li>End-to-end encryption (TLS 1.3)</li>
                <li>Secure password hashing (BCrypt)</li>
                <li>Role-based access control (RBAC)</li>
              </ul>
              While we strive to protect your data, no system is completely secure, and users share information at their own risk.
            </p>
          </section>
          <section>
            <h4>4. Data Sharing</h4>
            <p>We do not sell or rent your personal data.
              Your information may be shared only with:
              <ul>
                <li>Authorized diagnostic centers</li>
                <li>Healthcare providers within the MediBridge platform</li>
              </ul>
              Such sharing is strictly limited to delivering healthcare services.
            </p>
          </section>
          <section>
            <h4>5. Data Retention</h4>
            <p>We retain your data only for as long as necessary to provide our services and comply with applicable obligations. You may request deletion of your data at any time.</p>
          </section>
          <section>
            <h4>6. Your Rights</h4>
            <p>You have the right to:
              <ul>
                <li>Access your personal data</li>
                <li>Correct inaccurate information</li>
                <li>Request deletion of your data</li>
              </ul>
              Requests can be made through our support team.
            </p>
          </section>
          <section>
            <h4>7. Cookies & Usage Data</h4>
            <p>MediBridge may use minimal cookies or local storage to enhance user experience, maintain sessions, and improve performance.</p>
          </section>
          <section>
            <h4>8. Changes to This Policy</h4>
            <p>We may update this Privacy Policy periodically. Continued use of the platform constitutes acceptance of any changes.</p>
          </section>
          <section>
            <h4>9. Contact</h4>
            <p>For privacy-related inquiries, contact us at:<strong>privacy@medibridge.health</strong>.</p>
          </section>
        </div>
      </Card>
    </div>
  )
}
