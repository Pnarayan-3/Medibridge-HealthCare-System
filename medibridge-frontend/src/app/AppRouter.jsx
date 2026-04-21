import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { PublicLayout } from '../components/layout/PublicLayout'
import { ProtectedRoute } from '../routes/ProtectedRoute'
import { LandingPage } from '../pages/public/LandingPage'
import { LoginPage } from '../pages/public/LoginPage'
import { RegisterPage } from '../pages/public/RegisterPage'
import { ForgotPasswordPage } from '../pages/public/ForgotPasswordPage'
import { PrivacyPage } from '../pages/public/PrivacyPage'
import { TermsPage } from '../pages/public/TermsPage'
import { SecurityPage } from '../pages/public/SecurityPage'
import { ContactPage } from '../pages/public/ContactPage'
import { NotFoundPage } from '../pages/public/NotFoundPage'
import { DashboardPage } from '../pages/app/DashboardPage'
import { PatientsPage } from '../pages/app/PatientsPage'
import { AppointmentsPage } from '../pages/app/AppointmentsPage'
import { PrescriptionsPage } from '../pages/app/PrescriptionsPage'
import { DiagnosticsPage } from '../pages/app/DiagnosticsPage'
import { TestResultsPage } from '../pages/app/TestResultsPage'
import { HealthPlansPage } from '../pages/app/HealthPlansPage'
import { PurchasedPlansPage } from '../pages/app/PurchasedPlansPage'
import { NotificationsPage } from '../pages/app/NotificationsPage'
import { ProfilePage } from '../pages/app/ProfilePage'
import { UsersPage } from '../pages/app/UsersPage'
import { ProductsPage } from '../pages/app/ProductsPage'
import { AuditLogsPage } from '../pages/app/AuditLogsPage'
import { ReportsPage } from '../pages/app/ReportsPage'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/security" element={<SecurityPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      <Route path="/app" element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="patients" element={<PatientsPage />} />
          <Route path="appointments" element={<AppointmentsPage />} />
          <Route path="prescriptions" element={<PrescriptionsPage />} />
          <Route path="diagnostics" element={<DiagnosticsPage />} />
          <Route path="test-results" element={<TestResultsPage />} />
          <Route path="health-plans" element={<HealthPlansPage />} />
          <Route path="purchased-plans" element={<PurchasedPlansPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="health-store" element={<ProductsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
