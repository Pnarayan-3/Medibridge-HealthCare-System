import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { Table } from '../../components/ui/Table'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Select'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useToast } from '../../components/ui/ToastProvider'
import { useAuth } from '../../hooks/useAuth'
import { Tag, Filter, X } from 'lucide-react'
import { SearchFilter } from '../../components/ui/SearchFilter'

const PAYMENT_MODES = [
  { value: 'CARD', label: 'Card' },
  { value: 'UPI', label: 'UPI' },
  { value: 'NET_BANKING', label: 'Net Banking' },
]

const PROMO_CODES = {
  MEDI10: { discount: 10, label: '10% off' },
  HEALTH20: { discount: 20, label: '20% off' },
  WELCOME50: { discount: 50, label: '₹50 flat off' },
}

export function HealthPlansPage() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const { role, user } = useAuth()
  const isAdmin = role === 'ADMIN'
  const adminOnlyMessage = 'Only ADMIN users can perform this action.'
  const [open, setOpen] = useState(false)
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [nameFilter, setNameFilter] = useState('')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [validityMin, setValidityMin] = useState('')
  const [validityMax, setValidityMax] = useState('')
  const [appliedFilters, setAppliedFilters] = useState({ name: '', minPrice: '', maxPrice: '', minValidity: '', maxValidity: '' })
  const hasActiveFilters = appliedFilters.name || appliedFilters.minPrice || appliedFilters.maxPrice || appliedFilters.minValidity || appliedFilters.maxValidity
  const hasPendingFilters = nameFilter || priceMin || priceMax || validityMin || validityMax
  const [deletePlanId, setDeletePlanId] = useState(null)
  const [openUpdate, setOpenUpdate] = useState(false)
  const [updateForm, setUpdateForm] = useState({ id: '', planName: '', description: '', price: '', validityDays: '', active: true, benefitsText: '' })
  const [purchasePlan, setPurchasePlan] = useState(null)
  const [paymentMode, setPaymentMode] = useState('CARD')
  const [paymentStep, setPaymentStep] = useState('details') // 'details' | 'confirm'
  const [planDetail, setPlanDetail] = useState(null)

  // Payment detail fields
  const [cardDetails, setCardDetails] = useState({ cardNumber: '', fullName: '', cvv: '', expiry: '' })
  const [upiId, setUpiId] = useState('')
  const [bankDetails, setBankDetails] = useState({ accountNumber: '', ifsc: '', holderName: '' })

  // Promo code
  const [promoCode, setPromoCode] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)

  const [form, setForm] = useState({
    planName: '',
    description: '',
    price: '',
    validityDays: '',
    benefitsText: '',
  })

  const plansQuery = useQuery({
    queryKey: ['health-plans', appliedFilters],
    queryFn: () => hasActiveFilters
      ? healthcareService.filterHealthPlans(appliedFilters)
      : healthcareService.getAllHealthPlans(),
  })

  const currentPatientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username) && !isAdmin,
  })

  const createPlanMutation = useMutation({
    mutationFn: async (payload) => {
      if (!isAdmin) throw new Error(adminOnlyMessage)
      return healthcareService.addHealthPlan(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-plans'] })
      pushToast('Health plan created successfully.')
      setOpen(false)
      setForm({ planName: '', description: '', price: '', validityDays: '', benefitsText: '' })
    },
    onError: (error) => {
      pushToast(readErrorMessage(error, 'Failed to create health plan.'))
    },
  })

  const deletePlanMutation = useMutation({
    mutationFn: async (id) => {
      if (!isAdmin) throw new Error(adminOnlyMessage)
      return healthcareService.deleteHealthPlan(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-plans'] })
      pushToast('Health plan deleted successfully.')
      setDeletePlanId(null)
    },
    onError: (error) => {
      pushToast(readErrorMessage(error, 'Failed to delete health plan.'))
    },
  })

  const updatePlanMutation = useMutation({
    mutationFn: async (payload) => {
      if (!isAdmin) throw new Error(adminOnlyMessage)
      return healthcareService.updateHealthPlan(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-plans'] })
      pushToast('Health plan updated successfully.')
      setOpenUpdate(false)
    },
    onError: (error) => {
      pushToast(readErrorMessage(error, 'Failed to update health plan.'))
    },
  })

  const purchaseMutation = useMutation({
    mutationFn: async ({ patientId, planId, paymentMode: mode }) => {
      return healthcareService.purchasePlan(patientId, planId, mode)
    },
    onSuccess: () => {
      pushToast('Health plan purchased successfully!')
      resetPurchaseModal()
      queryClient.invalidateQueries({ queryKey: ['purchased-plans'] })
    },
    onError: (error) => {
      pushToast(readErrorMessage(error, 'Failed to purchase health plan.'))
    },
  })

  const formatINR = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)
  }

  const getDiscountedPrice = (originalPrice) => {
    if (!appliedPromo) return originalPrice
    const promo = PROMO_CODES[appliedPromo]
    if (!promo) return originalPrice
    if (promo.discount <= 50 && promo.discount >= 10 && appliedPromo !== 'WELCOME50') {
      return Math.max(0, originalPrice - (originalPrice * promo.discount) / 100)
    }
    // flat discount
    return Math.max(0, originalPrice - promo.discount)
  }

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase()
    if (PROMO_CODES[code]) {
      setAppliedPromo(code)
      pushToast(`Promo code applied: ${PROMO_CODES[code].label}`)
    } else {
      setAppliedPromo(null)
      pushToast('Invalid promo code.')
    }
  }

  const resetPurchaseModal = () => {
    setPurchasePlan(null)
    setPaymentStep('details')
    setCardDetails({ cardNumber: '', fullName: '', cvv: '', expiry: '' })
    setUpiId('')
    setBankDetails({ accountNumber: '', ifsc: '', holderName: '' })
    setPromoCode('')
    setAppliedPromo(null)
  }

  const isPaymentDetailsValid = () => {
    if (paymentMode === 'CARD') {
      return cardDetails.cardNumber.length >= 12 && cardDetails.fullName && cardDetails.cvv.length >= 3 && cardDetails.expiry
    }
    if (paymentMode === 'UPI') return upiId.includes('@')
    if (paymentMode === 'NET_BANKING') return bankDetails.accountNumber && bankDetails.ifsc && bankDetails.holderName
    return false
  }

  const rows = (plansQuery.data || []).map((plan) => ({
    id: plan.id,
    planName: (
      <button onClick={() => setPlanDetail(plan)} style={{ background: 'none', border: 'none', color: 'var(--brand-600, #2563eb)', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit', padding: 0, textDecoration: 'underline' }}>
        {plan.planName}
      </button>
    ),
    price: formatINR(plan.price),
    validityDays: plan.validityDays,
    active: plan.active ? 'Yes' : 'No',
    benefits: (plan.benefits || []).join(', '),
    actions: (
      <div style={{ display: 'flex', gap: '6px' }}>
        {!isAdmin && plan.active ? (
          <Button variant="secondary" onClick={() => setPurchasePlan(plan)}>Purchase</Button>
        ) : null}
        {isAdmin ? (
          <>
            <Button variant="ghost" onClick={() => { setUpdateForm({ id: plan.id, planName: plan.planName, description: plan.description || '', price: plan.price, validityDays: plan.validityDays, active: plan.active, benefitsText: (plan.benefits || []).join(', ') }); setOpenUpdate(true) }}>Edit</Button>
            <Button variant="ghost" onClick={() => setDeletePlanId(plan.id)}>Delete</Button>
          </>
        ) : null}
      </div>
    ),
  }))

  const filteredRows = (() => {
    let result = rows
    // text search (client-side on top of backend-filtered data)
    if (filterText) {
      const term = filterText.toLowerCase()
      result = result.filter((r) => {
        const plan = (plansQuery.data || []).find((p) => p.id === r.id)
        const planName = plan?.planName?.toLowerCase() || ''
        const benefits = (plan?.benefits || []).join(', ').toLowerCase()
        const price = String(plan?.price || '')
        if (searchField === 'all') return planName.includes(term) || benefits.includes(term) || price.includes(term) || String(r.id).includes(term)
        if (searchField === 'name') return planName.includes(term)
        if (searchField === 'benefits') return benefits.includes(term)
        if (searchField === 'price') return price.includes(term)
        if (searchField === 'id') return String(r.id).includes(term)
        return true
      })
    }
    return result
  })()

  const handleCreate = (event) => {
    event.preventDefault()
    createPlanMutation.mutate({
      planName: form.planName,
      description: form.description,
      price: Number(form.price),
      validityDays: Number(form.validityDays),
      active: true,
      benefits: form.benefitsText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    })
  }

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Health Plans & Services" subtitle="Explore plans, compare pricing, and choose the right coverage for you.">
        <div className="section-heading" style={{ marginBottom: '12px' }}>
          <p>Up-to-date plans with real-time pricing and benefits.</p>
          {isAdmin ? <Button onClick={() => setOpen(true)}>Add Plan</Button> : null}
        </div>

        {plansQuery.isLoading ? <p>Loading plans...</p> : null}
        {plansQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(plansQuery.error, 'Unable to load health plans.')}</p> : null}
        {!plansQuery.isLoading && !plansQuery.isError ? (
          <>
            {/* ── Advanced Filters ── */}
            <div style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-soft)', borderRadius: '12px', padding: '16px 20px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Filter size={16} style={{ color: 'var(--brand-600, #2563eb)' }} />
                <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>Filter Plans</span>
                {hasActiveFilters ? <span style={{ fontSize: '11px', background: 'var(--brand-600, #2563eb)', color: '#fff', borderRadius: '10px', padding: '2px 8px', fontWeight: 600 }}>Active</span> : null}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'flex-end' }}>
                <div style={{ display: 'grid', gap: '4px', flex: '1 1 160px', minWidth: '140px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Plan Name</label>
                  <input placeholder="e.g. Gold, Premium..." value={nameFilter} onChange={(e) => setNameFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '13px', background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none', transition: 'border-color 0.2s' }} onFocus={(e) => e.target.style.borderColor = 'var(--brand-600, #2563eb)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-strong)'} />
                </div>
                <div style={{ display: 'grid', gap: '4px', flex: '1 1 200px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Price Range (₹)</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input type="number" min="0" placeholder="Min" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '13px', width: '90px', background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = 'var(--brand-600, #2563eb)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-strong)'} />
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>–</span>
                    <input type="number" min="0" placeholder="Max" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '13px', width: '90px', background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = 'var(--brand-600, #2563eb)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-strong)'} />
                  </div>
                </div>
                <div style={{ display: 'grid', gap: '4px', flex: '1 1 200px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Validity (days)</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input type="number" min="0" placeholder="Min" value={validityMin} onChange={(e) => setValidityMin(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '13px', width: '90px', background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = 'var(--brand-600, #2563eb)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-strong)'} />
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>–</span>
                    <input type="number" min="0" placeholder="Max" value={validityMax} onChange={(e) => setValidityMax(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '13px', width: '90px', background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = 'var(--brand-600, #2563eb)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-strong)'} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', paddingBottom: '1px' }}>
                  <Button onClick={() => setAppliedFilters({ name: nameFilter, minPrice: priceMin, maxPrice: priceMax, minValidity: validityMin, maxValidity: validityMax })} disabled={!hasPendingFilters && !hasActiveFilters}>Apply</Button>
                  {hasActiveFilters ? (
                    <Button variant="ghost" onClick={() => { setNameFilter(''); setPriceMin(''); setPriceMax(''); setValidityMin(''); setValidityMax(''); setAppliedFilters({ name: '', minPrice: '', maxPrice: '', minValidity: '', maxValidity: '' }) }} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><X size={14} /> Clear</Button>
                  ) : null}
                </div>
              </div>
            </div>
            {rows.length > 3 ? (
              <SearchFilter id="health-plan" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
                { key: 'all', label: 'All' },
                { key: 'name', label: 'Plan Name' },
                { key: 'price', label: 'Price' },
                { key: 'benefits', label: 'Benefits' },
                { key: 'id', label: 'Plan ID' },
              ]} />
            ) : null}
            <Table
              columns={[
                { key: 'id', label: 'Plan ID' },
                { key: 'planName', label: 'Plan' },
                { key: 'price', label: 'Price (INR)' },
                { key: 'validityDays', label: 'Validity (days)' },
                { key: 'active', label: 'Active' },
                { key: 'benefits', label: 'Benefits' },
                { key: 'actions', label: 'Actions' },
              ]}
              rows={filteredRows}
            />
          </>
        ) : null}
      </Card>

      {/* ── Purchase Plan Modal (USER) ── */}
      <Modal open={Boolean(purchasePlan)} title="Purchase Health Plan" onClose={resetPurchaseModal}>
        {purchasePlan ? (
          <div style={{ display: 'grid', gap: '14px' }}>
            {/* Plan summary */}
            <Card title={purchasePlan.planName} subtitle={purchasePlan.description}>
              <p><strong>Price:</strong> {formatINR(purchasePlan.price)}</p>
              <p><strong>Validity:</strong> {purchasePlan.validityDays} days</p>
              {purchasePlan.benefits?.length ? (
                <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                  {purchasePlan.benefits.map((b) => <li key={b}>{b}</li>)}
                </ul>
              ) : null}
            </Card>

            {/* Tax breakdown */}
            <div style={{ display: 'grid', gap: '8px', padding: '14px', background: 'var(--surface, #f8fafc)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-soft, #e2e8f0)', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Subtotal</span><span>{formatINR(getDiscountedPrice(purchasePlan.price))}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>GST (18%)</span><span>{formatINR(Math.round(getDiscountedPrice(purchasePlan.price) * 0.18))}</span></div>
              <hr style={{ border: 'none', borderTop: '1px dashed var(--border-soft, #e2e8f0)', margin: '2px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem' }}><span>Total</span><span style={{ color: '#1d4ed8' }}>{formatINR(Math.round(getDiscountedPrice(purchasePlan.price) * 1.18))}</span></div>
            </div>

            {/* Promo code */}
            <div>
              <label className="ui-label" style={{ marginBottom: '6px', display: 'block' }}>Promo Code</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Input id="promo-code" placeholder="Enter code (e.g. MEDI10)" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} />
                <Button variant="secondary" type="button" onClick={handleApplyPromo}>Apply</Button>
              </div>
              {appliedPromo ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', color: '#16a34a', fontSize: '0.85rem' }}>
                  <Tag size={14} /> <strong>{appliedPromo}</strong> — {PROMO_CODES[appliedPromo].label} applied!
                  {purchasePlan.price !== getDiscountedPrice(purchasePlan.price) ? (
                    <span style={{ marginLeft: '6px' }}>
                      <s style={{ color: 'var(--text-muted)' }}>{formatINR(purchasePlan.price)}</s> → <strong>{formatINR(getDiscountedPrice(purchasePlan.price))}</strong>
                    </span>
                  ) : null}
                </div>
              ) : null}
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>Try: MEDI10 (10% off), HEALTH20 (20% off), WELCOME50 (₹50 off)</p>
            </div>

            {/* Payment mode */}
            <Select
              id="payment-mode"
              label="Payment Mode"
              value={paymentMode}
              onChange={(e) => { setPaymentMode(e.target.value); setPaymentStep('details') }}
              options={PAYMENT_MODES}
            />

            {/* Payment details based on mode */}
            {paymentStep === 'details' ? (
              <div style={{ display: 'grid', gap: '10px', padding: '14px', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', background: 'var(--brand-50)' }}>
                {paymentMode === 'CARD' ? (
                  <>
                    <Input id="card-number" label="Card Number" placeholder="1234 5678 9012 3456" required maxLength={19} value={cardDetails.cardNumber} onChange={(e) => setCardDetails((p) => ({ ...p, cardNumber: e.target.value.replace(/[^0-9 ]/g, '') }))} />
                    <Input id="card-name" label="Full Name on Card" required value={cardDetails.fullName} onChange={(e) => setCardDetails((p) => ({ ...p, fullName: e.target.value }))} />
                    <div className="grid grid-2">
                      <Input id="card-expiry" label="Expiry (MM/YY)" placeholder="12/28" required maxLength={5} value={cardDetails.expiry} onChange={(e) => setCardDetails((p) => ({ ...p, expiry: e.target.value }))} />
                      <Input id="card-cvv" type="password" label="CVV" placeholder="***" required maxLength={4} value={cardDetails.cvv} onChange={(e) => setCardDetails((p) => ({ ...p, cvv: e.target.value.replace(/[^0-9]/g, '') }))} />
                    </div>
                  </>
                ) : null}

                {paymentMode === 'UPI' ? (
                  <Input id="upi-id" label="UPI ID" placeholder="yourname@upi" required value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                ) : null}

                {paymentMode === 'NET_BANKING' ? (
                  <>
                    <Input id="bank-holder" label="Account Holder Name" required value={bankDetails.holderName} onChange={(e) => setBankDetails((p) => ({ ...p, holderName: e.target.value }))} />
                    <Input id="bank-account" label="Account Number" required value={bankDetails.accountNumber} onChange={(e) => setBankDetails((p) => ({ ...p, accountNumber: e.target.value.replace(/[^0-9]/g, '') }))} />
                    <Input id="bank-ifsc" label="IFSC Code" placeholder="SBIN0001234" required value={bankDetails.ifsc} onChange={(e) => setBankDetails((p) => ({ ...p, ifsc: e.target.value.toUpperCase() }))} />
                  </>
                ) : null}

                <Button
                  type="button"
                  disabled={!isPaymentDetailsValid()}
                  onClick={() => setPaymentStep('confirm')}
                >
                  Proceed to Payment
                </Button>
              </div>
            ) : null}

            {/* Confirmation step */}
            {paymentStep === 'confirm' ? (
              <div style={{ display: 'grid', gap: '10px', padding: '14px', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', background: '#f0fdf4' }}>
                <h4 style={{ margin: 0, color: '#166534' }}>Confirm Payment</h4>
                <p style={{ fontSize: '0.9rem' }}>
                  <strong>Plan:</strong> {purchasePlan.planName}<br />
                  <strong>Subtotal:</strong> {formatINR(getDiscountedPrice(purchasePlan.price))}<br />
                  <strong>GST (18%):</strong> {formatINR(Math.round(getDiscountedPrice(purchasePlan.price) * 0.18))}<br />
                  <strong>Total:</strong> {formatINR(Math.round(getDiscountedPrice(purchasePlan.price) * 1.18))}<br />
                  <strong>Mode:</strong> {PAYMENT_MODES.find((m) => m.value === paymentMode)?.label}
                </p>
                {!currentPatientQuery.data?.patientId ? (
                  <p style={{ color: 'var(--danger)' }}>You must register as a patient first before purchasing a plan.</p>
                ) : (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <Button variant="secondary" onClick={() => setPaymentStep('details')}>Back</Button>
                    <Button
                      onClick={() =>
                        purchaseMutation.mutate({
                          patientId: currentPatientQuery.data.patientId,
                          planId: purchasePlan.id,
                          paymentMode,
                        })
                      }
                      disabled={purchaseMutation.isPending}
                    >
                      {purchaseMutation.isPending ? 'Processing...' : `Pay ${formatINR(Math.round(getDiscountedPrice(purchasePlan.price) * 1.18))}`}
                    </Button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      {isAdmin ? <Modal open={open} title="Create Health Plan" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: 'grid', gap: '10px' }}>
          <Input id="planName" label="Plan Name" required value={form.planName} onChange={(e) => setForm((prev) => ({ ...prev, planName: e.target.value }))} />
          <Input id="description" label="Description" required value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
          <Input id="price" type="number" label="Price (INR)" required value={form.price} onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))} />
          <Input id="validityDays" type="number" label="Validity Days" required value={form.validityDays} onChange={(e) => setForm((prev) => ({ ...prev, validityDays: e.target.value }))} />
          <Input id="benefitsText" label="Benefits (comma separated)" required value={form.benefitsText} onChange={(e) => setForm((prev) => ({ ...prev, benefitsText: e.target.value }))} />
          <Button type="submit" disabled={createPlanMutation.isPending}>{createPlanMutation.isPending ? 'Saving...' : 'Create Plan'}</Button>
        </form>
      </Modal> : null}

      {isAdmin ? <Modal open={Boolean(deletePlanId)} title="Confirm Health Plan Deletion" onClose={() => setDeletePlanId(null)}>
        <p style={{ marginBottom: '12px' }}>
          Delete health plan ID {deletePlanId}? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="secondary" onClick={() => setDeletePlanId(null)}>
            Cancel
          </Button>
          <Button onClick={() => deletePlanMutation.mutate(deletePlanId)} disabled={deletePlanMutation.isPending}>
            {deletePlanMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </div>
      </Modal> : null}

      {isAdmin ? <Modal open={openUpdate} title="Update Health Plan" onClose={() => setOpenUpdate(false)}>
        <form onSubmit={(e) => { e.preventDefault(); updatePlanMutation.mutate({ id: updateForm.id, planName: updateForm.planName, description: updateForm.description, price: Number(updateForm.price), validityDays: Number(updateForm.validityDays), active: updateForm.active, benefits: updateForm.benefitsText.split(',').map((s) => s.trim()).filter(Boolean) }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="up-planName" label="Plan Name" required value={updateForm.planName} onChange={(e) => setUpdateForm((p) => ({ ...p, planName: e.target.value }))} />
          <Input id="up-description" label="Description" required value={updateForm.description} onChange={(e) => setUpdateForm((p) => ({ ...p, description: e.target.value }))} />
          <Input id="up-price" type="number" label="Price (INR)" required value={updateForm.price} onChange={(e) => setUpdateForm((p) => ({ ...p, price: e.target.value }))} />
          <Input id="up-validityDays" type="number" label="Validity Days" required value={updateForm.validityDays} onChange={(e) => setUpdateForm((p) => ({ ...p, validityDays: e.target.value }))} />
          <Input id="up-benefitsText" label="Benefits (comma separated)" required value={updateForm.benefitsText} onChange={(e) => setUpdateForm((p) => ({ ...p, benefitsText: e.target.value }))} />
          <Select id="up-active" label="Active" value={updateForm.active ? 'true' : 'false'} onChange={(e) => setUpdateForm((p) => ({ ...p, active: e.target.value === 'true' }))} options={[{ value: 'true', label: 'Yes' }, { value: 'false', label: 'No' }]} />
          <Button type="submit" disabled={updatePlanMutation.isPending}>{updatePlanMutation.isPending ? 'Saving...' : 'Update Plan'}</Button>
        </form>
      </Modal> : null}

      {/* Plan Detail Popup */}
      <Modal open={Boolean(planDetail)} title={planDetail?.planName || 'Plan Details'} onClose={() => setPlanDetail(null)}>
        {planDetail ? (
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ textAlign: 'center', padding: '18px', background: 'linear-gradient(135deg, #ecfeff, #cffafe)', borderRadius: '12px', border: '1px solid #a5f3fc' }}>
              <p style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0891b2', margin: 0 }}>{planDetail.planName}</p>
              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0e7490', marginTop: '6px' }}>{formatINR(planDetail.price)}</p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>Valid for {planDetail.validityDays} days</p>
            </div>

            {planDetail.description ? (
              <div style={{ padding: '14px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>Description</h4>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.6 }}>{planDetail.description}</p>
              </div>
            ) : null}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Validity</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>{planDetail.validityDays} days</p>
              </div>
              <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Status</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: planDetail.active ? '#16a34a' : '#dc2626' }}>{planDetail.active ? 'Active' : 'Inactive'}</p>
              </div>
            </div>

            {(planDetail.benefits || []).length > 0 ? (
              <div style={{ padding: '14px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <h4 style={{ margin: '0 0 8px', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>Benefits</h4>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                  {planDetail.benefits.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
            ) : null}

            {!isAdmin && planDetail.active ? (
              <Button onClick={() => { setPlanDetail(null); setPurchasePlan(planDetail) }}>Purchase This Plan</Button>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </section>
  )
}
