import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { Table } from '../../components/ui/Table'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Select'
import { Skeleton } from '../../components/ui/Skeleton'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useToast } from '../../components/ui/ToastProvider'
import { useAuth } from '../../hooks/useAuth'
import { SearchFilter } from '../../components/ui/SearchFilter'

export function DiagnosticsPage() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const { role, user } = useAuth()
  const isAdmin = role === 'ADMIN'

  // ── Center modals ──
  const [openAddCenter, setOpenAddCenter] = useState(false)
  const [openUpdateCenter, setOpenUpdateCenter] = useState(false)
  const [deleteCenterId, setDeleteCenterId] = useState(null)
  const [centerForm, setCenterForm] = useState({ name: '', contactNo: '', address: '', contactEmail: '', servicesText: '' })
  const [centerUpdateForm, setCenterUpdateForm] = useState({ id: '', name: '', contactNo: '', address: '', contactEmail: '', servicesText: '', testIdsText: '' })

  // ── Test modals ──
  const [openAddTest, setOpenAddTest] = useState(false)
  const [openUpdateTest, setOpenUpdateTest] = useState(false)
  const [deleteTestId, setDeleteTestId] = useState(null)
  const [testForm, setTestForm] = useState({ testName: '', testPrice: '', normalValue: '', units: '', description: '', selectedCenterIds: [] })
  const [testUpdateForm, setTestUpdateForm] = useState({ id: '', testName: '', testPrice: '', normalValue: '', units: '', description: '', selectedCenterIds: [] })

  // ── Search filters ──
  const [centerFilter, setCenterFilter] = useState('')
  const [centerSearchField, setCenterSearchField] = useState('all')
  const [testFilter, setTestFilter] = useState('')
  const [testSearchField, setTestSearchField] = useState('all')
  const [testDetail, setTestDetail] = useState(null)
  const [centerDetail, setCenterDetail] = useState(null)

  // ── Queries ──
  const centersQuery = useQuery({ queryKey: ['centers'], queryFn: healthcareService.getAllCenters })
  const testsQuery = useQuery({ queryKey: ['tests'], queryFn: healthcareService.getAllTests })
  const appointmentsQuery = useQuery({
    queryKey: ['appointments', user?.username],
    queryFn: () => healthcareService.getAppointmentsByUsername(user?.username || ''),
    enabled: Boolean(user?.username) && !isAdmin,
  })

  // ── Center mutations ──
  const addCenterMutation = useMutation({
    mutationFn: (payload) => healthcareService.addCenter(payload),
    onSuccess: () => { pushToast('Center added.'); setOpenAddCenter(false); setCenterForm({ name: '', contactNo: '', address: '', contactEmail: '', servicesText: '' }); queryClient.invalidateQueries({ queryKey: ['centers'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to add center.')),
  })
  const updateCenterMutation = useMutation({
    mutationFn: (payload) => healthcareService.updateCenter(payload),
    onSuccess: () => { pushToast('Center updated.'); setOpenUpdateCenter(false); queryClient.invalidateQueries({ queryKey: ['centers'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to update center.')),
  })
  const deleteCenterMutation = useMutation({
    mutationFn: (id) => healthcareService.deleteCenter(id),
    onSuccess: () => { pushToast('Center deleted.'); setDeleteCenterId(null); queryClient.invalidateQueries({ queryKey: ['centers'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to delete center.')),
  })

  // ── Test mutations ──
  const addTestMutation = useMutation({
    mutationFn: (payload) => healthcareService.addTest(payload),
    onSuccess: () => { pushToast('Test added.'); setOpenAddTest(false); setTestForm({ testName: '', testPrice: '', normalValue: '', units: '', description: '', selectedCenterIds: [] }); queryClient.invalidateQueries({ queryKey: ['tests'] }); queryClient.invalidateQueries({ queryKey: ['centers'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to add test.')),
  })
  const updateTestMutation = useMutation({
    mutationFn: (payload) => healthcareService.updateTest(payload),
    onSuccess: () => { pushToast('Test updated.'); setOpenUpdateTest(false); queryClient.invalidateQueries({ queryKey: ['tests'] }); queryClient.invalidateQueries({ queryKey: ['centers'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to update test.')),
  })
  const deleteTestMutation = useMutation({
    mutationFn: (id) => healthcareService.deleteTest(id),
    onSuccess: () => { pushToast('Test deleted.'); setDeleteTestId(null); queryClient.invalidateQueries({ queryKey: ['tests'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to delete test.')),
  })

  const isLoading = centersQuery.isLoading || testsQuery.isLoading
  const isError = centersQuery.isError || testsQuery.isError
  const error = centersQuery.error || testsQuery.error

  const testIdNameMap = new Map((testsQuery.data || []).map((t) => [t.id, t.testName]))
  const centerIdNameMap = new Map((centersQuery.data || []).map((c) => [c.id, c.name]))

  const centerRows = (centersQuery.data || []).map((center) => ({
    id: center.id,
    name: (
      <button onClick={() => setCenterDetail(center)} style={{ background: 'none', border: 'none', color: 'var(--brand-600, #2563eb)', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit', padding: 0, textDecoration: 'underline' }}>
        {center.name}
      </button>
    ),
    _name: center.name,
    contact: center.contactNo,
    email: center.contactEmail,
    address: center.address,
    services: (center.servicesOffered || []).join(', '),
    tests: (center.testIds || []).map((tid) => testIdNameMap.get(tid) || `Test ${tid}`).join(', ') || '\u2014',
    ...(isAdmin ? {
      actions: (
        <div style={{ display: 'flex', gap: '6px' }}>
          <Button variant="ghost" onClick={() => { setCenterUpdateForm({ id: center.id, name: center.name, contactNo: center.contactNo, address: center.address, contactEmail: center.contactEmail, servicesText: (center.servicesOffered || []).join(', '), testIdsText: (center.testIds || []).join(', ') }); setOpenUpdateCenter(true) }}>Edit</Button>
          <Button variant="ghost" onClick={() => setDeleteCenterId(center.id)}>Delete</Button>
        </div>
      ),
    } : {}),
  }))

  const testRows = (testsQuery.data || []).map((test) => ({
    id: test.id,
    _testName: test.testName,
    testName: (
      <button onClick={() => setTestDetail(test)} style={{ background: 'none', border: 'none', color: 'var(--brand-600, #2563eb)', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit', padding: 0, textDecoration: 'underline' }}>
        {test.testName}
      </button>
    ),
    testPrice: `\u20B9${test.testPrice}`,
    units: test.units,
    normalValue: test.normalValue,
    centers: (test.centerIds || []).map((cid) => centerIdNameMap.get(cid) || `Center ${cid}`).join(', ') || '\u2014',
    ...(isAdmin ? {
      actions: (
        <div style={{ display: 'flex', gap: '6px' }}>
          <Button variant="ghost" onClick={() => { setTestUpdateForm({ id: test.id, testName: test.testName, testPrice: test.testPrice, normalValue: test.normalValue, units: test.units, description: test.description || '', selectedCenterIds: (test.centerIds || []).map(String) }); setOpenUpdateTest(true) }}>Edit</Button>
          <Button variant="ghost" onClick={() => setDeleteTestId(test.id)}>Delete</Button>
        </div>
      ),
    } : {}),
  }))

  // Journey data — only for users
  const approvedAppointments = !isAdmin ? (appointmentsQuery.data || []).filter((a) => a.approvalStatus === 'APPROVED') : []
  const centerMap = new Map((centersQuery.data || []).map((c) => [c.id, c.name]))
  const visitedCenterIds = new Set(approvedAppointments.map((i) => i.centerId).filter(Boolean))
  const performedTestIds = new Set(approvedAppointments.flatMap((i) => i.testIds || []).filter(Boolean))
  const visitedCentersRows = Array.from(visitedCenterIds).map((id) => ({ centerId: id, centerName: centerMap.get(id) || `Center ${id}` }))
  const performedTestsRows = Array.from(performedTestIds).map((id) => {
    const f = (testsQuery.data || []).find((t) => t.id === id)
    // Find the appointment(s) where this test was performed to get the center
    const appt = approvedAppointments.find((a) => (a.testIds || []).includes(id))
    const cName = appt ? (centerMap.get(appt.centerId) || `Center #${appt.centerId}`) : '\u2014'
    return { testId: id, testName: f?.testName || `Test ${id}`, centerName: cName }
  })

  const centerCheckboxOptions = (centersQuery.data || []).map((c) => ({ id: String(c.id), label: c.name }))

  const filteredCenterRows = centerFilter
    ? centerRows.filter((r) => {
        const term = centerFilter.toLowerCase()
        if (centerSearchField === 'all') return String(r._name).toLowerCase().includes(term) || String(r.address).toLowerCase().includes(term) || String(r.services).toLowerCase().includes(term) || String(r.tests).toLowerCase().includes(term) || String(r.id).includes(term)
        if (centerSearchField === 'name') return String(r._name).toLowerCase().includes(term)
        if (centerSearchField === 'address') return String(r.address).toLowerCase().includes(term)
        if (centerSearchField === 'services') return String(r.services).toLowerCase().includes(term)
        if (centerSearchField === 'tests') return String(r.tests).toLowerCase().includes(term)
        if (centerSearchField === 'id') return String(r.id).includes(term)
        return true
      })
    : centerRows

  const filteredTestRows = testFilter
    ? testRows.filter((r) => {
        const term = testFilter.toLowerCase()
        if (testSearchField === 'all') return String(r._testName).toLowerCase().includes(term) || String(r.centers).toLowerCase().includes(term) || String(r.id).includes(term)
        if (testSearchField === 'name') return String(r._testName).toLowerCase().includes(term)
        if (testSearchField === 'center') return String(r.centers).toLowerCase().includes(term)
        if (testSearchField === 'id') return String(r.id).includes(term)
        return true
      })
    : testRows

  const handleToggleCenter = (centerId) => {
    setTestForm((prev) => ({
      ...prev,
      selectedCenterIds: prev.selectedCenterIds.includes(centerId)
        ? prev.selectedCenterIds.filter((id) => id !== centerId)
        : [...prev.selectedCenterIds, centerId],
    }))
  }

  const handleToggleUpdateCenter = (centerId) => {
    setTestUpdateForm((prev) => ({
      ...prev,
      selectedCenterIds: prev.selectedCenterIds.includes(centerId)
        ? prev.selectedCenterIds.filter((id) => id !== centerId)
        : [...prev.selectedCenterIds, centerId],
    }))
  }

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Diagnostic Centers" subtitle="View and manage centers and their associated tests. Click on a center to view details.">
        {isAdmin ? (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <Button onClick={() => setOpenAddCenter(true)}>Add Center</Button>
          </div>
        ) : null}
        {!isLoading && centerRows.length > 3 ? (
          <SearchFilter id="center" value={centerFilter} onChange={setCenterFilter} selectedField={centerSearchField} onFieldChange={setCenterSearchField} fields={[
            { key: 'all', label: 'All' },
            { key: 'name', label: 'Name' },
            { key: 'address', label: 'Address' },
            { key: 'services', label: 'Services' },
            { key: 'tests', label: 'Tests' },
            { key: 'id', label: 'ID' },
          ]} />
        ) : null}
        {isLoading ? <Skeleton height={140} /> : null}
        {isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(error, 'Unable to load diagnostics data.')}</p> : null}
        {!isLoading && !isError ? (
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'name', label: 'Center' },
              { key: 'contact', label: 'Contact' },
              { key: 'email', label: 'Email' },
              { key: 'address', label: 'Address' },
              { key: 'services', label: 'Services' },
              { key: 'tests', label: 'Tests Available' },
              ...(isAdmin ? [{ key: 'actions', label: 'Actions' }] : []),
            ]}
            rows={filteredCenterRows}
          />
        ) : null}
      </Card>

      <Card title="Available Tests" subtitle="View and manage all diagnostic tests across centers. Click on a test to view more details.">
        {isAdmin ? (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <Button onClick={() => setOpenAddTest(true)}>Add Test</Button>
          </div>
        ) : null}
        {!isLoading && testRows.length > 3 ? (
          <SearchFilter id="test" value={testFilter} onChange={setTestFilter} selectedField={testSearchField} onFieldChange={setTestSearchField} fields={[
            { key: 'all', label: 'All' },
            { key: 'name', label: 'Test Name' },
            { key: 'center', label: 'Center' },
            { key: 'id', label: 'ID' },
          ]} />
        ) : null}
        {isLoading ? <Skeleton height={140} /> : null}
        {!isLoading && !isError ? (
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'testName', label: 'Test' },
              { key: 'testPrice', label: 'Price (INR)' },
              { key: 'units', label: 'Units' },
              { key: 'normalValue', label: 'Normal Value' },
              { key: 'centers', label: 'Available At' },
              ...(isAdmin ? [{ key: 'actions', label: 'Actions' }] : []),
            ]}
            rows={filteredTestRows}
          />
        ) : null}
      </Card>

      {!isAdmin ? (
        <Card title="Your Diagnostic Journey" subtitle="Track your visits, tests, and healthcare activity in one place.">
          <div className="grid grid-2">
            <div>
              <p style={{ marginBottom: '8px' }}>Previously Visited Centers</p>
              <Table columns={[{ key: 'centerId', label: 'ID' }, { key: 'centerName', label: 'Center' }]} rows={visitedCentersRows} />
            </div>
            <div>
              <p style={{ marginBottom: '8px' }}>Performed Tests</p>
              <Table columns={[{ key: 'testId', label: 'ID' }, { key: 'testName', label: 'Test' }, { key: 'centerName', label: 'Center' }]} rows={performedTestsRows} />
            </div>
          </div>
        </Card>
      ) : null}

      {/* Add Center — only services, no test IDs */}
      {isAdmin ? <Modal open={openAddCenter} title="Add Diagnostic Center" onClose={() => setOpenAddCenter(false)}>
        <form onSubmit={(e) => { e.preventDefault(); addCenterMutation.mutate({ name: centerForm.name, contactNo: centerForm.contactNo, address: centerForm.address, contactEmail: centerForm.contactEmail, servicesOffered: centerForm.servicesText.split(',').map((s) => s.trim()).filter(Boolean) }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="c-name" label="Name" required value={centerForm.name} onChange={(e) => setCenterForm((p) => ({ ...p, name: e.target.value }))} />
          <Input id="c-contact" label="Contact No" required value={centerForm.contactNo} onChange={(e) => setCenterForm((p) => ({ ...p, contactNo: e.target.value }))} />
          <Input id="c-address" label="Address" required value={centerForm.address} onChange={(e) => setCenterForm((p) => ({ ...p, address: e.target.value }))} />
          <Input id="c-email" type="email" label="Email" required value={centerForm.contactEmail} onChange={(e) => setCenterForm((p) => ({ ...p, contactEmail: e.target.value }))} />
          <Input id="c-services" label="Services (comma separated)" required value={centerForm.servicesText} onChange={(e) => setCenterForm((p) => ({ ...p, servicesText: e.target.value }))} />
          <Button type="submit" disabled={addCenterMutation.isPending}>{addCenterMutation.isPending ? 'Saving...' : 'Add Center'}</Button>
        </form>
      </Modal> : null}

      {isAdmin ? <Modal open={openUpdateCenter} title="Update Diagnostic Center" onClose={() => setOpenUpdateCenter(false)}>
        <form onSubmit={(e) => { e.preventDefault(); updateCenterMutation.mutate({ id: Number(centerUpdateForm.id), name: centerUpdateForm.name, contactNo: centerUpdateForm.contactNo, address: centerUpdateForm.address, contactEmail: centerUpdateForm.contactEmail, servicesOffered: centerUpdateForm.servicesText.split(',').map((s) => s.trim()).filter(Boolean), testIds: centerUpdateForm.testIdsText ? centerUpdateForm.testIdsText.split(',').map((s) => Number(s.trim())).filter(Boolean) : [] }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="cu-id" type="number" label="Center ID" required readOnly value={centerUpdateForm.id} />
          <Input id="cu-name" label="Name" required value={centerUpdateForm.name} onChange={(e) => setCenterUpdateForm((p) => ({ ...p, name: e.target.value }))} />
          <Input id="cu-contact" label="Contact No" required value={centerUpdateForm.contactNo} onChange={(e) => setCenterUpdateForm((p) => ({ ...p, contactNo: e.target.value }))} />
          <Input id="cu-address" label="Address" required value={centerUpdateForm.address} onChange={(e) => setCenterUpdateForm((p) => ({ ...p, address: e.target.value }))} />
          <Input id="cu-email" type="email" label="Email" required value={centerUpdateForm.contactEmail} onChange={(e) => setCenterUpdateForm((p) => ({ ...p, contactEmail: e.target.value }))} />
          <Input id="cu-services" label="Services (comma separated)" required value={centerUpdateForm.servicesText} onChange={(e) => setCenterUpdateForm((p) => ({ ...p, servicesText: e.target.value }))} />
          <Input id="cu-testids" label="Test IDs (comma separated)" value={centerUpdateForm.testIdsText} onChange={(e) => setCenterUpdateForm((p) => ({ ...p, testIdsText: e.target.value }))} />
          <Button type="submit" disabled={updateCenterMutation.isPending}>{updateCenterMutation.isPending ? 'Saving...' : 'Update Center'}</Button>
        </form>
      </Modal> : null}

      {isAdmin ? <Modal open={Boolean(deleteCenterId)} title="Confirm Center Deletion" onClose={() => setDeleteCenterId(null)}>
        <p style={{ marginBottom: '12px' }}>Delete center ID {deleteCenterId}? This cannot be undone.</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="secondary" onClick={() => setDeleteCenterId(null)}>Cancel</Button>
          <Button onClick={() => deleteCenterMutation.mutate(deleteCenterId)} disabled={deleteCenterMutation.isPending}>{deleteCenterMutation.isPending ? 'Deleting...' : 'Confirm Delete'}</Button>
        </div>
      </Modal> : null}

      {/* Add Test — with center name checkboxes */}
      {isAdmin ? <Modal open={openAddTest} title="Add Diagnostic Test" onClose={() => setOpenAddTest(false)}>
        <form onSubmit={(e) => { e.preventDefault(); addTestMutation.mutate({ testName: testForm.testName, testPrice: Number(testForm.testPrice), normalValue: testForm.normalValue, units: testForm.units, description: testForm.description, centerIds: testForm.selectedCenterIds.map(Number) }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="t-name" label="Test Name" required value={testForm.testName} onChange={(e) => setTestForm((p) => ({ ...p, testName: e.target.value }))} />
          <Input id="t-price" type="number" step="0.01" label="Price (INR)" required value={testForm.testPrice} onChange={(e) => setTestForm((p) => ({ ...p, testPrice: e.target.value }))} />
          <Input id="t-normal" label="Normal Value" required value={testForm.normalValue} onChange={(e) => setTestForm((p) => ({ ...p, normalValue: e.target.value }))} />
          <Input id="t-units" label="Units" required value={testForm.units} onChange={(e) => setTestForm((p) => ({ ...p, units: e.target.value }))} />
          <div className="ui-field">
            <label className="ui-label" htmlFor="t-desc">Description</label>
            <textarea id="t-desc" value={testForm.description} onChange={(e) => setTestForm((p) => ({ ...p, description: e.target.value }))} rows={3} style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-soft)', fontFamily: 'inherit', fontSize: '0.9rem', resize: 'vertical', background: 'var(--surface, #fff)', color: 'var(--text-primary)' }} placeholder="Brief description of the test..." />
          </div>
          <div className="ui-field">
            <label className="ui-label">Available At (select centers)</label>
            <div style={{ display: 'grid', gap: '6px', maxHeight: '160px', overflowY: 'auto', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', padding: '10px' }}>
              {centerCheckboxOptions.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No centers available. Add a center first.</p> : null}
              {centerCheckboxOptions.map((opt) => (
                <label key={opt.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={testForm.selectedCenterIds.includes(opt.id)} onChange={() => handleToggleCenter(opt.id)} />
                  {opt.label}
                </label>
              ))}
            </div>
            {testForm.selectedCenterIds.length > 0 ? (
              <small style={{ color: 'var(--brand-600)', marginTop: '4px' }}>{testForm.selectedCenterIds.length} center(s) selected</small>
            ) : null}
          </div>
          <Button type="submit" disabled={addTestMutation.isPending}>{addTestMutation.isPending ? 'Saving...' : 'Add Test'}</Button>
        </form>
      </Modal> : null}

      {isAdmin ? <Modal open={openUpdateTest} title="Update Diagnostic Test" onClose={() => setOpenUpdateTest(false)}>
        <form onSubmit={(e) => { e.preventDefault(); updateTestMutation.mutate({ id: Number(testUpdateForm.id), testName: testUpdateForm.testName, testPrice: Number(testUpdateForm.testPrice), normalValue: testUpdateForm.normalValue, units: testUpdateForm.units, description: testUpdateForm.description, centerIds: testUpdateForm.selectedCenterIds.map(Number) }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="tu-id" type="number" label="Test ID" required readOnly value={testUpdateForm.id} />
          <Input id="tu-name" label="Test Name" required value={testUpdateForm.testName} onChange={(e) => setTestUpdateForm((p) => ({ ...p, testName: e.target.value }))} />
          <Input id="tu-price" type="number" step="0.01" label="Price (INR)" required value={testUpdateForm.testPrice} onChange={(e) => setTestUpdateForm((p) => ({ ...p, testPrice: e.target.value }))} />
          <Input id="tu-normal" label="Normal Value" required value={testUpdateForm.normalValue} onChange={(e) => setTestUpdateForm((p) => ({ ...p, normalValue: e.target.value }))} />
          <Input id="tu-units" label="Units" required value={testUpdateForm.units} onChange={(e) => setTestUpdateForm((p) => ({ ...p, units: e.target.value }))} />
          <div className="ui-field">
            <label className="ui-label" htmlFor="tu-desc">Description</label>
            <textarea id="tu-desc" value={testUpdateForm.description} onChange={(e) => setTestUpdateForm((p) => ({ ...p, description: e.target.value }))} rows={3} style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-soft)', fontFamily: 'inherit', fontSize: '0.9rem', resize: 'vertical', background: 'var(--surface, #fff)', color: 'var(--text-primary)' }} placeholder="Brief description of the test..." />
          </div>
          <div className="ui-field">
            <label className="ui-label">Available At (select centers)</label>
            <div style={{ display: 'grid', gap: '6px', maxHeight: '160px', overflowY: 'auto', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', padding: '10px' }}>
              {centerCheckboxOptions.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No centers available.</p> : null}
              {centerCheckboxOptions.map((opt) => (
                <label key={opt.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={testUpdateForm.selectedCenterIds.includes(opt.id)} onChange={() => handleToggleUpdateCenter(opt.id)} />
                  {opt.label}
                </label>
              ))}
            </div>
            {testUpdateForm.selectedCenterIds.length > 0 ? (
              <small style={{ color: 'var(--brand-600)', marginTop: '4px' }}>{testUpdateForm.selectedCenterIds.length} center(s) selected</small>
            ) : null}
          </div>
          <Button type="submit" disabled={updateTestMutation.isPending}>{updateTestMutation.isPending ? 'Saving...' : 'Update Test'}</Button>
        </form>
      </Modal> : null}

      {isAdmin ? <Modal open={Boolean(deleteTestId)} title="Confirm Test Deletion" onClose={() => setDeleteTestId(null)}>
        <p style={{ marginBottom: '12px' }}>Delete test ID {deleteTestId}? This cannot be undone.</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="secondary" onClick={() => setDeleteTestId(null)}>Cancel</Button>
          <Button onClick={() => deleteTestMutation.mutate(deleteTestId)} disabled={deleteTestMutation.isPending}>{deleteTestMutation.isPending ? 'Deleting...' : 'Confirm Delete'}</Button>
        </div>
      </Modal> : null}

      {/* Test Detail Popup */}
      <Modal open={Boolean(testDetail)} title={testDetail?.testName || 'Test Details'} onClose={() => setTestDetail(null)}>
        {testDetail ? (
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ textAlign: 'center', padding: '18px', background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
              <p style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1d4ed8', margin: 0 }}>{testDetail.testName}</p>
              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0369a1', marginTop: '6px' }}>₹{testDetail.testPrice}</p>
            </div>

            {testDetail.description ? (
              <div style={{ padding: '14px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>Description</h4>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.6 }}>{testDetail.description}</p>
              </div>
            ) : null}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Normal Range</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>{testDetail.normalValue || '—'}</p>
              </div>
              <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Units</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>{testDetail.units || '—'}</p>
              </div>
            </div>

            <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Available At</p>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {(testDetail.centerIds || []).map((cid) => centerIdNameMap.get(cid) || `Center ${cid}`).join(', ') || 'No centers linked'}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Center Detail Popup */}
      <Modal open={Boolean(centerDetail)} title={centerDetail?.name || 'Center Details'} onClose={() => setCenterDetail(null)}>
        {centerDetail ? (
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ textAlign: 'center', padding: '18px', background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', borderRadius: '12px', border: '1px solid #a7f3d0' }}>
              <p style={{ fontSize: '1.3rem', fontWeight: 800, color: '#065f46', margin: 0 }}>{centerDetail.name}</p>
              <p style={{ fontSize: '0.88rem', color: '#047857', marginTop: '6px' }}>ID: {centerDetail.id}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Contact</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>{centerDetail.contactNo || '—'}</p>
              </div>
              <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Email</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', wordBreak: 'break-all' }}>{centerDetail.contactEmail || '—'}</p>
              </div>
            </div>

            <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Address</p>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{centerDetail.address || '—'}</p>
            </div>

            <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Services Offered</p>
              {(centerDetail.servicesOffered || []).length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {centerDetail.servicesOffered.map((s, i) => (
                    <span key={i} style={{ padding: '4px 10px', borderRadius: '20px', background: '#ecfdf5', color: '#065f46', fontSize: '0.82rem', fontWeight: 600, border: '1px solid #a7f3d0' }}>{s}</span>
                  ))}
                </div>
              ) : <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>No services listed</p>}
            </div>

            <div style={{ padding: '12px', background: 'var(--surface, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-soft, #e2e8f0)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Tests Available</p>
              {(centerDetail.testIds || []).length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {centerDetail.testIds.map((tid) => (
                    <span key={tid} style={{ padding: '4px 10px', borderRadius: '20px', background: '#eff6ff', color: '#1d4ed8', fontSize: '0.82rem', fontWeight: 600, border: '1px solid #bfdbfe' }}>{testIdNameMap.get(tid) || `Test ${tid}`}</span>
                  ))}
                </div>
              ) : <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>No tests linked</p>}
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  )
}
