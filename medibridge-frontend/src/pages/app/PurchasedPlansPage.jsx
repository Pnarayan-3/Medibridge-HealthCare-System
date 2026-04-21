import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Table } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useToast } from '../../components/ui/ToastProvider'
import { useAuth } from '../../hooks/useAuth'
import { CreditCard, Download, IndianRupee, Printer } from 'lucide-react'
import { SearchFilter } from '../../components/ui/SearchFilter'
import { downloadHtmlAsPdf, printHtml } from '../../utils/pdfDownload'

/* Open any HTML string in a new window and trigger the browser print dialog */

const buildReceiptHtml = (payment) => {
  const fmt = (v) => v != null ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(v) : '\u2014'
  const statusColor = { ACTIVE: '#16a34a', SUCCESS: '#16a34a', CANCELLED: '#dc2626', FAILED: '#dc2626', EXPIRED: '#d97706', PENDING: '#d97706' }
  const sc = statusColor[payment.paymentStatus] || '#64748b'
  const sc2 = statusColor[payment.status] || '#64748b'

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>Receipt #${payment.id} — MediBridge</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;max-width:780px;margin:0 auto;padding:40px 32px;line-height:1.6}
  .header{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #1d4ed8;padding-bottom:16px;margin-bottom:24px}
  .logo{display:flex;align-items:center;gap:12px}
  .logo-icon{width:48px;height:48px;background:#1d4ed8;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:20px}
  .brand-name{font-size:1.6rem;font-weight:800;color:#1d4ed8}
  .brand-sub{font-size:0.78rem;color:#64748b}
  .receipt-id{text-align:right;font-size:0.85rem;color:#64748b}
  .receipt-id strong{display:block;font-size:1rem;color:#1e293b}
  .amount-banner{text-align:center;padding:24px;margin-bottom:24px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:12px;border:1px solid #bfdbfe}
  .amount-banner .amount{font-size:2.2rem;font-weight:800;color:#1d4ed8}
  .amount-banner .status{display:inline-block;padding:4px 14px;border-radius:999px;font-size:0.82rem;font-weight:700;margin-top:8px;color:${sc};background:${sc}15;border:1px solid ${sc}40}
  .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px}
  .info-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px}
  .info-box h4{font-size:0.72rem;text-transform:uppercase;letter-spacing:0.05em;color:#1d4ed8;margin-bottom:8px;font-weight:700}
  .info-box .row{display:flex;justify-content:space-between;padding:5px 0;font-size:0.88rem}
  .info-box .label{color:#64748b}
  .info-box .val{font-weight:600}
  .divider{border:none;border-top:1.5px dashed #cbd5e1;margin:20px 0}
  .section-title{font-size:0.92rem;font-weight:700;color:#1d4ed8;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px}
  .detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9}
  .detail-row .label{color:#64748b;font-size:0.88rem}
  .detail-row .value{font-weight:600;font-size:0.88rem}
  .plan-card{background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:16px;margin-bottom:20px}
  .plan-card .plan-name{font-size:1.1rem;font-weight:700;color:#0369a1}
  .plan-card .plan-dates{font-size:0.85rem;color:#64748b;margin-top:6px}
  .plan-card .plan-status{display:inline-block;padding:3px 12px;border-radius:999px;font-size:0.8rem;font-weight:700;margin-top:8px;color:${sc2};background:${sc2}15;border:1px solid ${sc2}40}
  .verification{background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:12px;text-align:center;margin-top:20px;font-size:0.82rem;color:#166534}
  .print-footer{text-align:center;margin-top:20px;font-size:0.75rem;color:#94a3b8}
  @media print{body{padding:20px;max-width:100%}.header{border-color:#000}}
</style>
</head>
<body>

<!-- HEADER -->
<div class="header">
  <div class="logo">
    <div class="logo-icon">M</div>
    <div>
      <div class="brand-name">MediBridge</div>
      <div class="brand-sub">Healthcare Operations Cloud</div>
    </div>
  </div>
  <div class="receipt-id">
    <strong>Receipt #${payment.id}</strong>
    ${payment.paidAt ? new Date(payment.paidAt).toLocaleString('en-IN') : ''}
  </div>
</div>

<!-- AMOUNT BANNER -->
<div class="amount-banner">
  <div class="amount">${fmt(payment.paymentAmount)}</div>
  <div class="status">${payment.paymentStatus || 'PENDING'}</div>
</div>

<!-- PLAN & SUBSCRIPTION INFO -->
<div class="info-grid">
  <div class="info-box">
    <h4>Plan Details</h4>
    <div class="row"><span class="label">Plan</span><span class="val">${payment.healthPlanName || 'Plan #' + payment.healthPlanId}</span></div>
    <div class="row"><span class="label">Subscription ID</span><span class="val">#${payment.id}</span></div>
    <div class="row"><span class="label">Status</span><span class="val" style="color:${sc2}">${payment.status}</span></div>
  </div>
  <div class="info-box">
    <h4>Validity Period</h4>
    <div class="row"><span class="label">Start Date</span><span class="val">${payment.startDate || '\u2014'}</span></div>
    <div class="row"><span class="label">End Date</span><span class="val">${payment.endDate || '\u2014'}</span></div>
    <div class="row"><span class="label">Patient ID</span><span class="val">${payment.patientId}</span></div>
  </div>
</div>

<hr class="divider"/>

<!-- PAYMENT DETAILS -->
<div class="section-title">Payment Details</div>
<div class="detail-row"><span class="label">Subtotal</span><span class="value">${fmt(payment.paymentAmount)}</span></div>
<div class="detail-row"><span class="label">GST (18%)</span><span class="value">${fmt(Math.round((payment.paymentAmount || 0) * 0.18))}</span></div>
<div class="detail-row"><span class="label">Total Amount Paid</span><span class="value" style="font-weight:800">${fmt(Math.round((payment.paymentAmount || 0) * 1.18))}</span></div>
<div class="detail-row"><span class="label">Payment Mode</span><span class="value">${payment.paymentMode || '\u2014'}</span></div>
<div class="detail-row"><span class="label">Transaction Reference</span><span class="value" style="font-size:0.82rem;word-break:break-all">${payment.transactionRef || '\u2014'}</span></div>
<div class="detail-row"><span class="label">Payment Status</span><span class="value" style="color:${sc}">${payment.paymentStatus || 'PENDING'}</span></div>
<div class="detail-row"><span class="label">Paid At</span><span class="value">${payment.paidAt ? new Date(payment.paidAt).toLocaleString('en-IN') : '\u2014'}</span></div>

<hr class="divider"/>

<!-- TERMS -->
<div class="section-title">Terms &amp; Conditions</div>
<ul style="font-size:0.85rem;color:#64748b;padding-left:18px;margin-bottom:10px">
  <li>This receipt is valid proof of payment for the mentioned health plan.</li>
  <li>Refund requests must be raised within 7 days of purchase.</li>
  <li>Plan benefits are applicable only during the validity period.</li>
  <li>For disputes, contact support@medibridge.health with this receipt.</li>
</ul>

<!-- VERIFICATION -->
<div class="verification">
  &#10003; Payment verified by MediBridge Payment Gateway.<br/>
  Verification Code: MB-PAY-${payment.id}-${Date.now().toString(36).toUpperCase()}
</div>

<div class="print-footer">
  <p>Generated on ${new Date().toLocaleString('en-IN')} &bull; MediBridge Healthcare Pvt. Ltd.</p>
  <p>This is a computer-generated receipt and does not require a physical signature.</p>
</div>

</body>
</html>`

  return html
}

const downloadReceipt = (payment) => {
  const html = buildReceiptHtml(payment)
  downloadHtmlAsPdf(html, `receipt-${payment.id}.pdf`)
}

const printReceipt = (payment) => {
  const html = buildReceiptHtml(payment)
  printHtml(html)
}

const STATUS_BADGE = {
  ACTIVE: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
  CANCELLED: { bg: '#fef2f2', color: '#dc2626', border: '#f87171' },
  EXPIRED: { bg: '#fffbeb', color: '#d97706', border: '#fbbf24' },
}

const PAYMENT_STATUS_BADGE = {
  SUCCESS: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
  PENDING: { bg: '#fffbeb', color: '#d97706', border: '#fbbf24' },
  FAILED: { bg: '#fef2f2', color: '#dc2626', border: '#f87171' },
}

const renderBadge = (text, map) => {
  const badge = map[text] || { bg: '#f1f5f9', color: '#64748b', border: '#cbd5e1' }
  return (
    <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
      {text}
    </span>
  )
}

const formatINR = (amount) => {
  if (amount == null) return '\u2014'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)
}

/* ══════════════════════════════════════════════════
   ADMIN — Search any user's purchased plans, cancel
   ══════════════════════════════════════════════════ */
function AdminPurchasedPlans() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const [search, setSearch] = useState('')
  const [username, setUsername] = useState('')
  const [cancelPlanId, setCancelPlanId] = useState(null)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')

  // Load ALL purchased plans automatically
  const allPlansQuery = useQuery({
    queryKey: ['purchased-plans-all'],
    queryFn: healthcareService.getAllPurchasedPlans,
    enabled: !username,
  })

  // Search by username when specified
  const userPlansQuery = useQuery({
    queryKey: ['purchased-plans', username],
    queryFn: () => healthcareService.getPurchasedPlansByUsername(username),
    enabled: Boolean(username),
  })

  const cancelMutation = useMutation({
    mutationFn: (id) => healthcareService.cancelPurchasedPlan(id),
    onSuccess: () => { pushToast('Plan cancelled.'); setCancelPlanId(null); queryClient.invalidateQueries({ queryKey: ['purchased-plans'] }); queryClient.invalidateQueries({ queryKey: ['purchased-plans-all'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Unable to cancel.')),
  })

  const allPlans = username ? (userPlansQuery.data || []) : (allPlansQuery.data || [])
  const isLoading = username ? userPlansQuery.isLoading : allPlansQuery.isLoading
  const isError = username ? userPlansQuery.isError : allPlansQuery.isError

  const totalPaid = allPlans.filter((p) => p.paymentStatus === 'SUCCESS').reduce((sum, p) => sum + (p.paymentAmount || 0), 0)
  const activePlans = allPlans.filter((p) => p.status === 'ACTIVE').length

  const rows = allPlans.map((item) => ({
    id: item.id,
    patientId: item.patientId,
    planName: item.healthPlanName || `Plan #${item.healthPlanId}`,
    amount: formatINR(item.paymentAmount),
    paymentMode: item.paymentMode || '\u2014',
    purchaseDate: item.purchaseDate,
    endDate: item.endDate || '\u2014',
    status: renderBadge(item.status, STATUS_BADGE),
    actions: (
      <div style={{ display: 'flex', gap: '6px' }}>
        {item.paymentId ? <Button variant="ghost" onClick={() => setSelectedPayment(item)}>Receipt</Button> : null}
        {item.status === 'ACTIVE' ? <Button variant="ghost" onClick={() => setCancelPlanId(item.id)}>Cancel</Button> : null}
      </div>
    ),
  }))

  const filteredAdminRows = filterText
    ? rows.filter((r) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') return String(r.planName).toLowerCase().includes(term) || String(r.id).includes(term) || String(r.patientId).includes(term) || String(r.paymentMode).toLowerCase().includes(term)
        if (searchField === 'plan') return String(r.planName).toLowerCase().includes(term)
        if (searchField === 'patientId') return String(r.patientId).includes(term)
        if (searchField === 'mode') return String(r.paymentMode).toLowerCase().includes(term)
        if (searchField === 'id') return String(r.id).includes(term)
        return true
      })
    : rows

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="All Purchased Plans" subtitle="Access and manage all user subscriptions in one place.">
        <form
          onSubmit={(e) => { e.preventDefault(); setUsername(search.trim()) }}
          style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}
        >
          <Input id="admin-sub-username" placeholder="Filter by username " value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button type="submit">Filter</Button>
          {username ? <Button variant="ghost" onClick={() => { setUsername(''); setSearch('') }}>Clear</Button> : null}
        </form>

        {isLoading ? <p>Loading subscriptions...</p> : null}
        {isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(isError, 'Unable to load subscriptions.')}</p> : null}

        {!isLoading && !isError ? (
          <>
            {allPlans.length > 0 ? (
              <>
                <div className="grid grid-3" style={{ marginBottom: '14px' }}>
                  <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <IndianRupee size={20} style={{ color: 'var(--brand-600)' }} />
                      <div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, margin: 0 }}>Total Paid</p>
                        <h3 style={{ margin: 0, color: 'var(--brand-700)' }}>{formatINR(totalPaid)}</h3>
                      </div>
                    </div>
                  </Card>
                  <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <CreditCard size={20} style={{ color: '#16a34a' }} />
                      <div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, margin: 0 }}>Active Plans</p>
                        <h3 style={{ margin: 0, color: '#16a34a' }}>{activePlans}</h3>
                      </div>
                    </div>
                  </Card>
                  <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <CreditCard size={20} style={{ color: 'var(--text-muted)' }} />
                      <div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, margin: 0 }}>Total Purchases</p>
                        <h3 style={{ margin: 0 }}>{allPlans.length}</h3>
                      </div>
                    </div>
                  </Card>
                </div>

                {rows.length > 3 ? (
                  <SearchFilter id="admin-purchased" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
                    { key: 'all', label: 'All' },
                    { key: 'plan', label: 'Plan Name' },
                    { key: 'patientId', label: 'Patient ID' },
                    { key: 'mode', label: 'Payment Mode' },
                    { key: 'id', label: 'ID' },
                  ]} />
                ) : null}

                <Table
                  columns={[
                    { key: 'id', label: 'ID' },
                    { key: 'patientId', label: 'Patient ID' },
                    { key: 'planName', label: 'Plan' },
                    { key: 'amount', label: 'Amount' },
                    { key: 'paymentMode', label: 'Mode' },
                    { key: 'purchaseDate', label: 'Purchased' },
                    { key: 'endDate', label: 'Expires' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions' },
                  ]}
                  rows={filteredAdminRows}
                />
              </>
            ) : <p style={{ color: 'var(--text-secondary)' }}>No purchased plans found{username ? ` for user: ${username}` : ''}.</p>}
          </>
        ) : null}
      </Card>

      {/* Receipt Modal */}
      <Modal open={Boolean(selectedPayment)} title="Payment Receipt" onClose={() => setSelectedPayment(null)}>
        {selectedPayment ? (
          <div style={{ display: 'grid', gap: '14px' }}>
            <div style={{ textAlign: 'center', padding: '16px 0', borderBottom: '1px solid var(--border-soft)' }}>
              <h2 style={{ margin: '0 0 4px', color: 'var(--brand-700)' }}>{formatINR(selectedPayment.paymentAmount)}</h2>
              {renderBadge(selectedPayment.paymentStatus || 'PENDING', PAYMENT_STATUS_BADGE)}
            </div>
            <div style={{ display: 'grid', gap: '10px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Plan</span><strong>{selectedPayment.healthPlanName || `Plan #${selectedPayment.healthPlanId}`}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Patient ID</span><strong>{selectedPayment.patientId}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Payment Mode</span><strong>{selectedPayment.paymentMode}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Transaction Ref</span><strong style={{ fontSize: '0.82rem', wordBreak: 'break-all' }}>{selectedPayment.transactionRef || '\u2014'}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Paid At</span><strong>{selectedPayment.paidAt ? new Date(selectedPayment.paidAt).toLocaleString('en-IN') : '\u2014'}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Status</span>{renderBadge(selectedPayment.status, STATUS_BADGE)}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Valid</span><strong>{selectedPayment.startDate} \u2192 {selectedPayment.endDate}</strong></div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
              <Button style={{ flex: 1 }} onClick={() => downloadReceipt(selectedPayment)}><Download size={14} /> Download</Button>
              <Button style={{ flex: 1 }} variant="secondary" onClick={() => printReceipt(selectedPayment)}><Printer size={14} /> Print</Button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Cancel Modal */}
      <Modal open={Boolean(cancelPlanId)} title="Confirm Subscription Cancel" onClose={() => setCancelPlanId(null)}>
        <p style={{ marginBottom: '12px' }}>Cancel purchased plan ID {cancelPlanId}?</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="secondary" onClick={() => setCancelPlanId(null)}>Keep Active</Button>
          <Button onClick={() => cancelMutation.mutate(cancelPlanId)} disabled={cancelMutation.isPending}>{cancelMutation.isPending ? 'Cancelling...' : 'Confirm Cancel'}</Button>
        </div>
      </Modal>
    </section>
  )
}

/* ══════════════════════════════════════════════════
   USER — view own purchased plans
   ══════════════════════════════════════════════════ */
function UserPurchasedPlans() {
  const { user } = useAuth()
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')

  const purchasedQuery = useQuery({
    queryKey: ['purchased-plans', user?.username],
    queryFn: () => healthcareService.getPurchasedPlansByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
  })

  const allPlans = purchasedQuery.data || []
  const totalPaid = allPlans.filter((p) => p.paymentStatus === 'SUCCESS').reduce((sum, p) => sum + (p.paymentAmount || 0), 0)
  const activePlans = allPlans.filter((p) => p.status === 'ACTIVE').length

  const rows = allPlans.map((item) => ({
    id: item.id,
    planName: item.healthPlanName || `Plan #${item.healthPlanId}`,
    amount: formatINR(item.paymentAmount),
    paymentMode: item.paymentMode || '\u2014',
    purchaseDate: item.purchaseDate,
    endDate: item.endDate || '\u2014',
    status: renderBadge(item.status, STATUS_BADGE),
    actions: item.paymentId ? <Button variant="ghost" onClick={() => setSelectedPayment(item)}>Receipt</Button> : null,
  }))

  const filteredRows = filterText
    ? rows.filter((r) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') return String(r.planName).toLowerCase().includes(term) || String(r.id).includes(term) || String(r.paymentMode).toLowerCase().includes(term) || String(r.purchaseDate).includes(term)
        if (searchField === 'plan') return String(r.planName).toLowerCase().includes(term)
        if (searchField === 'mode') return String(r.paymentMode).toLowerCase().includes(term)
        if (searchField === 'date') return String(r.purchaseDate).includes(term)
        if (searchField === 'id') return String(r.id).includes(term)
        return true
      })
    : rows

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      {allPlans.length > 0 ? (
        <div className="grid grid-3">
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <IndianRupee size={22} style={{ color: 'var(--brand-600)' }} />
              <div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Paid</p>
                <h2 style={{ margin: 0, color: 'var(--brand-700)' }}>{formatINR(totalPaid)}</h2>
              </div>
            </div>
          </Card>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <CreditCard size={22} style={{ color: '#16a34a' }} />
              <div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Plans</p>
                <h2 style={{ margin: 0, color: '#16a34a' }}>{activePlans}</h2>
              </div>
            </div>
          </Card>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <CreditCard size={22} style={{ color: 'var(--text-muted)' }} />
              <div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Purchases</p>
                <h2 style={{ margin: 0 }}>{allPlans.length}</h2>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      <Card title="My Purchased Plans" subtitle={`Subscriptions for ${user?.username}`}>
        {purchasedQuery.isLoading ? <p>Loading subscriptions...</p> : null}
        {purchasedQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(purchasedQuery.error, 'Unable to load subscriptions.')}</p> : null}
        {!purchasedQuery.isLoading && !purchasedQuery.isError ? (
          rows.length > 0 ? (
            <>
              {rows.length > 3 ? (
                <SearchFilter id="user-purchased" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
                  { key: 'all', label: 'All' },
                  { key: 'plan', label: 'Plan Name' },
                  { key: 'mode', label: 'Payment Mode' },
                  { key: 'date', label: 'Purchase Date' },
                  { key: 'id', label: 'ID' },
                ]} />
              ) : null}
              <Table
                columns={[
                  { key: 'id', label: 'ID' },
                  { key: 'planName', label: 'Plan' },
                  { key: 'amount', label: 'Amount Paid' },
                  { key: 'paymentMode', label: 'Payment Mode' },
                  { key: 'purchaseDate', label: 'Purchased' },
                  { key: 'endDate', label: 'Expires' },
                  { key: 'status', label: 'Status' },
                  { key: 'actions', label: 'Actions' },
                ]}
                rows={filteredRows}
              />
            </>
          ) : <p style={{ color: 'var(--text-secondary)' }}>No purchased plans found. Browse Health Plans to purchase one.</p>
        ) : null}
      </Card>

      {/* Receipt Modal */}
      <Modal open={Boolean(selectedPayment)} title="Payment Receipt" onClose={() => setSelectedPayment(null)}>
        {selectedPayment ? (
          <div style={{ display: 'grid', gap: '14px' }}>
            <div style={{ textAlign: 'center', padding: '16px 0', borderBottom: '1px solid var(--border-soft)' }}>
              <h2 style={{ margin: '0 0 4px', color: 'var(--brand-700)' }}>{formatINR(selectedPayment.paymentAmount)}</h2>
              {renderBadge(selectedPayment.paymentStatus || 'PENDING', PAYMENT_STATUS_BADGE)}
            </div>
            <div style={{ display: 'grid', gap: '10px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Plan</span><strong>{selectedPayment.healthPlanName || `Plan #${selectedPayment.healthPlanId}`}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Payment Mode</span><strong>{selectedPayment.paymentMode}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Transaction</span><strong style={{ fontSize: '0.82rem', wordBreak: 'break-all' }}>{selectedPayment.transactionRef || '\u2014'}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Paid At</span><strong>{selectedPayment.paidAt ? new Date(selectedPayment.paidAt).toLocaleString('en-IN') : '\u2014'}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Status</span>{renderBadge(selectedPayment.status, STATUS_BADGE)}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Valid</span><strong>{selectedPayment.startDate} \u2192 {selectedPayment.endDate}</strong></div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
              <Button style={{ flex: 1 }} onClick={() => downloadReceipt(selectedPayment)}><Download size={14} /> Download</Button>
              <Button style={{ flex: 1 }} variant="secondary" onClick={() => printReceipt(selectedPayment)}><Printer size={14} /> Print</Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  )
}

export function PurchasedPlansPage() {
  const { role } = useAuth()
  return role === 'ADMIN' ? <AdminPurchasedPlans /> : <UserPurchasedPlans />
}
