import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, CalendarCheck2, FileText, Building2, FlaskConical, Shield, Bell, CreditCard, UserCircle2, Settings, ShoppingBag, ScrollText, FileBarChart } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import logoImage from '../../assets/logo.png'

const navItems = [
  { to: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/app/patients', icon: Users, label: 'Patients' },
  { to: '/app/appointments', icon: CalendarCheck2, label: 'Appointments' },
  { to: '/app/prescriptions', icon: FileText, label: 'Prescriptions' },
  { to: '/app/diagnostics', icon: Building2, label: 'Diagnostics' },
  { to: '/app/test-results', icon: FlaskConical, label: 'Test Results' },
  { to: '/app/health-plans', icon: Shield, label: 'Health Plans & Services' },
  { to: '/app/purchased-plans', icon: CreditCard, label: 'Purchased Plans' },
  { to: '/app/health-store', icon: ShoppingBag, label: 'Health Store' },
  { to: '/app/notifications', icon: Bell, label: 'Notifications' },
  { to: '/app/users', icon: Settings, label: 'Manage Users', roles: ['ADMIN'] },
  { to: '/app/audit-logs', icon: ScrollText, label: 'Audit Logs', roles: ['ADMIN'] },
  { to: '/app/reports', icon: FileBarChart, label: 'Reports', roles: ['ADMIN'] },
  { to: '/app/profile', icon: UserCircle2, label: 'Profile' },
]

export function Sidebar() {
  const { role } = useAuth()
  const navigate = useNavigate()
  const visibleNavItems = navItems.filter((item) => !item.roles || item.roles.includes(role))

  return (
    <aside className="sidebar">
      <div className="brand" onClick={() => navigate('/app/dashboard')} style={{ cursor: 'pointer' }}>
        <img src={logoImage} alt="MediBridge" className="brand-logo" />
        <div>
          <h2>MediBridge</h2>
          <p>Healthcare Operations Cloud</p>
        </div>
      </div>

      <nav className="nav-list">
        {visibleNavItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}
