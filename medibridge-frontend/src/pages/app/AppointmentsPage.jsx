import { useState, useEffect, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { Table } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useToast } from '../../components/ui/ToastProvider'
import { useAuth } from '../../hooks/useAuth'
import { CalendarDays, List, ChevronLeft, ChevronRight, CreditCard, CheckCircle2, Download, Printer, CalendarClock } from 'lucide-react'
import { SearchFilter } from '../../components/ui/SearchFilter'
import { downloadHtmlAsPdf, printHtml } from '../../utils/pdfDownload'

const STATUS_BADGE = {
  PENDING: { bg: '#fffbeb', color: '#d97706', border: '#fbbf24' },
  APPROVED: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
  REJECTED: { bg: '#fef2f2', color: '#dc2626', border: '#f87171' },
}

const renderBadge = (status) => {
  const badge = STATUS_BADGE[status] || STATUS_BADGE.PENDING
  return (
    <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
      {status}
    </span>
  )
}

/* ══════════════════════════════════════════════════
   SHARED — Calendar grid component
   ══════════════════════════════════════════════════ */
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function AppointmentCalendar({ appointments, centerMap, testIdNameMap, onSelect }) {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selectedDay, setSelectedDay] = useState(null)

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const apptsByDate = useMemo(() => {
    const map = {}
    ;(appointments || []).forEach((a) => {
      const d = a.appointmentDate
      if (!d) return
      if (!map[d]) map[d] = []
      map[d].push(a)
    })
    return map
  }, [appointments])

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(year - 1) } else setMonth(month - 1); setSelectedDay(null) }
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(year + 1) } else setMonth(month + 1); setSelectedDay(null) }

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const selectedDateStr = selectedDay ? `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}` : null
  const selectedAppts = selectedDateStr ? (apptsByDate[selectedDateStr] || []) : []

  return (
    <div>
      {/* Month nav */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <Button variant="ghost" onClick={prevMonth} style={{ padding: '4px 8px' }}><ChevronLeft size={18} /></Button>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{MONTHS[month]} {year}</h3>
        <Button variant="ghost" onClick={nextMonth} style={{ padding: '4px 8px' }}><ChevronRight size={18} /></Button>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '4px' }}>
        {DAYS.map((d) => (
          <div key={d} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', padding: '4px 0', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{d}</div>
        ))}
      </div>

      {/* Calendar cells */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const dayAppts = apptsByDate[dateStr] || []
          const isToday = dateStr === todayStr
          const isSelected = day === selectedDay
          const hasAppts = dayAppts.length > 0

          const pending = dayAppts.filter((a) => (a.approvalStatus || 'PENDING') === 'PENDING').length
          const approved = dayAppts.filter((a) => a.approvalStatus === 'APPROVED').length
          const rejected = dayAppts.filter((a) => a.approvalStatus === 'REJECTED').length

          return (
            <div
              key={day}
              onClick={() => setSelectedDay(isSelected ? null : day)}
              style={{
                minHeight: '64px', padding: '4px 6px', borderRadius: '8px', cursor: 'pointer',
                border: isSelected ? '2px solid var(--brand-600, #1d4ed8)' : isToday ? '2px solid var(--brand-300, #93c5fd)' : '1px solid var(--border-soft, #e2e8f0)',
                background: isSelected ? 'var(--brand-50, #eff6ff)' : hasAppts ? '#fafbff' : 'transparent',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: isToday ? 800 : 500, color: isToday ? 'var(--brand-600, #1d4ed8)' : 'var(--text-primary)', marginBottom: '2px' }}>{day}</div>
              {hasAppts ? (
                <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
                  {approved > 0 ? <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} title={`${approved} approved`} /> : null}
                  {pending > 0 ? <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#d97706', display: 'inline-block' }} title={`${pending} pending`} /> : null}
                  {rejected > 0 ? <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#dc2626', display: 'inline-block' }} title={`${rejected} rejected`} /> : null}
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{dayAppts.length}</span>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '14px', marginTop: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} /> Approved</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#d97706', display: 'inline-block' }} /> Pending</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#dc2626', display: 'inline-block' }} /> Rejected</span>
      </div>

      {/* Day detail panel */}
      {selectedDay !== null ? (
        <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-soft, #e2e8f0)', paddingTop: '12px' }}>
          <h4 style={{ margin: '0 0 8px', fontSize: '0.92rem' }}>
            {MONTHS[month]} {selectedDay}, {year}
            <span style={{ fontWeight: 400, color: 'var(--text-muted)', marginLeft: '8px' }}>
              — {selectedAppts.length} appointment(s)
            </span>
          </h4>
          {selectedAppts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No appointments on this day.</p>
          ) : (
            <div style={{ display: 'grid', gap: '8px' }}>
              {selectedAppts.map((a) => {
                const status = a.approvalStatus || 'PENDING'
                const badge = STATUS_BADGE[status] || STATUS_BADGE.PENDING
                const centerName = centerMap?.get(a.centerId) ?? `Center #${a.centerId}`
                const testIds = Array.isArray(a.testIds) ? a.testIds : (a.testIds ? [...a.testIds] : [])
                const tests = testIdNameMap ? testIds.map((tid) => testIdNameMap.get(tid) || `Test ${tid}`).join(', ') : testIds.join(', ')

                return (
                  <div key={a.id} style={{
                    padding: '10px 14px', borderRadius: '8px',
                    border: `1px solid ${badge.border}`, background: badge.bg,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>Appointment #{a.id}</span>
                      {renderBadge(status)}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {centerName}
                      {tests ? ` — ${tests}` : ''}
                    </p>
                    {a.patientId != null ? <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>Patient #{a.patientId}</p> : null}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}

/* ══════════════════════════════════════════════════
   ADMIN APPOINTMENTS — approve, reject, update, delete, notify
   ══════════════════════════════════════════════════ */
function AdminAppointments() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [statusFilter, setStatusFilter] = useState('')
  const [centerFilter, setCenterFilter] = useState('')
  const [centerStatusFilter, setCenterStatusFilter] = useState({})
  const [viewMode, setViewMode] = useState('table')
  const [openUpdate, setOpenUpdate] = useState(false)
  const [deleteAppointmentId, setDeleteAppointmentId] = useState(null)
  const [rescheduleModal, setRescheduleModal] = useState(null) // appointment object
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [updateForm, setUpdateForm] = useState({
    id: '', appointmentDate: '', approvalStatus: 'PENDING', patientId: '', centerId: '', testIdsText: '',
  })

  const centersQuery = useQuery({ queryKey: ['centers'], queryFn: healthcareService.getAllCenters })
  const testsQuery = useQuery({ queryKey: ['tests'], queryFn: healthcareService.getAllTests })
  const adminApptsQuery = useQuery({ queryKey: ['admin-appointments'], queryFn: healthcareService.getAdminAppointments })

  const centerMap = new Map((centersQuery.data || []).map((c) => [c.id, c.name]))
  const testIdNameMap = new Map((testsQuery.data || []).map((t) => [t.id, t.testName]))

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
  const updateMutation = useMutation({
    mutationFn: (payload) => healthcareService.updateAppointment(payload),
    onSuccess: () => { pushToast('Appointment updated.'); setOpenUpdate(false); queryClient.invalidateQueries({ queryKey: ['admin-appointments'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to update.')),
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => healthcareService.deleteAppointment(id),
    onSuccess: () => { pushToast('Appointment deleted.'); setDeleteAppointmentId(null); queryClient.invalidateQueries({ queryKey: ['admin-appointments'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to delete.')),
  })
  const rescheduleMutation = useMutation({
    mutationFn: ({ id, newDate }) => healthcareService.rescheduleAppointment(id, newDate),
    onSuccess: () => { pushToast('Appointment rescheduled.'); setRescheduleModal(null); setRescheduleDate(''); queryClient.invalidateQueries({ queryKey: ['admin-appointments'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to reschedule.')),
  })

  const allAppts = Array.isArray(adminApptsQuery.data) ? adminApptsQuery.data : []

  const rows = allAppts.map((item) => {
    const status = item.approvalStatus || 'PENDING'
    const patientId = item.patientId ?? '-'
    const patientName = item.patientName || `Patient #${patientId}`
    const centerId = item.centerId
    const centerName = centerMap.get(centerId) ?? `Center #${centerId}`
    const testIds = Array.isArray(item.testIds) ? item.testIds : (item.testIds ? [...item.testIds] : [])
    const testNames = testIds.map((tid) => testIdNameMap.get(tid) || `Test ${tid}`).join(', ') || '\u2014'

    return {
      id: item.id,
      date: item.appointmentDate,
      status: renderBadge(status),
      _statusRaw: status,
      patient: patientName,
      patientId,
      centerId,
      center: centerName,
      tests: testNames,
      actions: (
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {status === 'PENDING' ? (
            <>
              <Button onClick={() => approveMutation.mutate(item.id)} disabled={approveMutation.isPending}>Approve</Button>
              <Button variant="ghost" onClick={() => rejectMutation.mutate(item.id)} disabled={rejectMutation.isPending}>Reject</Button>
            </>
          ) : null}
          {status !== 'REJECTED' && item.paymentStatus !== 'SUCCESS' ? (
            <Button variant="ghost" onClick={() => { setRescheduleModal(item); setRescheduleDate(item.appointmentDate || '') }}>Reschedule</Button>
          ) : null}
          <Button variant="ghost" onClick={() => setDeleteAppointmentId(item.id)}>Delete</Button>
        </div>
      ),
    }
  })

  const filteredRows = rows.filter((r) => {
    if (statusFilter && r._statusRaw !== statusFilter) return false
    if (centerFilter && String(r.centerId) !== centerFilter) return false
    if (filterText) {
      const term = filterText.toLowerCase()
      if (searchField === 'all') return String(r.date).includes(term) || String(r.patient).toLowerCase().includes(term) || String(r.center).toLowerCase().includes(term) || String(r.id).includes(term) || String(r.centerId).includes(term) || String(r.tests).toLowerCase().includes(term)
      if (searchField === 'date') return String(r.date).includes(term)
      if (searchField === 'patient') return String(r.patient).toLowerCase().includes(term) || String(r.patientId).toString().includes(term)
      if (searchField === 'center') return String(r.center).toLowerCase().includes(term) || String(r.centerId).includes(term)
      if (searchField === 'tests') return String(r.tests).toLowerCase().includes(term)
      if (searchField === 'id') return String(r.id).includes(term)
    }
    return true
  })

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="All Appointments" subtitle="Review, manage, and update appointment statuses with ease.">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <Button variant="secondary" onClick={() => setOpenUpdate(true)}>Update Appointment</Button>
          <div style={{ display: 'flex', gap: '4px', background: 'var(--surface, #f1f5f9)', borderRadius: '8px', padding: '3px' }}>
            <Button variant={viewMode === 'table' ? 'primary' : 'ghost'} onClick={() => setViewMode('table')} style={{ padding: '5px 10px', fontSize: '0.82rem' }}><List size={14} style={{ marginRight: '4px' }} /> Table</Button>
            <Button variant={viewMode === 'calendar' ? 'primary' : 'ghost'} onClick={() => setViewMode('calendar')} style={{ padding: '5px 10px', fontSize: '0.82rem' }}><CalendarDays size={14} style={{ marginRight: '4px' }} /> Calendar</Button>
          </div>
        </div>

        {viewMode === 'table' ? (
          <>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <SearchFilter id="admin-appt" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
                  { key: 'all', label: 'All' },
                  { key: 'id', label: 'ID' },
                  { key: 'date', label: 'Date' },
                  { key: 'patient', label: 'Patient' },
                  { key: 'center', label: 'Center' },
                  { key: 'tests', label: 'Tests' },
                ]} />
              </div>
              <Select id="admin-status-filter" style={{ width: '160px', flexShrink: 0, marginBottom: '10px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={[
                { value: '', label: 'All Statuses' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'APPROVED', label: 'Approved' },
                { value: 'REJECTED', label: 'Rejected' },
              ]} />
              <Select id="admin-center-filter" style={{ width: '180px', flexShrink: 0, marginBottom: '10px' }} value={centerFilter} onChange={(e) => setCenterFilter(e.target.value)} options={[
                { value: '', label: 'All Centers' },
                ...(centersQuery.data || []).map((c) => ({ value: String(c.id), label: c.name })),
              ]} />
            </div>

            {adminApptsQuery.isLoading ? <p>Loading all appointments...</p> : null}
            {adminApptsQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(adminApptsQuery.error, 'Unable to load appointments.')}</p> : null}
            {!adminApptsQuery.isLoading && !adminApptsQuery.isError ? (
              filteredRows.length > 0 ? (
                <Table
                  columns={[
                    { key: 'id', label: 'ID' },
                    { key: 'date', label: 'Date' },
                    { key: 'status', label: 'Status' },
                    { key: 'patient', label: 'Patient' },
                    { key: 'centerId', label: 'Center ID' },
                    { key: 'center', label: 'Center' },
                    { key: 'tests', label: 'Tests' },
                    { key: 'actions', label: 'Actions' },
                  ]}
                  rows={filteredRows}
                />
              ) : <p style={{ color: 'var(--text-secondary)' }}>No appointments found.</p>
            ) : null}
          </>
        ) : (
          adminApptsQuery.isLoading ? <p>Loading appointments...</p> :
          adminApptsQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(adminApptsQuery.error, 'Unable to load appointments.')}</p> :
          <AppointmentCalendar appointments={allAppts} centerMap={centerMap} testIdNameMap={testIdNameMap} />
        )}
      </Card>

      {/* Update Modal */}
      <Modal open={openUpdate} title="Update Appointment" onClose={() => setOpenUpdate(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            updateMutation.mutate({
              id: Number(updateForm.id),
              appointmentDate: updateForm.appointmentDate,
              approvalStatus: updateForm.approvalStatus,
              patientId: Number(updateForm.patientId),
              centerId: Number(updateForm.centerId),
              testIds: updateForm.testIdsText.split(',').map((id) => Number(id.trim())).filter(Boolean),
            })
          }}
          style={{ display: 'grid', gap: '10px' }}
        >
          <Input id="au-id" type="number" label="Appointment ID" required value={updateForm.id} onChange={(e) => setUpdateForm((p) => ({ ...p, id: e.target.value }))} />
          <Input id="au-date" type="date" label="Appointment Date" required value={updateForm.appointmentDate} onChange={(e) => setUpdateForm((p) => ({ ...p, appointmentDate: e.target.value }))} />
          <Select id="au-status" label="Status" required value={updateForm.approvalStatus} onChange={(e) => setUpdateForm((p) => ({ ...p, approvalStatus: e.target.value }))} options={[{ value: 'PENDING', label: 'Pending' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }]} />
          <Input id="au-patient" type="number" label="Patient ID" required value={updateForm.patientId} onChange={(e) => setUpdateForm((p) => ({ ...p, patientId: e.target.value }))} />
          <Input id="au-center" type="number" label="Center ID" required value={updateForm.centerId} onChange={(e) => setUpdateForm((p) => ({ ...p, centerId: e.target.value }))} />
          <Input id="au-tests" label="Test IDs (comma separated)" required value={updateForm.testIdsText} onChange={(e) => setUpdateForm((p) => ({ ...p, testIdsText: e.target.value }))} />
          <Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Saving...' : 'Update'}</Button>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal open={Boolean(deleteAppointmentId)} title="Confirm Appointment Deletion" onClose={() => setDeleteAppointmentId(null)}>
        <p style={{ marginBottom: '12px' }}>Delete appointment ID {deleteAppointmentId}? This action cannot be undone.</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="secondary" onClick={() => setDeleteAppointmentId(null)}>Cancel</Button>
          <Button onClick={() => deleteMutation.mutate(deleteAppointmentId)} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </div>
      </Modal>

      {/* ── Center-wise Appointments ── */}
      {!adminApptsQuery.isLoading && allAppts.length > 0 ? (
        <Card title="Center-wise Appointments" subtitle="View appointments grouped by diagnostic center.">
          <div style={{ display: 'grid', gap: '12px' }}>
            {Array.from(centerMap.entries())
              .filter(([cid]) => allAppts.some((a) => a.centerId === cid))
              .map(([cid, cname]) => {
                const centerAppts = allAppts.filter((a) => a.centerId === cid)
                const approved = centerAppts.filter((a) => a.approvalStatus === 'APPROVED').length
                const pending = centerAppts.filter((a) => a.approvalStatus === 'PENDING').length
                const rejected = centerAppts.filter((a) => a.approvalStatus === 'REJECTED').length
                return (
                  <details key={cid} style={{ border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                    <summary style={{ padding: '12px 16px', cursor: 'pointer', background: 'var(--surface)', fontWeight: 600, fontSize: '0.92rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{cname}</span>
                      <span style={{ display: 'flex', gap: '6px', fontSize: '0.78rem', fontWeight: 600 }} onClick={(e) => e.stopPropagation()}>
                        {[
                          { key: 'APPROVED', label: `${approved} approved`, bg: '#f0fdf4', color: '#16a34a', border: '#86efac', activeBg: '#16a34a', activeColor: '#fff' },
                          { key: 'PENDING', label: `${pending} pending`, bg: '#fffbeb', color: '#d97706', border: '#fcd34d', activeBg: '#d97706', activeColor: '#fff' },
                          { key: 'REJECTED', label: `${rejected} rejected`, bg: '#fef2f2', color: '#dc2626', border: '#fca5a5', activeBg: '#dc2626', activeColor: '#fff' },
                          { key: '', label: `${centerAppts.length} total`, bg: '#f1f5f9', color: '#475569', border: '#cbd5e1', activeBg: '#475569', activeColor: '#fff' },
                        ].map((b) => {
                          const active = (centerStatusFilter[cid] || '') === b.key
                          return (
                            <span key={b.key} onClick={() => setCenterStatusFilter((prev) => ({ ...prev, [cid]: prev[cid] === b.key ? '' : b.key }))} style={{ padding: '2px 10px', borderRadius: '999px', cursor: 'pointer', transition: 'all 0.2s', background: active ? b.activeBg : b.bg, color: active ? b.activeColor : b.color, border: `1px solid ${active ? b.activeBg : b.border}` }}>{b.label}</span>
                          )
                        })}
                      </span>
                    </summary>
                    <div style={{ padding: '8px 16px 12px' }}>
                      <Table
                        columns={[
                          { key: 'id', label: 'ID' },
                          { key: 'date', label: 'Date' },
                          { key: 'status', label: 'Status' },
                          { key: 'patient', label: 'Patient' },
                          { key: 'tests', label: 'Tests' },
                        ]}
                        rows={centerAppts.filter((a) => { const f = centerStatusFilter[cid] || ''; return !f || a.approvalStatus === f }).map((a) => ({
                          id: a.id,
                          date: a.appointmentDate,
                          status: renderBadge(a.approvalStatus || 'PENDING'),
                          patient: a.patientName ? `${a.patientName} (#${a.patientId})` : `Patient #${a.patientId ?? '-'}`,
                          tests: (Array.isArray(a.testIds) ? a.testIds : []).map((tid) => testIdNameMap.get(tid) || `Test ${tid}`).join(', ') || '\u2014',
                        }))}
                      />
                    </div>
                  </details>
                )
              })}
          </div>
        </Card>
      ) : null}

      {/* Reschedule Modal */}
      <Modal open={Boolean(rescheduleModal)} title="Reschedule Appointment" onClose={() => setRescheduleModal(null)}>
        {rescheduleModal ? (
          <div style={{ display: 'grid', gap: '12px' }}>
            <p>Reschedule appointment <strong>#{rescheduleModal.id}</strong> (currently {rescheduleModal.appointmentDate}).</p>
            <Input id="admin-reschedule-date" type="date" label="New Date" required value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button variant="secondary" onClick={() => setRescheduleModal(null)}>Go Back</Button>
              <Button onClick={() => {
                if (!rescheduleDate) { pushToast('Please select a new date.'); return }
                rescheduleMutation.mutate({ id: rescheduleModal.id, newDate: rescheduleDate })
              }} disabled={rescheduleMutation.isPending}>
                {rescheduleMutation.isPending ? 'Rescheduling...' : 'Confirm Reschedule'}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  )
}

/* ══════════════════════════════════════════════════
   USER APPOINTMENTS — book, view
   ══════════════════════════════════════════════════ */
function UserAppointments() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [viewMode, setViewMode] = useState('table')
  const [openCreate, setOpenCreate] = useState(false)
  const [payModal, setPayModal] = useState(null) // appointment object
  const [payMode, setPayMode] = useState('UPI')
  const [upiId, setUpiId] = useState('')
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' })
  const [bankDetails, setBankDetails] = useState({ holderName: '', accountNumber: '', ifsc: '' })
  const [rescheduleModal, setRescheduleModal] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [createForm, setCreateForm] = useState({ appointmentDate: '', centerId: '', selectedTestIds: [] })

  const patientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
    retry: false,
  })

  const centersQuery = useQuery({ queryKey: ['centers'], queryFn: healthcareService.getAllCenters })
  const centerTestsQuery = useQuery({
    queryKey: ['tests-by-center', createForm.centerId],
    queryFn: () => healthcareService.getTestsByCenter(Number(createForm.centerId)),
    enabled: Boolean(createForm.centerId),
  })
  const testsQuery = useQuery({ queryKey: ['tests'], queryFn: healthcareService.getAllTests })
  const appointmentsQuery = useQuery({
    queryKey: ['appointments', user?.username],
    queryFn: () => healthcareService.getAppointmentsByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
  })

  const centerOptions = [
    { value: '', label: 'Select Center' },
    ...(centersQuery.data || []).map((c) => ({ value: String(c.id), label: c.name })),
  ]
  const testOptions = (centerTestsQuery.data || []).map((t) => ({ value: String(t.id), label: `${t.testName} (₹${t.testPrice})` }))

  const createMutation = useMutation({
    mutationFn: (payload) => healthcareService.bookAppointment(payload),
    onSuccess: () => {
      pushToast('Appointment booked successfully.')
      setOpenCreate(false)
      setCreateForm({ appointmentDate: '', centerId: '', selectedTestIds: [] })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Could not book appointment.')),
  })

  const userRescheduleMutation = useMutation({
    mutationFn: ({ id, newDate }) => healthcareService.rescheduleAppointment(id, newDate),
    onSuccess: () => { pushToast('Appointment rescheduled.'); setRescheduleModal(null); setRescheduleDate(''); queryClient.invalidateQueries({ queryKey: ['appointments'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to reschedule.')),
  })

  const buildApptReceiptHtml = (appt, mode) => {
    const fmt = (v) => v != null ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(v) : '\u2014'
    const testNames = (appt.testIds || []).map((tid) => testIdNameMap.get(tid) || `Test #${tid}`).join(', ') || '\u2014'
    const txnRef = `TXN-APPT-${appt.id}-${Date.now()}`
    const now = new Date().toLocaleString('en-IN')
    const subtotal = appt.totalCost || 0
    const gst = Math.round(subtotal * 0.18)
    const grandTotal = subtotal + gst
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>Appointment Receipt #${appt.id} — MediBridge</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;max-width:780px;margin:0 auto;padding:40px 32px;line-height:1.6}.header{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #1d4ed8;padding-bottom:16px;margin-bottom:24px}.logo{display:flex;align-items:center;gap:12px}.logo-icon{width:48px;height:48px;background:#1d4ed8;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:20px}.brand-name{font-size:1.6rem;font-weight:800;color:#1d4ed8}.brand-sub{font-size:0.78rem;color:#64748b}.receipt-id{text-align:right;font-size:0.85rem;color:#64748b}.receipt-id strong{display:block;font-size:1rem;color:#1e293b}.amount-banner{text-align:center;padding:24px;margin-bottom:24px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:12px;border:1px solid #bfdbfe}.amount-banner .amount{font-size:2.2rem;font-weight:800;color:#1d4ed8}.amount-banner .status{display:inline-block;padding:4px 14px;border-radius:999px;font-size:0.82rem;font-weight:700;margin-top:8px;color:#16a34a;background:#16a34a15;border:1px solid #16a34a40}.info-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px}.info-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px}.info-box h4{font-size:0.72rem;text-transform:uppercase;letter-spacing:0.05em;color:#1d4ed8;margin-bottom:8px;font-weight:700}.info-box .row{display:flex;justify-content:space-between;padding:5px 0;font-size:0.88rem}.info-box .label{color:#64748b}.info-box .val{font-weight:600}hr.divider{border:none;border-top:1.5px dashed #cbd5e1;margin:20px 0}.section-title{font-size:0.92rem;font-weight:700;color:#1d4ed8;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px}.detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9}.detail-row .label{color:#64748b;font-size:0.88rem}.detail-row .value{font-weight:600;font-size:0.88rem}.verification{background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:12px;text-align:center;margin-top:20px;font-size:0.82rem;color:#166534}.print-footer{text-align:center;margin-top:20px;font-size:0.75rem;color:#94a3b8}@media print{body{padding:20px;max-width:100%}.header{border-color:#000}}</style></head><body>
<div class="header"><div class="logo"><div class="logo-icon">M</div><div><div class="brand-name">MediBridge</div><div class="brand-sub">Healthcare Operations Cloud</div></div></div><div class="receipt-id"><strong>Appointment Receipt #${appt.id}</strong>${now}</div></div>
<div class="amount-banner"><div class="amount">${fmt(grandTotal)}</div><div class="status">PAID</div></div>
<div class="info-grid"><div class="info-box"><h4>Appointment Details</h4><div class="row"><span class="label">Appointment ID</span><span class="val">#${appt.id}</span></div><div class="row"><span class="label">Date</span><span class="val">${appt.appointmentDate || '\u2014'}</span></div><div class="row"><span class="label">Center</span><span class="val">${centerMap.get(appt.centerId) || 'Center #' + appt.centerId}</span></div></div><div class="info-box"><h4>Tests Performed</h4><p style="font-size:0.88rem;color:#1e293b">${testNames}</p></div></div>
<hr class="divider"/>
<div class="section-title">Payment Details</div>
<div class="detail-row"><span class="label">Subtotal</span><span class="value">${fmt(subtotal)}</span></div>
<div class="detail-row"><span class="label">GST (18%)</span><span class="value">${fmt(gst)}</span></div>
<div class="detail-row"><span class="label">Total Amount Paid</span><span class="value" style="font-weight:800">${fmt(grandTotal)}</span></div>
<div class="detail-row"><span class="label">Payment Mode</span><span class="value">${mode}</span></div>
<div class="detail-row"><span class="label">Transaction Reference</span><span class="value" style="font-size:0.82rem;word-break:break-all">${txnRef}</span></div>
<div class="detail-row"><span class="label">Payment Status</span><span class="value" style="color:#16a34a">SUCCESS</span></div>
<div class="detail-row"><span class="label">Paid At</span><span class="value">${now}</span></div>
<hr class="divider"/>
<div class="section-title">Terms &amp; Conditions</div>
<ul style="font-size:0.85rem;color:#64748b;padding-left:18px;margin-bottom:10px"><li>This receipt is valid proof of payment for the mentioned appointment.</li><li>Refund requests must be raised within 7 days of payment.</li><li>For disputes, contact support@medibridge.health with this receipt.</li></ul>
<div class="verification">&#10003; Payment verified by MediBridge Payment Gateway.<br/>Verification Code: MB-${appt.id}-${Date.now().toString(36).toUpperCase()}</div>
<div class="print-footer">Generated by MediBridge Healthcare System &bull; ${now}</div>
</body></html>`
  }

  const payMutation = useMutation({
    mutationFn: ({ id, paymentMode }) => healthcareService.payForAppointment(id, { paymentMode }),
    onSuccess: (_, variables) => {
      pushToast('Payment successful!')
      // Generate and download receipt
      if (payModal) {
        const html = buildApptReceiptHtml(payModal, variables.paymentMode)
        downloadHtmlAsPdf(html, `appointment-receipt-${payModal.id}.pdf`)
      }
      setPayModal(null)
      setUpiId('')
      setCardDetails({ number: '', expiry: '', cvv: '' })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Payment failed.')),
  })

  const centerMap = new Map((centersQuery.data || []).map((c) => [c.id, c.name]))
  const testIdNameMap = new Map((testsQuery.data || []).map((t) => [t.id, t.testName]))

  const testIdPriceMap = new Map((testsQuery.data || []).map((t) => [t.id, t.testPrice]))

  const rows = (appointmentsQuery.data || []).map((item) => {
    const status = item.approvalStatus || 'PENDING'
    const isPaid = item.paymentStatus === 'SUCCESS'
    const needsPayment = status === 'APPROVED' && !isPaid
    const testIds = Array.isArray(item.testIds) ? item.testIds : (item.testIds ? [...item.testIds] : [])
    const totalCost = testIds.reduce((sum, tid) => sum + (testIdPriceMap.get(tid) || 0), 0)

    return {
      id: item.id,
      appointmentDate: item.appointmentDate,
      approvalStatus: renderBadge(status),
      center: centerMap.get(item.centerId) || `Center ${item.centerId}`,
      tests: testIds.map((tid) => testIdNameMap.get(tid) || `Test ${tid}`).join(', ') || '\u2014',
      payment: isPaid
        ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#16a34a', fontWeight: 600, fontSize: '0.82rem' }}><CheckCircle2 size={14} /> Paid</span>
        : needsPayment
          ? <Button variant="ghost" onClick={() => { setPayModal({ ...item, totalCost }); setPayMode('UPI'); setUpiId(''); setCardDetails({ number: '', expiry: '', cvv: '' }); setBankDetails({ holderName: '', accountNumber: '', ifsc: '' }) }} style={{ fontSize: '0.82rem', padding: '4px 10px' }}><CreditCard size={14} /> Pay ₹{totalCost}</Button>
          : <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{status === 'PENDING' ? 'Awaiting approval' : '\u2014'}</span>,      actions: isPaid ? (
        <div style={{ display: 'flex', gap: '6px' }}>
          <button title="Download Receipt" onClick={() => { const html = buildApptReceiptHtml({ ...item, totalCost, testIds }, item.paymentMode || 'N/A'); downloadHtmlAsPdf(html, `appointment-receipt-${item.id}.pdf`) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-600, #2563eb)', padding: '4px' }}><Download size={16} /></button>
          <button title="Print Receipt" onClick={() => { const html = buildApptReceiptHtml({ ...item, totalCost, testIds }, item.paymentMode || 'N/A'); printHtml(html) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-600, #2563eb)', padding: '4px' }}><Printer size={16} /></button>
        </div>
      ) : status !== 'REJECTED' ? (
        <div style={{ display: 'flex', gap: '6px' }}>
          <button title="Reschedule" onClick={() => { setRescheduleModal(item); setRescheduleDate(item.appointmentDate || '') }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-600, #2563eb)', padding: '4px' }}><CalendarClock size={16} /></button>
        </div>
      ) : null,    }
  })

  const filteredRows = filterText
    ? rows.filter((r) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') return String(r.appointmentDate).includes(term) || String(r.center).toLowerCase().includes(term) || String(r.id).includes(term) || String(r.tests).toLowerCase().includes(term)
        if (searchField === 'date') return String(r.appointmentDate).includes(term)
        if (searchField === 'center') return String(r.center).toLowerCase().includes(term)
        if (searchField === 'tests') return String(r.tests).toLowerCase().includes(term)
        if (searchField === 'id') return String(r.id).includes(term)
        return true
      })
    : rows

  useEffect(() => {
    if (searchParams.get('action') === 'book') setOpenCreate(true)
  }, [searchParams])

  const handleToggleTest = (testId) => {
    setCreateForm((prev) => ({
      ...prev,
      selectedTestIds: prev.selectedTestIds.includes(testId)
        ? prev.selectedTestIds.filter((id) => id !== testId)
        : [...prev.selectedTestIds, testId],
    }))
  }

  const handleBookSubmit = (e) => {
    e.preventDefault()
    const patientId = patientQuery.data?.patientId
    if (!patientId) { pushToast('Please register as a patient first.'); return }
    if (createForm.selectedTestIds.length === 0) { pushToast('Please select at least one test.'); return }
    createMutation.mutate({
      appointmentDate: createForm.appointmentDate,
      patientId,
      centerId: Number(createForm.centerId),
      testIds: createForm.selectedTestIds.map(Number),
    })
  }

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="My Appointments" subtitle={`Showing appointments for ${user?.username}`}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Button onClick={() => setOpenCreate(true)}>Book Appointment</Button>
          <div style={{ display: 'flex', gap: '4px', background: 'var(--surface, #f1f5f9)', borderRadius: '8px', padding: '3px' }}>
            <Button variant={viewMode === 'table' ? 'primary' : 'ghost'} onClick={() => setViewMode('table')} style={{ padding: '5px 10px', fontSize: '0.82rem' }}><List size={14} style={{ marginRight: '4px' }} /> Table</Button>
            <Button variant={viewMode === 'calendar' ? 'primary' : 'ghost'} onClick={() => setViewMode('calendar')} style={{ padding: '5px 10px', fontSize: '0.82rem' }}><CalendarDays size={14} style={{ marginRight: '4px' }} /> Calendar</Button>
          </div>
        </div>

        {viewMode === 'table' ? (
          <>
            {appointmentsQuery.isLoading ? <p>Loading appointments...</p> : null}
            {appointmentsQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(appointmentsQuery.error, 'Unable to load appointments.')}</p> : null}
            {!appointmentsQuery.isLoading && !appointmentsQuery.isError ? (
              rows.length > 0 ? (
                <>
                  {rows.length > 5 ? (
                    <SearchFilter id="user-appt" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
                      { key: 'all', label: 'All' },
                      { key: 'id', label: 'ID' },
                      { key: 'date', label: 'Date' },
                      { key: 'center', label: 'Center' },
                      { key: 'tests', label: 'Tests' },
                    ]} />
                  ) : null}
                  <Table
                    columns={[
                      { key: 'id', label: 'ID' },
                      { key: 'appointmentDate', label: 'Date' },
                      { key: 'approvalStatus', label: 'Status' },
                      { key: 'center', label: 'Center' },
                      { key: 'tests', label: 'Tests' },
                      { key: 'payment', label: 'Payment' },
                      { key: 'actions', label: 'Actions' },
                    ]}
                    rows={filteredRows}
                  />
                </>
              ) : <p style={{ color: 'var(--text-secondary)' }}>No appointments found. Book your first appointment above.</p>
            ) : null}
          </>
        ) : (
          appointmentsQuery.isLoading ? <p>Loading appointments...</p> :
          appointmentsQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(appointmentsQuery.error, 'Unable to load appointments.')}</p> :
          <AppointmentCalendar appointments={appointmentsQuery.data || []} centerMap={centerMap} testIdNameMap={testIdNameMap} />
        )}
      </Card>

      {/* Book Appointment Modal */}
      <Modal open={openCreate} title="Book Appointment" onClose={() => setOpenCreate(false)}>
        {!patientQuery.data?.patientId ? (
          <p style={{ color: 'var(--danger)', marginBottom: '12px' }}>You need to register as a patient first. Go to the Patients page to complete your profile.</p>
        ) : (
          <form onSubmit={handleBookSubmit} style={{ display: 'grid', gap: '12px' }}>
            {patientQuery.data ? (
              <div style={{ padding: '10px 14px', background: 'var(--brand-50)', borderRadius: 'var(--radius-md)', fontSize: '0.88rem' }}>
                Booking as: <strong>{patientQuery.data.name}</strong> (Patient ID: {patientQuery.data.patientId})
              </div>
            ) : null}

            <Input id="ab-date" type="date" label="Appointment Date" required value={createForm.appointmentDate} onChange={(e) => setCreateForm((prev) => ({ ...prev, appointmentDate: e.target.value }))} />

            <Select id="ab-center" label="Diagnostic Center" required value={createForm.centerId} onChange={(e) => setCreateForm((prev) => ({ ...prev, centerId: e.target.value, selectedTestIds: [] }))} options={centerOptions} />

            <div className="ui-field">
              <label className="ui-label">Select Tests {createForm.centerId ? '' : '(choose a center first)'}</label>
              {!createForm.centerId ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '10px 0' }}>Select a diagnostic center above to see available tests.</p>
              ) : centerTestsQuery.isLoading ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '10px 0' }}>Loading tests for this center...</p>
              ) : (
                <div style={{ display: 'grid', gap: '6px', maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', padding: '10px' }}>
                  {testOptions.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No tests available at this center.</p> : null}
                  {testOptions.map((opt) => (
                    <label key={opt.value} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.88rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={createForm.selectedTestIds.includes(opt.value)} onChange={() => handleToggleTest(opt.value)} />
                      {opt.label}
                    </label>
                  ))}
                </div>
              )}
              {createForm.selectedTestIds.length > 0 ? (
                <small style={{ color: 'var(--brand-600)', marginTop: '4px' }}>{createForm.selectedTestIds.length} test(s) selected</small>
              ) : null}
            </div>

            <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? 'Booking...' : 'Book Appointment'}</Button>
          </form>
        )}
      </Modal>

      {/* Pay for Appointment Modal */}
      <Modal open={Boolean(payModal)} title="Pay for Appointment" onClose={() => setPayModal(null)}>
        {payModal ? (
          <div style={{ display: 'grid', gap: '14px' }}>
            <div style={{ textAlign: 'center', padding: '20px', background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Total Amount (incl. GST)</p>
              <h2 style={{ margin: 0, color: '#1d4ed8', fontSize: '2rem' }}>₹{Math.round((payModal.totalCost || 0) * 1.18).toLocaleString('en-IN')}</h2>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>Appointment #{payModal.id} — {payModal.appointmentDate}</p>
            </div>

            <div style={{ display: 'grid', gap: '10px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Center</span><strong>{centerMap.get(payModal.centerId) || `Center #${payModal.centerId}`}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Tests</span><strong>{(payModal.testIds ? (Array.isArray(payModal.testIds) ? payModal.testIds : [...payModal.testIds]) : []).length} test(s)</strong></div>
              <hr style={{ border: 'none', borderTop: '1px dashed var(--border-soft, #e2e8f0)', margin: '4px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Subtotal</span><span>₹{(payModal.totalCost || 0).toLocaleString('en-IN')}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>GST (18%)</span><span>₹{Math.round((payModal.totalCost || 0) * 0.18).toLocaleString('en-IN')}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem' }}><span>Total</span><span style={{ color: '#1d4ed8' }}>₹{Math.round((payModal.totalCost || 0) * 1.18).toLocaleString('en-IN')}</span></div>
            </div>

            <Select id="pay-mode" label="Payment Mode" value={payMode} onChange={(e) => { setPayMode(e.target.value); setUpiId(''); setCardDetails({ number: '', expiry: '', cvv: '' }); setBankDetails({ holderName: '', accountNumber: '', ifsc: '' }) }} options={[
              { value: 'UPI', label: 'UPI' },
              { value: 'CARD', label: 'Credit/Debit Card' },
              { value: 'NETBANKING', label: 'Net Banking' },
              { value: 'CASH', label: 'Cash at Center' },
            ]} />

            {payMode === 'UPI' ? (
              <Input id="pay-upi" label="UPI ID" placeholder="e.g. yourname@upi" required value={upiId} onChange={(e) => setUpiId(e.target.value)} />
            ) : null}

            {payMode === 'CARD' ? (
              <div style={{ display: 'grid', gap: '10px' }}>
                <Input id="pay-card-num" label="Card Number" placeholder="1234 5678 9012 3456" required value={cardDetails.number} onChange={(e) => setCardDetails((p) => ({ ...p, number: e.target.value.replace(/[^\d\s]/g, '').slice(0, 19) }))} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <Input id="pay-card-exp" label="Expiry (MM/YY)" placeholder="MM/YY" required value={cardDetails.expiry} onChange={(e) => setCardDetails((p) => ({ ...p, expiry: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) }))} />
                  <Input id="pay-card-cvv" label="CVV" placeholder="•••" type="password" required value={cardDetails.cvv} onChange={(e) => setCardDetails((p) => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))} />
                </div>
              </div>
            ) : null}

            {payMode === 'NETBANKING' ? (
              <div style={{ display: 'grid', gap: '10px' }}>
                <Input id="pay-bank-holder" label="Account Holder Name" placeholder="e.g. Rahul Sharma" required value={bankDetails.holderName} onChange={(e) => setBankDetails((p) => ({ ...p, holderName: e.target.value }))} />
                <Input id="pay-bank-acc" label="Account Number" placeholder="e.g. 1234567890" required value={bankDetails.accountNumber} onChange={(e) => setBankDetails((p) => ({ ...p, accountNumber: e.target.value.replace(/\D/g, '').slice(0, 18) }))} />
                <Input id="pay-bank-ifsc" label="IFSC Code" placeholder="e.g. SBIN0001234" required value={bankDetails.ifsc} onChange={(e) => setBankDetails((p) => ({ ...p, ifsc: e.target.value.toUpperCase().slice(0, 11) }))} />
              </div>
            ) : null}

            <Button onClick={() => {
              if (payMode === 'UPI' && !upiId.trim()) { pushToast('Please enter your UPI ID.'); return }
              if (payMode === 'CARD' && (!cardDetails.number.trim() || !cardDetails.expiry.trim() || !cardDetails.cvv.trim())) { pushToast('Please fill all card details.'); return }
              if (payMode === 'NETBANKING' && (!bankDetails.holderName.trim() || !bankDetails.accountNumber.trim() || !bankDetails.ifsc.trim())) { pushToast('Please fill all bank details.'); return }
              payMutation.mutate({ id: payModal.id, paymentMode: payMode })
            }} disabled={payMutation.isPending}>
              {payMutation.isPending ? 'Processing...' : `Pay \u20b9${Math.round((payModal.totalCost || 0) * 1.18).toLocaleString('en-IN')}`}
            </Button>
          </div>
        ) : null}
      </Modal>

      {/* User Reschedule Modal */}
      <Modal open={Boolean(rescheduleModal)} title="Reschedule Appointment" onClose={() => setRescheduleModal(null)}>
        {rescheduleModal ? (
          <div style={{ display: 'grid', gap: '12px' }}>
            <p>Reschedule appointment <strong>#{rescheduleModal.id}</strong> (currently {rescheduleModal.appointmentDate}) to a new date.</p>
            <Input id="user-reschedule-date" type="date" label="New Date" required value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button variant="secondary" onClick={() => setRescheduleModal(null)}>Go Back</Button>
              <Button onClick={() => {
                if (!rescheduleDate) { pushToast('Please select a new date.'); return }
                userRescheduleMutation.mutate({ id: rescheduleModal.id, newDate: rescheduleDate })
              }} disabled={userRescheduleMutation.isPending}>
                {userRescheduleMutation.isPending ? 'Rescheduling...' : 'Confirm Reschedule'}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  )
}

/* ═══════ Routing ═══════ */
export function AppointmentsPage() {
  const { role } = useAuth()
  return role === 'ADMIN' ? <AdminAppointments /> : <UserAppointments />
}
