import React, { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { Table } from '../../components/ui/Table'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../components/ui/ToastProvider'
import { UserCircle2, AlertCircle, Building2, FlaskConical, Shield, CalendarCheck2, Users, Bell, CreditCard, FileText, ShoppingBag, Package, ScrollText, FileBarChart, Settings } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import dgcenterImg from '../../assets/dgcenter.png'
import testavImg from '../../assets/testav.png'
import htplanImg from '../../assets/htplan.png'
import bkappoImg from '../../assets/bkappo.png'
import upappoImg from '../../assets/upappo.png'
import mysubImg from '../../assets/mysub.png'


const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9']

const monthLabel = (m) => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m] || ''

const chartTooltipStyle = { background: 'var(--bg-surface)', border: '1px solid var(--border-soft)', borderRadius: 10, fontSize: '0.85rem', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }
const chartAxisTick = { fontSize: 11, fill: 'var(--text-muted)' }

function buildMonthlyData(items, dateField) {
  const counts = {}
  ;(items || []).forEach((item) => {
    const d = item[dateField]
    if (!d) return
    const dt = new Date(d)
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
    counts[key] = (counts[key] || 0) + 1
  })
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([key, count]) => {
      const [y, m, d] = key.split('-')
      return { name: `${d} ${monthLabel(Number(m) - 1)} ${y.slice(2)}`, count }
    })
}

function buildRevenueData(plans) {
  const revenue = {}
  ;(plans || []).forEach((p) => {
    if (p.paymentStatus !== 'SUCCESS' || !p.paidAt) return
    const dt = new Date(p.paidAt)
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
    revenue[key] = (revenue[key] || 0) + (p.paymentAmount || 0)
  })
  return Object.entries(revenue)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([key, amount]) => {
      const [y, m, d] = key.split('-')
      return { name: `${d} ${monthLabel(Number(m) - 1)} ${y.slice(2)}`, amount: Math.round(amount) }
    })
}

function buildPlanDistribution(plans) {
  const dist = {}
  ;(plans || []).forEach((p) => {
    if (p.status !== 'ACTIVE') return
    const name = p.healthPlanName || `Plan #${p.healthPlanId}`
    dist[name] = (dist[name] || 0) + 1
  })
  return Object.entries(dist).map(([name, value]) => ({ name, value }))
}

const STATUS_BADGE = {
  PENDING: { bg: '#fffbeb', color: '#d97706', border: '#fbbf24' },
  APPROVED: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
  REJECTED: { bg: '#fef2f2', color: '#dc2626', border: '#f87171' },
}

/* ══════════════════════════════════════════════════
   ADMIN DASHBOARD
   ══════════════════════════════════════════════════ */
function AdminDashboard() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const { user } = useAuth()

  const centersQuery = useQuery({ queryKey: ['centers'], queryFn: healthcareService.getAllCenters })
  const testsQuery = useQuery({ queryKey: ['tests'], queryFn: healthcareService.getAllTests })
  const plansQuery = useQuery({ queryKey: ['health-plans'], queryFn: healthcareService.getAllHealthPlans })
  const adminApptsQuery = useQuery({ queryKey: ['admin-appointments'], queryFn: healthcareService.getAdminAppointments })
  const purchasedPlansQuery = useQuery({ queryKey: ['purchased-plans-all'], queryFn: healthcareService.getAllPurchasedPlans })
  const productOrdersQuery = useQuery({ queryKey: ['product-orders'], queryFn: healthcareService.getAllProductOrders })

  const approveMutation = useMutation({
    mutationFn: (id) => healthcareService.adminApproveAppointment(id),
    onSuccess: () => { pushToast('Appointment approved.'); queryClient.invalidateQueries({ queryKey: ['admin-appointments'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to approve.')),
  })
  const rejectMutation = useMutation({
    mutationFn: (id) => healthcareService.adminRejectAppointment(id),
    onSuccess: () => { pushToast('Appointment rejected.'); queryClient.invalidateQueries({ queryKey: ['admin-appointments'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to reject.')),
  })

  const isLoading = centersQuery.isLoading || testsQuery.isLoading || plansQuery.isLoading || adminApptsQuery.isLoading
  const isError = centersQuery.isError || testsQuery.isError || plansQuery.isError || adminApptsQuery.isError
  const error = centersQuery.error || testsQuery.error || plansQuery.error || adminApptsQuery.error

  const allAppts = Array.isArray(adminApptsQuery.data) ? adminApptsQuery.data : []
  const pendingAppts = allAppts.filter((a) => a.approvalStatus === 'PENDING')
  const approvedCount = allAppts.filter((a) => a.approvalStatus === 'APPROVED').length
  const rejectedCount = allAppts.filter((a) => a.approvalStatus === 'REJECTED').length

  const statCards = [
    { icon: Building2, label: 'Diagnostic Centers', value: centersQuery.data?.length || 0, color: 'var(--brand-600)', bg: 'var(--brand-50)', to: '/app/diagnostics' },
    { icon: FlaskConical, label: 'Diagnostic Tests', value: testsQuery.data?.length || 0, color: '#7c3aed', bg: '#f5f3ff', to: '/app/diagnostics' },
    { icon: Shield, label: 'Health Plans', value: plansQuery.data?.length || 0, color: '#0891b2', bg: '#ecfeff', to: '/app/health-plans' },
    { icon: CalendarCheck2, label: 'Total Appointments', value: allAppts.length, color: '#0d9488', bg: '#f0fdfa', to: '/app/appointments' },
    { icon: CalendarCheck2, label: 'Pending Approval', value: pendingAppts.length, color: '#d97706', bg: '#fffbeb', to: '/app/appointments' },
    { icon: CalendarCheck2, label: 'Approved', value: approvedCount, color: '#16a34a', bg: '#f0fdf4', to: '/app/appointments' },
  ]

  const adminActions = [
    { icon: Users, label: 'Manage Patients', subtitle: 'View all registered patients', to: '/app/patients' },
    { icon: CalendarCheck2, label: 'Appointments', subtitle: 'Approve, reject & manage', to: '/app/appointments' },
    { icon: Building2, label: 'Diagnostic Centers', subtitle: 'Add, edit & remove centers', to: '/app/diagnostics' },
    { icon: FlaskConical, label: 'Test Results', subtitle: 'Add & manage test results', to: '/app/test-results' },
    { icon: FileText, label: 'Prescriptions', subtitle: 'Create & manage prescriptions', to: '/app/prescriptions' },
    { icon: Shield, label: 'Health Plans', subtitle: 'Create & manage plans', to: '/app/health-plans' },
    { icon: CreditCard, label: 'Purchased Plans', subtitle: 'View all user subscriptions', to: '/app/purchased-plans' },
    { icon: Bell, label: 'Notifications', subtitle: 'Send reminders & alerts', to: '/app/notifications' },
    { icon: ShoppingBag, label: 'Health Store', subtitle: 'Manage products & inventory', to: '/app/health-store' },
    { icon: Settings, label: 'Manage Users', subtitle: 'View & manage user accounts', to: '/app/users' },
    { icon: ScrollText, label: 'Audit Logs', subtitle: 'Track system activity', to: '/app/audit-logs' },
    { icon: FileBarChart, label: 'Reports', subtitle: 'Download monthly PDF reports', to: '/app/reports' },
  ]

  // Build center map for pending appointments table
  const centerMap = new Map((centersQuery.data || []).map((c) => [c.id, c.name]))

  // Chart data
  const allPlans = purchasedPlansQuery.data || []
  const appointmentTrend = useMemo(() => buildMonthlyData(allAppts, 'appointmentDate'), [allAppts])
  const revenueData = useMemo(() => buildRevenueData(allPlans), [allPlans])
  const planDist = useMemo(() => buildPlanDistribution(allPlans), [allPlans])
  const subscriptionTrend = useMemo(() => buildMonthlyData(allPlans, 'purchaseDate'), [allPlans])

  // Appointment revenue stats
  const apptRevenueStats = useMemo(() => {
    const paidAppts = allAppts.filter((a) => a.paymentStatus === 'SUCCESS')
    const totalRevenue = paidAppts.reduce((sum, a) => sum + (a.paymentAmount || 0), 0)
    const unpaidApproved = allAppts.filter((a) => a.approvalStatus === 'APPROVED' && a.paymentStatus !== 'SUCCESS').length
    // Monthly appointment revenue data for chart
    const monthly = {}
    paidAppts.forEach((a) => {
      if (!a.paidAt) return
      const dt = new Date(a.paidAt)
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
      monthly[key] = (monthly[key] || 0) + (a.paymentAmount || 0)
    })
    const chartData = Object.entries(monthly)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-30)
      .map(([key, amount]) => {
        const [y, m, d] = key.split('-')
        return { name: `${d} ${monthLabel(Number(m) - 1)} ${y.slice(2)}`, amount: Math.round(amount) }
      })
    return { totalRevenue, paidCount: paidAppts.length, unpaidApproved, chartData }
  }, [allAppts])

  // Product revenue stats
  const allProductOrders = Array.isArray(productOrdersQuery.data) ? productOrdersQuery.data : []
  const productRevenueStats = useMemo(() => {
    const totalRevenue = allProductOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
    const deliveredCount = allProductOrders.filter((o) => o.orderStatus === 'DELIVERED').length
    const monthly = {}
    allProductOrders.forEach((o) => {
      if (!o.orderedAt) return
      const dt = new Date(o.orderedAt)
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
      monthly[key] = (monthly[key] || 0) + (o.totalAmount || 0)
    })
    const chartData = Object.entries(monthly)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-30)
      .map(([key, amount]) => {
        const [y, m, d] = key.split('-')
        return { name: `${d} ${monthLabel(Number(m) - 1)} ${y.slice(2)}`, amount: Math.round(amount) }
      })
    return { totalRevenue, totalOrders: allProductOrders.length, deliveredCount, chartData }
  }, [allProductOrders])

  const pendingRows = pendingAppts.slice(0, 10).map((item) => {
    const id = item.id
    return {
      id,
      date: item.appointmentDate,
      patient: item.patientName ? `${item.patientName} (#${item.patientId ?? '-'})` : `Patient #${item.patientId ?? '-'}`,
      center: centerMap.get(item.centerId) ?? `Center #${item.centerId}`,
      actions: (
        <div style={{ display: 'flex', gap: '6px' }}>
          <Button onClick={() => approveMutation.mutate(id)} disabled={approveMutation.isPending}>Approve</Button>
          <Button variant="ghost" onClick={() => rejectMutation.mutate(id)} disabled={rejectMutation.isPending}>Reject</Button>
        </div>
      ),
    }
  })

  return (
    <section className="slide-up" style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="section-heading">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome back, <strong>{user?.username}</strong> — monitor activity and manage your platform in one place</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-3">
          <Skeleton height={100} /><Skeleton height={100} /><Skeleton height={100} />
        </div>
      ) : null}

      {isError ? (
        <Card><p style={{ color: 'var(--danger)' }}>{readErrorMessage(error, 'Could not load dashboard data.')}</p></Card>
      ) : null}

      {!isLoading && !isError ? (
        <>
          {/* ── Stat Cards ── */}
          <div className="grid grid-3">
            {statCards.map((s) => {
              const Icon = s.icon
              return (
                <Card key={s.label} style={{ cursor: 'pointer' }} onClick={() => navigate(s.to)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: 42, height: 42, borderRadius: '10px', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={20} style={{ color: s.color }} />
                    </div>
                    <div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, margin: 0 }}>{s.label}</p>
                      <h2 style={{ margin: 0, color: s.color }}>{s.value}</h2>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {/* ── Charts ── */}
          <div className="grid grid-2" style={{ gap: 'var(--space-6)' }}>
            {/* Appointment Trends */}
            <Card title="Appointment Trends" subtitle="Track your appointment activity">
              {appointmentTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={appointmentTrend} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradAppt" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-soft)" vertical={false} />
                    <XAxis dataKey="name" tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                    <Area type="monotone" dataKey="count" stroke="#6366f1" fill="url(#gradAppt)" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }} name="Appointments" animationDuration={800} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: '40px 0', textAlign: 'center' }}>No appointment data available yet.</p>}
            </Card>

            {/* Revenue Over Time */}
            <Card title="Revenue Over Time" subtitle="Track your payment performance of health plans">
              {revenueData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={revenueData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-soft)" vertical={false} />
                    <XAxis dataKey="name" tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <YAxis tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: 'rgba(16,185,129,0.06)' }} formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
                    <Bar dataKey="amount" fill="url(#gradRevenue)" radius={[6, 6, 0, 0]} name="Revenue" animationDuration={800} barSize={revenueData.length > 10 ? undefined : 40} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: '40px 0', textAlign: 'center' }}>No revenue data available yet.</p>}
            </Card>
          </div>

          <div className="grid grid-2" style={{ gap: 'var(--space-6)' }}>
            {/* Daily Plan Subscriptions */}
            <Card title="Daily Subscriptions" subtitle="Track user subscriptions">
              {subscriptionTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={subscriptionTrend} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradSub" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-soft)" vertical={false} />
                    <XAxis dataKey="name" tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: 'rgba(139,92,246,0.06)' }} />
                    <Bar dataKey="count" fill="url(#gradSub)" radius={[6, 6, 0, 0]} name="Subscriptions" animationDuration={800} barSize={subscriptionTrend.length > 10 ? undefined : 40} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: '40px 0', textAlign: 'center' }}>No subscription data available yet.</p>}
            </Card>

            {/* Active Plan Distribution — Donut */}
            <Card title="Active Plans" subtitle="Overview of your current plans.">
              {planDist.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={planDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} cornerRadius={4} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`} labelLine={{ stroke: 'var(--text-muted)', strokeWidth: 1 }} style={{ fontSize: '0.76rem' }} animationDuration={800}>
                      {planDist.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />)}
                    </Pie>
                    <Tooltip contentStyle={chartTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: '40px 0', textAlign: 'center' }}>No active plans found.</p>}
            </Card>
          </div>

          {/* ── Appointment Status Breakdown ── */}
          <Card title="Appointment Status Overview" subtitle="System-wide appointment breakdown.">
            <div className="grid grid-3" style={{ marginTop: '8px' }}>
              <div style={{ borderLeft: '4px solid #f59e0b', padding: '12px 16px', background: '#fffbeb', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#92400e', fontWeight: 600 }}>Pending</p>
                <h2 style={{ margin: 0, color: '#d97706' }}>{pendingAppts.length}</h2>
              </div>
              <div style={{ borderLeft: '4px solid #22c55e', padding: '12px 16px', background: '#f0fdf4', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#166534', fontWeight: 600 }}>Approved</p>
                <h2 style={{ margin: 0, color: '#16a34a' }}>{approvedCount}</h2>
              </div>
              <div style={{ borderLeft: '4px solid #ef4444', padding: '12px 16px', background: '#fef2f2', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#991b1b', fontWeight: 600 }}>Rejected</p>
                <h2 style={{ margin: 0, color: '#dc2626' }}>{rejectedCount}</h2>
              </div>
            </div>
          </Card>

          {/* ── Appointment Revenue ── */}
          <Card title="Appointment Revenue" subtitle="Revenue from appointment payments.">
            <div className="grid grid-3" style={{ marginBottom: '16px' }}>
              <div style={{ borderLeft: '4px solid #1d4ed8', padding: '12px 16px', background: '#eff6ff', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#1e40af', fontWeight: 600 }}>Total Revenue</p>
                <h2 style={{ margin: 0, color: '#1d4ed8' }}>₹{apptRevenueStats.totalRevenue.toLocaleString('en-IN')}</h2>
              </div>
              <div style={{ borderLeft: '4px solid #16a34a', padding: '12px 16px', background: '#f0fdf4', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#166534', fontWeight: 600 }}>Paid Appointments</p>
                <h2 style={{ margin: 0, color: '#16a34a' }}>{apptRevenueStats.paidCount}</h2>
              </div>
              <div style={{ borderLeft: '4px solid #d97706', padding: '12px 16px', background: '#fffbeb', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#92400e', fontWeight: 600 }}>Unpaid (Approved)</p>
                <h2 style={{ margin: 0, color: '#d97706' }}>{apptRevenueStats.unpaidApproved}</h2>
              </div>
            </div>
            {apptRevenueStats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={apptRevenueStats.chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradApptRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-soft)" vertical={false} />
                  <XAxis dataKey="name" tick={chartAxisTick} axisLine={false} tickLine={false} />
                  <YAxis tick={chartAxisTick} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: 'rgba(59,130,246,0.06)' }} formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Appt Revenue']} />
                  <Area type="monotone" dataKey="amount" stroke="#3b82f6" fill="url(#gradApptRev)" strokeWidth={2.5} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} name="Appt Revenue" animationDuration={800} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '20px 0' }}>No appointment payments recorded yet.</p>}
          </Card>

          {/* ── Product Revenue ── */}
          <Card title="Product Revenue" subtitle="Revenue from health store orders.">
            <div className="grid grid-3" style={{ marginBottom: '16px' }}>
              <div style={{ borderLeft: '4px solid #7c3aed', padding: '12px 16px', background: '#f5f3ff', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#5b21b6', fontWeight: 600 }}>Total Revenue</p>
                <h2 style={{ margin: 0, color: '#7c3aed' }}>₹{productRevenueStats.totalRevenue.toLocaleString('en-IN')}</h2>
              </div>
              <div style={{ borderLeft: '4px solid #0891b2', padding: '12px 16px', background: '#ecfeff', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#155e75', fontWeight: 600 }}>Total Orders</p>
                <h2 style={{ margin: 0, color: '#0891b2' }}>{productRevenueStats.totalOrders}</h2>
              </div>
              <div style={{ borderLeft: '4px solid #16a34a', padding: '12px 16px', background: '#f0fdf4', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', color: '#166534', fontWeight: 600 }}>Delivered</p>
                <h2 style={{ margin: 0, color: '#16a34a' }}>{productRevenueStats.deliveredCount}</h2>
              </div>
            </div>
            {productRevenueStats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={productRevenueStats.chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradProdRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-soft)" vertical={false} />
                  <XAxis dataKey="name" tick={chartAxisTick} axisLine={false} tickLine={false} />
                  <YAxis tick={chartAxisTick} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: 'rgba(139,92,246,0.06)' }} formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Product Revenue']} />
                  <Area type="monotone" dataKey="amount" stroke="#8b5cf6" fill="url(#gradProdRev)" strokeWidth={2.5} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }} name="Product Revenue" animationDuration={800} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '20px 0' }}>No product orders recorded yet.</p>}
          </Card>

          {/* ── Pending Appointments Quick Actions ── */}
          {pendingAppts.length > 0 ? (
            <Card title="Pending Appointments" subtitle={`${pendingAppts.length} appointment(s) awaiting your approval.`}>
              <Table
                columns={[
                  { key: 'id', label: 'ID' },
                  { key: 'date', label: 'Date' },
                  { key: 'patient', label: 'Patient' },
                  { key: 'center', label: 'Center' },
                  { key: 'actions', label: 'Actions' },
                ]}
                rows={pendingRows}
              />
              {pendingAppts.length > 10 ? (
                <Button variant="secondary" style={{ marginTop: '10px' }} onClick={() => navigate('/app/appointments')}>
                  View all {pendingAppts.length} pending appointments
                </Button>
              ) : null}
            </Card>
          ) : (
            <Card><p style={{ color: 'var(--text-secondary)' }}>No pending appointments — all caught up!</p></Card>
          )}

          {/* ── Quick Actions Grid ── */}
          <Card title="Admin Quick Actions" subtitle="Jump to any management module.">
            <div className="grid grid-4" style={{ gap: '12px', marginTop: '8px' }}>
              {adminActions.map((a) => {
                const Icon = a.icon
                return (
                  <button
                    key={a.label}
                    type="button"
                    className="dashboard-card-button"
                    onClick={() => navigate(a.to)}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px', padding: '14px', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', background: 'var(--surface)', cursor: 'pointer', textAlign: 'left' }}
                  >
                    <Icon size={20} style={{ color: 'var(--brand-600)' }} />
                    <strong style={{ fontSize: '0.9rem' }}>{a.label}</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.subtitle}</span>
                  </button>
                )
              })}
            </div>
          </Card>
        </>
      ) : null}
    </section>
  )
}

/* ══════════════════════════════════════════════════
   USER DASHBOARD
   ══════════════════════════════════════════════════ */
function UserDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const patientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
    retry: false,
  })

  const hasPatientProfile = Boolean(patientQuery.data?.patientId)
  const patientLoading = patientQuery.isLoading

  const centersQuery = useQuery({ queryKey: ['centers'], queryFn: healthcareService.getAllCenters })
  const testsQuery = useQuery({ queryKey: ['tests'], queryFn: healthcareService.getAllTests })
  const plansQuery = useQuery({ queryKey: ['health-plans'], queryFn: healthcareService.getAllHealthPlans })
  const appointmentsQuery = useQuery({
    queryKey: ['appointments', user?.username],
    queryFn: () => healthcareService.getAppointmentsByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
  })

  const isLoading = centersQuery.isLoading || testsQuery.isLoading || plansQuery.isLoading || appointmentsQuery.isLoading
  const isError = centersQuery.isError || testsQuery.isError || plansQuery.isError || appointmentsQuery.isError
  const error = centersQuery.error || testsQuery.error || plansQuery.error || appointmentsQuery.error

  const allAppointments = appointmentsQuery.data || []
  const upcomingAppointments = allAppointments.filter((item) => {
    if (!item.appointmentDate) return false
    if (item.approvalStatus === 'REJECTED') return false
    const today = new Date(); today.setHours(0, 0, 0, 0)
    return new Date(item.appointmentDate) >= today
  })
  const pendingCount = allAppointments.filter((a) => a.approvalStatus === 'PENDING').length
  const approvedCount = allAppointments.filter((a) => a.approvalStatus === 'APPROVED').length
  const rejectedCount = allAppointments.filter((a) => a.approvalStatus === 'REJECTED').length

  const cards = [
    { title: 'Diagnostic Centers', subtitle: 'Browse available diagnostic centers.', value: centersQuery.data?.length || 0, to: '/app/diagnostics', image: dgcenterImg },
    { title: 'Available Tests', subtitle: 'Explore all diagnostic tests.', value: testsQuery.data?.length || 0, to: '/app/diagnostics', image: testavImg },
    { title: 'Health Plans', subtitle: 'Browse and purchase health plans.', value: plansQuery.data?.length || 0, to: '/app/health-plans', image: htplanImg },
    { title: 'Book Appointment', subtitle: 'Schedule a new diagnostic appointment.', value: 'New', to: '/app/appointments?action=book', image: bkappoImg },
    { title: 'Upcoming Appointments', subtitle: 'Review your upcoming appointments.', value: upcomingAppointments.length, to: '/app/appointments', image: upappoImg },
    { title: 'My Subscriptions', subtitle: 'View your purchased plan subscriptions.', value: 'View', to: '/app/purchased-plans', image: mysubImg },
  ]

  return (
    <section className="slide-up" style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="section-heading">
        <div>
          <h1>Welcome back, {user?.username}</h1>
          <p>Your healthcare, simplified — appointments, tests, and plans in one place.</p>
        </div>
      </div>

      {!patientLoading && !hasPatientProfile ? (
        <Card className="profile-prompt-card">
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <AlertCircle size={28} style={{ color: 'var(--brand-600)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <h3 style={{ marginBottom: '4px' }}>Complete your patient profile</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                You need to register as a patient before you can book appointments, view test results, or purchase health plans.
              </p>
            </div>
            <Button onClick={() => navigate('/app/patients')}>
              <UserCircle2 size={16} /> Complete Profile
            </Button>
          </div>
        </Card>
      ) : null}

      {isLoading ? (
        <div className="grid grid-3"><Skeleton height={160} /><Skeleton height={160} /><Skeleton height={160} /></div>
      ) : null}

      {isError ? (
        <Card><p style={{ color: 'var(--danger)' }}>{readErrorMessage(error, 'Could not load dashboard metrics.')}</p></Card>
      ) : null}

      {!isLoading && !isError ? (
        <>
          <div className="grid grid-3">
            {cards.map((card) => (
              <Card key={card.title} className="dashboard-action-card" title={card.title} subtitle={card.subtitle}>
                {card.image ? (
                  <div style={{ borderRadius: '8px', overflow: 'hidden', marginBottom: '10px' }}>
                    <img src={card.image} alt={card.title} style={{ width: '100%', height: '120px', objectFit: 'cover', display: 'block' }} />
                  </div>
                ) : null}
                <button type="button" className="dashboard-card-button" onClick={() => navigate(card.to)}>
                  <h2 style={{ margin: 0 }}>{card.value}</h2>
                  <span>Open &rarr;</span>
                </button>
              </Card>
            ))}
          </div>

          {allAppointments.length > 0 ? (
            <Card title="Appointment Status Overview" subtitle="Status breakdown of your appointments.">
              <div className="grid grid-3" style={{ marginTop: '8px' }}>
                <div style={{ borderLeft: '4px solid #f59e0b', padding: '12px 16px', background: '#fffbeb', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ fontSize: '0.82rem', color: '#92400e', fontWeight: 600 }}>Pending</p>
                  <h2 style={{ margin: 0, color: '#d97706' }}>{pendingCount}</h2>
                </div>
                <div style={{ borderLeft: '4px solid #22c55e', padding: '12px 16px', background: '#f0fdf4', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ fontSize: '0.82rem', color: '#166534', fontWeight: 600 }}>Approved</p>
                  <h2 style={{ margin: 0, color: '#16a34a' }}>{approvedCount}</h2>
                </div>
                <div style={{ borderLeft: '4px solid #ef4444', padding: '12px 16px', background: '#fef2f2', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ fontSize: '0.82rem', color: '#991b1b', fontWeight: 600 }}>Rejected</p>
                  <h2 style={{ margin: 0, color: '#dc2626' }}>{rejectedCount}</h2>
                </div>
              </div>
            </Card>
          ) : null}
        </>
      ) : null}
    </section>
  )
}

/* ═══════ Error Boundary ═══════ */
class DashboardErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <Card>
          <h2 style={{ color: 'red' }}>Dashboard crashed</h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.85rem' }}>{this.state.error?.message || String(this.state.error)}</pre>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.75rem', color: '#666' }}>{this.state.error?.stack}</pre>
        </Card>
      )
    }
    return this.props.children
  }
}

/* ═══════ Routing ═══════ */
export function DashboardPage() {
  const { role } = useAuth()
  return (
    <DashboardErrorBoundary>
      {role === 'ADMIN' ? <AdminDashboard /> : <UserDashboard />}
    </DashboardErrorBoundary>
  )
}
