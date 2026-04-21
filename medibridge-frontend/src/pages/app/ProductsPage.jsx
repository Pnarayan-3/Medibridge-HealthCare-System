import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Table } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Select'
import { SearchFilter } from '../../components/ui/SearchFilter'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useToast } from '../../components/ui/ToastProvider'
import { useAuth } from '../../hooks/useAuth'
import { API_BASE_URL } from '../../services/apiClient'
import { ShoppingCart, Package, Truck, CheckCircle2, Download, Printer, CreditCard, IndianRupee } from 'lucide-react'
import { downloadHtmlAsPdf, printHtml } from '../../utils/pdfDownload'

const CATEGORIES = [
  { value: '', label: 'Select Category' },
  { value: 'BP Monitor', label: 'BP Monitor' },
  { value: 'Glucometer', label: 'Glucometer' },
  { value: 'Thermometer', label: 'Thermometer' },
  { value: 'Oximeter', label: 'Oximeter' },
  { value: 'Nebulizer', label: 'Nebulizer' },
  { value: 'First Aid', label: 'First Aid' },
  { value: 'Wellness', label: 'Wellness' },
  { value: 'Other', label: 'Other' },
]

const PAYMENT_MODES = [
  { value: 'CARD', label: 'Card' },
  { value: 'UPI', label: 'UPI' },
  { value: 'NET_BANKING', label: 'Net Banking' },
]

const ORDER_STATUS_STEPS = ['PROCESSING', 'SHIPPED', 'DELIVERED']

const formatDateTime = (dt) => {
  if (!dt) return null
  const d = new Date(dt)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
}

const formatINR = (amount) => {
  if (amount == null) return '\u2014'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)
}

const statusBadge = (status) => {
  const map = {
    PROCESSING: { bg: '#fffbeb', color: '#d97706', border: '#fbbf24' },
    SHIPPED: { bg: '#eff6ff', color: '#2563eb', border: '#60a5fa' },
    DELIVERED: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
  }
  const b = map[status] || { bg: '#f1f5f9', color: '#64748b', border: '#cbd5e1' }
  return <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, background: b.bg, color: b.color, border: `1px solid ${b.border}` }}>{status}</span>
}

const buildOrderReceiptHtml = (order) => {
  const fmt = (v) => v != null ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(v) : '\u2014'
  const subtotal = order.totalAmount || 0
  const gst = Math.round(subtotal * 0.18)
  const total = Math.round(subtotal + gst)
  const sc = { SUCCESS: '#16a34a', PENDING: '#d97706', FAILED: '#dc2626' }[order.paymentStatus] || '#64748b'

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/><title>Order Receipt #${order.id} — MediBridge</title>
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
.verification{background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:12px;text-align:center;margin-top:20px;font-size:0.82rem;color:#166534}
.print-footer{text-align:center;margin-top:20px;font-size:0.75rem;color:#94a3b8}
@media print{body{padding:20px;max-width:100%}}
</style></head><body>
<div class="header"><div class="logo"><div class="logo-icon">M</div><div><div class="brand-name">MediBridge</div><div class="brand-sub">Health Store</div></div></div><div class="receipt-id"><strong>Order #${order.id}</strong>${order.orderedAt ? new Date(order.orderedAt).toLocaleString('en-IN') : ''}</div></div>
<div class="amount-banner"><div class="amount">${fmt(total)}</div><div class="status">${order.paymentStatus || 'PENDING'}</div></div>
<div class="info-grid">
<div class="info-box"><h4>Product Details</h4><div class="row"><span class="label">Product</span><span class="val">${order.productName || 'Product #' + order.productId}</span></div><div class="row"><span class="label">Quantity</span><span class="val">${order.quantity}</span></div><div class="row"><span class="label">Unit Price</span><span class="val">${fmt(order.totalAmount / order.quantity)}</span></div><div class="row"><span class="label">Order Status</span><span class="val">${order.orderStatus}</span></div></div>
<div class="info-box"><h4>Shipping Details</h4><div class="row"><span class="label">Address</span><span class="val" style="max-width:180px;text-align:right">${order.shippingAddress}</span></div><div class="row"><span class="label">Contact</span><span class="val">${order.contactPhone}</span></div><div class="row"><span class="label">Patient ID</span><span class="val">${order.patientId}</span></div></div>
</div>
<hr class="divider"/>
<div class="section-title">Payment Details</div>
<div class="detail-row"><span class="label">Subtotal</span><span class="value">${fmt(subtotal)}</span></div>
<div class="detail-row"><span class="label">GST (18%)</span><span class="value">${fmt(gst)}</span></div>
<div class="detail-row"><span class="label">Total Amount Paid</span><span class="value" style="font-weight:800">${fmt(total)}</span></div>
<div class="detail-row"><span class="label">Payment Mode</span><span class="value">${order.paymentMode || '\u2014'}</span></div>
<div class="detail-row"><span class="label">Transaction Ref</span><span class="value" style="font-size:0.82rem;word-break:break-all">${order.transactionRef || '\u2014'}</span></div>
<div class="detail-row"><span class="label">Paid At</span><span class="value">${order.paidAt ? new Date(order.paidAt).toLocaleString('en-IN') : '\u2014'}</span></div>
<hr class="divider"/>
<div class="verification">&#10003; Payment verified by MediBridge Payment Gateway.<br/>Verification Code: MB-ORD-${order.id}-${Date.now().toString(36).toUpperCase()}</div>
<div class="print-footer"><p>Generated on ${new Date().toLocaleString('en-IN')} &bull; MediBridge Healthcare Pvt. Ltd.</p><p>This is a computer-generated receipt and does not require a physical signature.</p></div>
</body></html>`
}

/* ══════════════════════════════════════════════════
   ADMIN — manage products & orders
   ══════════════════════════════════════════════════ */
function AdminProducts() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()

  const [openAdd, setOpenAdd] = useState(false)
  const [openUpdate, setOpenUpdate] = useState(false)
  const [deleteProductId, setDeleteProductId] = useState(null)
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [orderFilter, setOrderFilter] = useState('')
  const [orderSearchField, setOrderSearchField] = useState('all')

  const [form, setForm] = useState({ productName: '', description: '', category: '', price: '', stockQuantity: '', imageBase64: '', imageType: '' })
  const [updateForm, setUpdateForm] = useState({ id: '', productName: '', description: '', category: '', price: '', stockQuantity: '', active: true, imageBase64: '', imageType: '' })

  const productsQuery = useQuery({ queryKey: ['products'], queryFn: healthcareService.getAllProducts })
  const ordersQuery = useQuery({ queryKey: ['product-orders'], queryFn: healthcareService.getAllProductOrders })

  const addMutation = useMutation({
    mutationFn: healthcareService.addProduct,
    onSuccess: () => { pushToast('Product added.'); setOpenAdd(false); setForm({ productName: '', description: '', category: '', price: '', stockQuantity: '', imageBase64: '', imageType: '' }); queryClient.invalidateQueries({ queryKey: ['products'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to add product.')),
  })
  const updateMutation = useMutation({
    mutationFn: healthcareService.updateProduct,
    onSuccess: () => { pushToast('Product updated.'); setOpenUpdate(false); queryClient.invalidateQueries({ queryKey: ['products'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to update product.')),
  })
  const deleteMutation = useMutation({
    mutationFn: healthcareService.deleteProduct,
    onSuccess: () => { pushToast('Product deleted.'); setDeleteProductId(null); queryClient.invalidateQueries({ queryKey: ['products'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to delete product.')),
  })
  const statusMutation = useMutation({
    mutationFn: ({ orderId, status }) => healthcareService.updateProductOrderStatus(orderId, status),
    onSuccess: () => { pushToast('Order status updated.'); queryClient.invalidateQueries({ queryKey: ['product-orders'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to update status.')),
  })
  const handleFileSelect = (e, setter) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { pushToast('Image must be under 5MB.'); return }
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result.split(',')[1]
      setter((prev) => ({ ...prev, imageBase64: base64, imageType: file.type }))
    }
    reader.readAsDataURL(file)
  }

  const products = productsQuery.data || []
  const orders = ordersQuery.data || []

  const productRows = products.map((p) => ({
    id: p.id,
    _name: p.productName,
    image: p.imageBase64 ? <img src={`data:${p.imageType || 'image/png'};base64,${p.imageBase64}`} alt={p.productName} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: '8px' }} /> : <div style={{ width: 48, height: 48, background: '#f1f5f9', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.7rem' }}>No img</div>,
    productName: p.productName,
    category: p.category || '\u2014',
    price: formatINR(p.price),
    stock: p.stockQuantity,
    active: p.active ? 'Yes' : 'No',
    actions: (
      <div style={{ display: 'flex', gap: '6px' }}>
        <Button variant="ghost" onClick={() => { setUpdateForm({ id: p.id, productName: p.productName, description: p.description || '', category: p.category || '', price: p.price, stockQuantity: p.stockQuantity, active: p.active, imageBase64: p.imageBase64 || '', imageType: p.imageType || '' }); setOpenUpdate(true) }}>Edit</Button>
        <Button variant="ghost" onClick={() => setDeleteProductId(p.id)}>Delete</Button>
      </div>
    ),
  }))

  const filteredProducts = filterText
    ? productRows.filter((r) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') return r._name.toLowerCase().includes(term) || String(r.category).toLowerCase().includes(term) || String(r.id).includes(term)
        if (searchField === 'name') return r._name.toLowerCase().includes(term)
        if (searchField === 'category') return String(r.category).toLowerCase().includes(term)
        if (searchField === 'id') return String(r.id).includes(term)
        return true
      })
    : productRows

  const nextStatus = (current) => {
    const idx = ORDER_STATUS_STEPS.indexOf(current)
    return idx < ORDER_STATUS_STEPS.length - 1 ? ORDER_STATUS_STEPS[idx + 1] : null
  }

  const orderRows = orders.map((o) => ({
    id: o.id,
    _productName: o.productName || '',
    patientId: o.patientId,
    productName: o.productName || `Product #${o.productId}`,
    quantity: o.quantity,
    totalAmount: formatINR(o.totalAmount),
    status: statusBadge(o.orderStatus),
    _statusRaw: o.orderStatus,
    orderedAt: formatDateTime(o.orderedAt) || '\u2014',
    actions: (
      <div style={{ display: 'flex', gap: '6px' }}>
        {nextStatus(o.orderStatus) ? (
          <Button variant="secondary" onClick={() => statusMutation.mutate({ orderId: o.id, status: nextStatus(o.orderStatus) })} disabled={statusMutation.isPending}>
            Mark {nextStatus(o.orderStatus)}
          </Button>
        ) : <span style={{ color: '#16a34a', fontWeight: 600, fontSize: '0.85rem' }}>✓ Delivered</span>}
      </div>
    ),
  }))

  const filteredOrders = orderFilter
    ? orderRows.filter((r) => {
        const term = orderFilter.toLowerCase()
        if (orderSearchField === 'all') return r._productName.toLowerCase().includes(term) || String(r.id).includes(term) || String(r.patientId).includes(term)
        if (orderSearchField === 'product') return r._productName.toLowerCase().includes(term)
        if (orderSearchField === 'patientId') return String(r.patientId).includes(term)
        if (orderSearchField === 'id') return String(r.id).includes(term)
        return true
      })
    : orderRows

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Manage Products" subtitle={`${products.length} products in the store.`}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
          <Button onClick={() => setOpenAdd(true)}>Add Product</Button>
        </div>
        {productRows.length > 3 ? (
          <SearchFilter id="admin-product" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
            { key: 'all', label: 'All' },
            { key: 'name', label: 'Name' },
            { key: 'category', label: 'Category' },
            { key: 'id', label: 'ID' },
          ]} />
        ) : null}
        {productsQuery.isLoading ? <p>Loading products...</p> : null}
        {productsQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(productsQuery.error, 'Unable to load products.')}</p> : null}
        {!productsQuery.isLoading && !productsQuery.isError ? (
          <Table columns={[
            { key: 'id', label: 'ID' },
            { key: 'image', label: 'Image' },
            { key: 'productName', label: 'Product' },
            { key: 'category', label: 'Category' },
            { key: 'price', label: 'Price' },
            { key: 'stock', label: 'Stock' },
            { key: 'active', label: 'Active' },
            { key: 'actions', label: 'Actions' },
          ]} rows={filteredProducts} />
        ) : null}
      </Card>

      <Card title="Product Orders" subtitle={`${orders.length} orders placed.`}>
        {orderRows.length > 3 ? (
          <SearchFilter id="admin-order" value={orderFilter} onChange={setOrderFilter} selectedField={orderSearchField} onFieldChange={setOrderSearchField} fields={[
            { key: 'all', label: 'All' },
            { key: 'product', label: 'Product' },
            { key: 'patientId', label: 'Patient ID' },
            { key: 'id', label: 'Order ID' },
          ]} />
        ) : null}
        {ordersQuery.isLoading ? <p>Loading orders...</p> : null}
        {!ordersQuery.isLoading && !ordersQuery.isError ? (
          <Table columns={[
            { key: 'id', label: 'Order ID' },
            { key: 'patientId', label: 'Patient' },
            { key: 'productName', label: 'Product' },
            { key: 'quantity', label: 'Qty' },
            { key: 'totalAmount', label: 'Amount' },
            { key: 'status', label: 'Status' },
            { key: 'orderedAt', label: 'Ordered' },
            { key: 'actions', label: 'Actions' },
          ]} rows={filteredOrders} />
        ) : null}
      </Card>

      {/* Add Product Modal */}
      <Modal open={openAdd} title="Add Product" onClose={() => setOpenAdd(false)}>
        <form onSubmit={(e) => { e.preventDefault(); addMutation.mutate({ ...form, price: Number(form.price), stockQuantity: Number(form.stockQuantity), active: true }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="ap-name" label="Product Name" required value={form.productName} onChange={(e) => setForm((p) => ({ ...p, productName: e.target.value }))} />
          <Input id="ap-desc" label="Description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          <Select id="ap-cat" label="Category" required value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} options={CATEGORIES} />
          <Input id="ap-price" type="number" label="Price (INR)" required value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
          <Input id="ap-stock" type="number" label="Stock Quantity" required value={form.stockQuantity} onChange={(e) => setForm((p) => ({ ...p, stockQuantity: e.target.value }))} />
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px', color: 'var(--text-primary)' }}>Product Image</label>
            <input type="file" accept="image/*" onChange={(e) => handleFileSelect(e, setForm)} />
            {form.imageBase64 ? <img src={`data:${form.imageType};base64,${form.imageBase64}`} alt="preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: '8px', marginTop: '8px' }} /> : null}
          </div>
          <Button type="submit" disabled={addMutation.isPending}>{addMutation.isPending ? 'Saving...' : 'Add Product'}</Button>
        </form>
      </Modal>

      {/* Update Product Modal */}
      <Modal open={openUpdate} title="Update Product" onClose={() => setOpenUpdate(false)}>
        <form onSubmit={(e) => { e.preventDefault(); updateMutation.mutate({ ...updateForm, price: Number(updateForm.price), stockQuantity: Number(updateForm.stockQuantity) }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="up-name" label="Product Name" required value={updateForm.productName} onChange={(e) => setUpdateForm((p) => ({ ...p, productName: e.target.value }))} />
          <Input id="up-desc" label="Description" value={updateForm.description} onChange={(e) => setUpdateForm((p) => ({ ...p, description: e.target.value }))} />
          <Select id="up-cat" label="Category" required value={updateForm.category} onChange={(e) => setUpdateForm((p) => ({ ...p, category: e.target.value }))} options={CATEGORIES} />
          <Input id="up-price" type="number" label="Price (INR)" required value={updateForm.price} onChange={(e) => setUpdateForm((p) => ({ ...p, price: e.target.value }))} />
          <Input id="up-stock" type="number" label="Stock Quantity" required value={updateForm.stockQuantity} onChange={(e) => setUpdateForm((p) => ({ ...p, stockQuantity: e.target.value }))} />
          <Select id="up-active" label="Active" value={updateForm.active ? 'true' : 'false'} onChange={(e) => setUpdateForm((p) => ({ ...p, active: e.target.value === 'true' }))} options={[{ value: 'true', label: 'Yes' }, { value: 'false', label: 'No' }]} />
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px', color: 'var(--text-primary)' }}>Replace Image</label>
            <input type="file" accept="image/*" onChange={(e) => handleFileSelect(e, setUpdateForm)} />
            {updateForm.imageBase64 ? <img src={`data:${updateForm.imageType};base64,${updateForm.imageBase64}`} alt="preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: '8px', marginTop: '8px' }} /> : null}
          </div>
          <Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Saving...' : 'Update Product'}</Button>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal open={Boolean(deleteProductId)} title="Delete Product" onClose={() => setDeleteProductId(null)}>
        <p style={{ marginBottom: '12px' }}>Are you sure you want to delete product ID {deleteProductId}?</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="secondary" onClick={() => setDeleteProductId(null)}>Cancel</Button>
          <Button onClick={() => deleteMutation.mutate(deleteProductId)} disabled={deleteMutation.isPending}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button>
        </div>
      </Modal>
    </section>
  )
}

/* ══════════════════════════════════════════════════
   USER — browse products, purchase, view orders
   ══════════════════════════════════════════════════ */
function UserProducts() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const { user } = useAuth()

  const [productDetail, setProductDetail] = useState(null)
  const [purchaseProduct, setPurchaseProduct] = useState(null)
  const [purchaseStep, setPurchaseStep] = useState('details')
  const [quantity, setQuantity] = useState(1)
  const [shippingAddress, setShippingAddress] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [paymentMode, setPaymentMode] = useState('CARD')
  const [cardDetails, setCardDetails] = useState({ cardNumber: '', fullName: '', cvv: '', expiry: '' })
  const [upiId, setUpiId] = useState('')
  const [bankDetails, setBankDetails] = useState({ accountNumber: '', ifsc: '', holderName: '' })
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [orderFilter, setOrderFilter] = useState('')
  const [orderSearchField, setOrderSearchField] = useState('all')

  const productsQuery = useQuery({ queryKey: ['products'], queryFn: healthcareService.getAllProducts })
  const patientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
  })
  const ordersQuery = useQuery({
    queryKey: ['product-orders', patientQuery.data?.patientId],
    queryFn: () => healthcareService.getProductOrdersByPatientId(patientQuery.data?.patientId),
    enabled: Boolean(patientQuery.data?.patientId),
  })

  const purchaseMutation = useMutation({
    mutationFn: healthcareService.placeProductOrder,
    onSuccess: () => {
      pushToast('Order placed successfully!')
      resetPurchase()
      queryClient.invalidateQueries({ queryKey: ['product-orders'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to place order.')),
  })

  const resetPurchase = () => {
    setPurchaseProduct(null)
    setPurchaseStep('details')
    setQuantity(1)
    setShippingAddress('')
    setContactPhone('')
    setCardDetails({ cardNumber: '', fullName: '', cvv: '', expiry: '' })
    setUpiId('')
    setBankDetails({ accountNumber: '', ifsc: '', holderName: '' })
  }

  const isPaymentValid = () => {
    if (paymentMode === 'CARD') return cardDetails.cardNumber.length >= 12 && cardDetails.fullName && cardDetails.cvv.length >= 3 && cardDetails.expiry
    if (paymentMode === 'UPI') return upiId.includes('@')
    if (paymentMode === 'NET_BANKING') return bankDetails.accountNumber && bankDetails.ifsc && bankDetails.holderName
    return false
  }

  const products = (productsQuery.data || []).filter((p) => p.active)
  const orders = ordersQuery.data || []

  const filteredProducts = filterText
    ? products.filter((p) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') return p.productName.toLowerCase().includes(term) || (p.category || '').toLowerCase().includes(term)
        if (searchField === 'name') return p.productName.toLowerCase().includes(term)
        if (searchField === 'category') return (p.category || '').toLowerCase().includes(term)
        return true
      })
    : products

  const orderRows = orders.map((o) => ({
    id: o.id,
    _productName: o.productName || '',
    productName: o.productName || `Product #${o.productId}`,
    quantity: o.quantity,
    totalAmount: formatINR(o.totalAmount),
    status: o.orderStatus,
    orderedAt: formatDateTime(o.orderedAt) || '\u2014',
    _raw: o,
  }))

  const filteredOrders = orderFilter
    ? orderRows.filter((r) => {
        const term = orderFilter.toLowerCase()
        if (orderSearchField === 'all') return r._productName.toLowerCase().includes(term) || String(r.id).includes(term)
        if (orderSearchField === 'product') return r._productName.toLowerCase().includes(term)
        if (orderSearchField === 'id') return String(r.id).includes(term)
        return true
      })
    : orderRows

  const subtotal = purchaseProduct ? purchaseProduct.price * quantity : 0
  const gst = Math.round(subtotal * 0.18)
  const total = Math.round(subtotal + gst)

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Health Store" subtitle="Browse healthcare products and order what you need.">
        {products.length > 3 ? (
          <SearchFilter id="user-product" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
            { key: 'all', label: 'All' },
            { key: 'name', label: 'Name' },
            { key: 'category', label: 'Category' },
          ]} />
        ) : null}

        {productsQuery.isLoading ? <p>Loading products...</p> : null}
        {!productsQuery.isLoading && !productsQuery.isError ? (
          filteredProducts.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
              {filteredProducts.map((p) => (
                <div key={p.id} onClick={() => setProductDetail(p)} style={{ cursor: 'pointer', border: '1px solid var(--border-soft, #e2e8f0)', borderRadius: '12px', overflow: 'hidden', background: 'var(--card-bg, #fff)', transition: 'box-shadow 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }} onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)'} onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'}>
                  {p.imageBase64 ? (
                    <img src={`data:${p.imageType || 'image/png'};base64,${p.imageBase64}`} alt={p.productName} style={{ width: '100%', height: 160, objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: 160, background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Package size={40} style={{ color: '#93c5fd' }} />
                    </div>
                  )}
                  <div style={{ padding: '12px' }}>
                    <h4 style={{ margin: '0 0 4px', fontSize: '0.95rem' }}>{p.productName}</h4>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.category}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                      <strong style={{ color: 'var(--brand-700, #1d4ed8)' }}>{formatINR(p.price)}</strong>
                      <span style={{ fontSize: '0.75rem', color: p.stockQuantity > 0 ? '#16a34a' : '#dc2626' }}>{p.stockQuantity > 0 ? `${p.stockQuantity} in stock` : 'Out of stock'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : <p style={{ color: 'var(--text-secondary)' }}>No products available.</p>
        ) : null}
      </Card>

      {/* My Orders Section */}
      {orders.length > 0 ? (
        <Card title="My Orders" subtitle={`${orders.length} orders placed.`}>
          {orderRows.length > 3 ? (
            <SearchFilter id="user-orders" value={orderFilter} onChange={setOrderFilter} selectedField={orderSearchField} onFieldChange={setOrderSearchField} fields={[
              { key: 'all', label: 'All' },
              { key: 'product', label: 'Product' },
              { key: 'id', label: 'Order ID' },
            ]} />
          ) : null}
          <div style={{ display: 'grid', gap: '14px' }}>
            {filteredOrders.map((r) => {
              const o = r._raw
              const stepIdx = ORDER_STATUS_STEPS.indexOf(r.status)
              return (
                <div key={r.id} style={{ border: '1px solid var(--border-soft, #e2e8f0)', borderRadius: '12px', padding: '16px', background: 'var(--card-bg, #fff)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div>
                      <strong style={{ fontSize: '1rem' }}>{r.productName}</strong>
                      <span style={{ marginLeft: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>× {r.quantity}</span>
                    </div>
                    <strong style={{ color: 'var(--brand-700)' }}>{r.totalAmount}</strong>
                  </div>

                  {/* Status tracker */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0', marginBottom: '12px' }}>
                    {ORDER_STATUS_STEPS.map((step, i) => {
                      const done = i <= stepIdx
                      const icon = step === 'PROCESSING' ? <Package size={16} /> : step === 'SHIPPED' ? <Truck size={16} /> : <CheckCircle2 size={16} />
                      const ts = step === 'PROCESSING' ? formatDateTime(o.orderedAt) : step === 'SHIPPED' ? formatDateTime(o.shippedAt) : formatDateTime(o.deliveredAt)
                      return (
                        <div key={step} style={{ display: 'flex', alignItems: 'flex-start', flex: 1 }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: '64px' }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? '#1d4ed8' : '#e2e8f0', color: done ? '#fff' : '#94a3b8', transition: 'all 0.3s' }}>
                              {icon}
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: done ? '#1d4ed8' : '#94a3b8' }}>{step}</span>
                            {done && ts ? <span style={{ fontSize: '0.62rem', color: '#64748b', textAlign: 'center', lineHeight: '1.2' }}>{ts}</span> : <span style={{ fontSize: '0.62rem', color: 'transparent' }}>&nbsp;</span>}
                          </div>
                          {i < ORDER_STATUS_STEPS.length - 1 ? (
                            <div style={{ flex: 1, height: 3, background: i < stepIdx ? '#1d4ed8' : '#e2e8f0', borderRadius: 2, margin: '14px 4px 0' }} />
                          ) : null}
                        </div>
                      )
                    })}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <span>Order #{r.id} &bull; {formatDateTime(o.orderedAt) || r.orderedAt}</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button title="Download Receipt" onClick={() => { const html = buildOrderReceiptHtml(o); downloadHtmlAsPdf(html, `order-receipt-${o.id}.pdf`) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-600, #2563eb)', padding: '4px' }}><Download size={16} /></button>
                      <button title="Print Receipt" onClick={() => { const html = buildOrderReceiptHtml(o); printHtml(html) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-600, #2563eb)', padding: '4px' }}><Printer size={16} /></button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      ) : null}

      {/* Product Detail Popup */}
      <Modal open={Boolean(productDetail)} title="Product Details" onClose={() => setProductDetail(null)}>
        {productDetail ? (
          <div style={{ display: 'grid', gap: '14px' }}>
            {productDetail.imageBase64 ? (
              <img src={`data:${productDetail.imageType || 'image/png'};base64,${productDetail.imageBase64}`} alt={productDetail.productName} style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: '10px' }} />
            ) : null}
            <h3 style={{ margin: 0 }}>{productDetail.productName}</h3>
            {productDetail.description ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>{productDetail.description}</p> : null}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.9rem' }}>
              <div><span style={{ color: 'var(--text-muted)' }}>Category:</span> <strong>{productDetail.category}</strong></div>
              <div><span style={{ color: 'var(--text-muted)' }}>Price:</span> <strong style={{ color: 'var(--brand-700)' }}>{formatINR(productDetail.price)}</strong></div>
              <div><span style={{ color: 'var(--text-muted)' }}>Stock:</span> <strong style={{ color: productDetail.stockQuantity > 0 ? '#16a34a' : '#dc2626' }}>{productDetail.stockQuantity > 0 ? `${productDetail.stockQuantity} available` : 'Out of stock'}</strong></div>
            </div>
            {productDetail.stockQuantity > 0 ? (
              <Button onClick={() => { setPurchaseProduct(productDetail); setProductDetail(null) }}>Buy Now</Button>
            ) : null}
          </div>
        ) : null}
      </Modal>

      {/* Purchase Flow Modal */}
      <Modal open={Boolean(purchaseProduct)} title="Purchase Product" onClose={resetPurchase}>
        {purchaseProduct ? (
          <div style={{ display: 'grid', gap: '14px' }}>
            <Card title={purchaseProduct.productName} subtitle={purchaseProduct.category}>
              <p><strong>Price:</strong> {formatINR(purchaseProduct.price)}</p>
            </Card>

            {purchaseStep === 'details' ? (
              <div style={{ display: 'grid', gap: '10px' }}>
                <Input id="po-qty" type="number" label="Quantity" required min={1} max={purchaseProduct.stockQuantity} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(purchaseProduct.stockQuantity, Number(e.target.value))))} />
                <Input id="po-addr" label="Shipping Address" required value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} />
                <Input id="po-phone" label="Contact Phone" required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />

                <Select id="po-mode" label="Payment Mode" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} options={PAYMENT_MODES} />

                {paymentMode === 'CARD' ? (
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <Input id="po-card" label="Card Number" required value={cardDetails.cardNumber} onChange={(e) => setCardDetails((p) => ({ ...p, cardNumber: e.target.value }))} />
                    <Input id="po-name" label="Full Name" required value={cardDetails.fullName} onChange={(e) => setCardDetails((p) => ({ ...p, fullName: e.target.value }))} />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <Input id="po-cvv" label="CVV" type="password" placeholder="•••" required maxLength={4} value={cardDetails.cvv} onChange={(e) => setCardDetails((p) => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))} />
                      <Input id="po-exp" label="Expiry" required placeholder="MM/YY" value={cardDetails.expiry} onChange={(e) => setCardDetails((p) => ({ ...p, expiry: e.target.value }))} />
                    </div>
                  </div>
                ) : null}
                {paymentMode === 'UPI' ? <Input id="po-upi" label="UPI ID" required placeholder="yourname@upi" value={upiId} onChange={(e) => setUpiId(e.target.value)} /> : null}
                {paymentMode === 'NET_BANKING' ? (
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <Input id="po-acc" label="Account Number" required value={bankDetails.accountNumber} onChange={(e) => setBankDetails((p) => ({ ...p, accountNumber: e.target.value }))} />
                    <Input id="po-ifsc" label="IFSC Code" required value={bankDetails.ifsc} onChange={(e) => setBankDetails((p) => ({ ...p, ifsc: e.target.value }))} />
                    <Input id="po-holder" label="Account Holder" required value={bankDetails.holderName} onChange={(e) => setBankDetails((p) => ({ ...p, holderName: e.target.value }))} />
                  </div>
                ) : null}

                {/* Tax breakdown */}
                <Card>
                  <div style={{ display: 'grid', gap: '6px', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Subtotal ({quantity} × {formatINR(purchaseProduct.price)})</span><strong>{formatINR(subtotal)}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>GST (18%)</span><strong>{formatINR(gst)}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1.5px dashed var(--border-soft)', paddingTop: '6px' }}><span style={{ fontWeight: 700 }}>Total</span><strong style={{ color: 'var(--brand-700)', fontSize: '1.1rem' }}>{formatINR(total)}</strong></div>
                  </div>
                </Card>

                <Button disabled={!shippingAddress || !contactPhone || !isPaymentValid()} onClick={() => setPurchaseStep('confirm')}>Proceed to Confirm</Button>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                <Card>
                  <div style={{ display: 'grid', gap: '6px', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Product</span><strong>{purchaseProduct.productName}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Quantity</span><strong>{quantity}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Ship To</span><strong style={{ maxWidth: 200, textAlign: 'right' }}>{shippingAddress}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Contact</span><strong>{contactPhone}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Payment</span><strong>{paymentMode}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1.5px dashed var(--border-soft)', paddingTop: '6px' }}><span style={{ fontWeight: 700 }}>Total</span><strong style={{ color: 'var(--brand-700)', fontSize: '1.1rem' }}>{formatINR(total)}</strong></div>
                  </div>
                </Card>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <Button variant="secondary" onClick={() => setPurchaseStep('details')}>Back</Button>
                  <Button onClick={() => {
                    const patientId = patientQuery.data?.patientId
                    if (!patientId) { pushToast('Please register as a patient first.'); return }
                    purchaseMutation.mutate({ patientId, productId: purchaseProduct.id, quantity, shippingAddress, contactPhone, paymentMode })
                  }} disabled={purchaseMutation.isPending} style={{ flex: 1 }}>
                    {purchaseMutation.isPending ? 'Processing...' : `Pay ${formatINR(total)}`}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </section>
  )
}

export function ProductsPage() {
  const { role } = useAuth()
  return role === 'ADMIN' ? <AdminProducts /> : <UserProducts />
}
