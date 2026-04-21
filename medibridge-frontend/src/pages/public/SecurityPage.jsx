import { Card } from '../../components/ui/Card'
import { CheckCircle2, Shield, Lock, Eye } from 'lucide-react'

export function SecurityPage() {
  const measures = [
    { icon: Lock, title: 'End-to-End Encryption', desc: 'All data in transit is encrypted using TLS 1.3 to ensure secure communication between clients and servers.\nSensitive data at rest is protected using AES-256 encryption.' },
    { icon: Shield, title: 'Role-Based Access Control', desc: 'We enforce strict role-based access control to ensure that users can only access data and perform actions permitted by their assigned role (e.g., USER, ADMIN). This minimizes unauthorized access to sensitive information.' },
    { icon: Eye, title: 'Authentication & Credential Security', desc: 'MediBridge uses stateless JWT-based authentication for secure session handling.\nUser passwords are securely hashed using BCrypt, ensuring that raw credentials are never stored.' },
    { icon: CheckCircle2, title: 'Secure Data Handling', desc: 'Our platform is designed following best practices for handling healthcare data, ensuring confidentiality, integrity, and controlled access to sensitive patient information.' },
  ]

  return (
    <div className="slide-up" style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-8) var(--space-4)' }}>
      <Card title="Security" subtitle="How we protect your data.">
        <div style={{ display: 'grid', gap: '20px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <p>At MediBridge, security is a core priority. We implement industry-standard practices and modern security controls to protect sensitive healthcare data and ensure the integrity of our platform.</p>
          {measures.map((item) => (
            <div key={item.title} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <item.icon size={22} style={{ color: 'var(--brand)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ marginBottom: '4px' }}>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
          <section>
            <h4>Vulnerability Reporting</h4>
            <p>We encourage responsible disclosure of security vulnerabilities. <p>If you identify a potential issue, please report it to:</p> <strong>security@medibridge.health</strong>.</p>
          </section>
        </div>
      </Card>
    </div>
  )
}
