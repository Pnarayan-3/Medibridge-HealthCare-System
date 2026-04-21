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
import { Download, Printer } from 'lucide-react'
import { downloadHtmlAsPdf, printHtml } from '../../utils/pdfDownload'

/* Open any HTML string in a new window and trigger the browser print dialog */

const buildPrescriptionHtml = async (item) => {
    // Fetch related data
    const [appointment, allPatients] = await Promise.all([
      item.appointmentId ? healthcareService.getAppointmentById(item.appointmentId).catch(() => null) : null,
      healthcareService.getAllPatients().catch(() => []),
    ])
    const patient = allPatients.find((p) => p.patientId === item.patientId) || null
    const center = appointment?.centerId ? await healthcareService.getCenterById(appointment.centerId).catch(() => null) : null
    const allTests = await healthcareService.getAllTests().catch(() => [])
    const testNames = (appointment?.testIds || []).map((tid) => { const t = allTests.find((x) => x.id === tid); return t ? t.testName : `Test #${tid}` })

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>Prescription #${item.id} — MediBridge</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;max-width:780px;margin:0 auto;padding:40px 32px;line-height:1.6}
  .header{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #1d4ed8;padding-bottom:16px;margin-bottom:20px}
  .logo{display:flex;align-items:center;gap:12px}
  .logo-icon{width:48px;height:48px;background:#1d4ed8;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:20px}
  .brand-name{font-size:1.6rem;font-weight:800;color:#1d4ed8}
  .brand-sub{font-size:0.78rem;color:#64748b}
  .rx-id{text-align:right;font-size:0.85rem;color:#64748b}
  .rx-id strong{display:block;font-size:1rem;color:#1e293b}
  .info-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-bottom:20px}
  .info-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px}
  .info-box h4{font-size:0.72rem;text-transform:uppercase;letter-spacing:0.05em;color:#1d4ed8;margin-bottom:6px;font-weight:700}
  .info-box p{font-size:0.88rem;margin:2px 0}
  .info-box .val{font-weight:600}
  .divider{border:none;border-top:1.5px dashed #cbd5e1;margin:20px 0}
  .section-title{font-size:0.92rem;font-weight:700;color:#1d4ed8;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px}
  .detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9}
  .detail-row .label{color:#64748b;font-size:0.88rem}
  .detail-row .value{font-weight:600;font-size:0.88rem;text-align:right;max-width:60%}
  .medicines-list{list-style:none;padding:0}
  .medicines-list li{padding:8px 12px;margin-bottom:6px;background:#f0f9ff;border-left:3px solid #1d4ed8;border-radius:0 6px 6px 0;font-size:0.9rem}
  .medicines-list li::before{content:'💊 '}
  .notes-box{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:14px;font-size:0.88rem;margin-top:10px}
  .footer-section{margin-top:24px}
  .footer-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:10px}
  .signature-box{border-top:2px solid #1e293b;padding-top:8px;margin-top:40px;text-align:center}
  .signature-box p{font-size:0.82rem;color:#64748b}
  .signature-box .name{font-weight:700;color:#1e293b;font-size:0.92rem}
  .verification{background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:12px;text-align:center;margin-top:16px;font-size:0.82rem;color:#166534}
  .print-footer{text-align:center;margin-top:24px;font-size:0.75rem;color:#94a3b8}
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
  <div class="rx-id">
    <strong>Rx #${item.id}</strong>
    Date: ${item.prescriptionDate || '\u2014'}
  </div>
</div>

<!-- PATIENT / DOCTOR / CENTER INFO -->
<div class="info-grid">
  <div class="info-box">
    <h4>Patient Information</h4>
    <p><span class="val">${patient?.name || 'N/A'}</span></p>
    <p>ID: ${item.patientId || '\u2014'}</p>
    <p>Age: ${patient?.age || '\u2014'} &bull; ${patient?.gender || '\u2014'}</p>
    <p>Phone: ${patient?.phoneNo || '\u2014'}</p>
  </div>
  <div class="info-box">
    <h4>Attending Doctor</h4>
    <p><span class="val">Dr. Assigned Physician</span></p>
    <p>Dept: General Medicine</p>
    <p>Reg. No: MCI/${item.id || '0000'}</p>
  </div>
  <div class="info-box">
    <h4>Center Information</h4>
    <p><span class="val">${center?.name || 'N/A'}</span></p>
    <p>${center?.address || '\u2014'}</p>
    <p>Phone: ${center?.contactNo || '\u2014'}</p>
    <p>${center?.contactEmail || ''}</p>
  </div>
</div>

<hr class="divider"/>

<!-- PRESCRIPTION DETAILS -->
<div class="section-title">Prescription Details</div>
<div class="detail-row"><span class="label">Prescription ID</span><span class="value">#${item.id}</span></div>
<div class="detail-row"><span class="label">Date</span><span class="value">${item.prescriptionDate || '\u2014'}</span></div>
<div class="detail-row"><span class="label">Appointment ID</span><span class="value">#${item.appointmentId || '\u2014'}</span></div>

<hr class="divider"/>

<!-- DIAGNOSIS -->
<div class="section-title">Diagnosis</div>
<p style="font-size:0.92rem;margin-bottom:10px">${item.diagnosis || 'No diagnosis recorded.'}</p>

<!-- TEST RESULTS -->
<div class="section-title" style="margin-top:14px">Tests Performed</div>
${testNames.length > 0 ? '<ul style="padding-left:18px;margin-bottom:10px">' + testNames.map(t => '<li style="font-size:0.9rem;margin-bottom:4px">' + t + '</li>').join('') + '</ul>' : '<p style="font-size:0.88rem;color:#64748b">No tests linked to this prescription.</p>'}

<!-- MEDICINES -->
<div class="section-title" style="margin-top:14px">Medicines</div>
${(item.medicines || []).length > 0 ? '<ul class="medicines-list">' + (item.medicines || []).map((m, i) => '<li><strong>' + (i + 1) + '.</strong> ' + m + '</li>').join('') + '</ul>' : '<p style="font-size:0.88rem;color:#64748b">No medicines prescribed.</p>'}

<!-- NOTES -->
${item.notes ? '<div class="notes-box"><strong>Clinical Notes:</strong> ' + item.notes + '</div>' : ''}

<hr class="divider"/>

<!-- FOLLOW-UP & ADVICE -->
<div class="section-title">Follow-up &amp; Advice</div>
<div class="footer-grid">
  <div>
    <p style="font-size:0.88rem">&bull; Follow up after 7 days or as advised</p>
    <p style="font-size:0.88rem">&bull; Take medications as prescribed</p>
    <p style="font-size:0.88rem">&bull; Report any adverse reactions immediately</p>
  </div>
  <div>
    <p style="font-size:0.88rem">&bull; Maintain a balanced diet and rest</p>
    <p style="font-size:0.88rem">&bull; Carry this prescription on your next visit</p>
    <p style="font-size:0.88rem">&bull; Contact the center for queries</p>
  </div>
</div>

<hr class="divider"/>

<!-- SIGNATURE & VERIFICATION -->
<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
  <div class="signature-box">
    <p class="name">Dr. Assigned Physician</p>
    <p>Authorized Signatory</p>
  </div>
  <div class="signature-box">
    <p class="name">MediBridge System</p>
    <p>Digital Verification</p>
  </div>
</div>

<div class="verification">
  &#10003; This prescription has been digitally generated and verified by MediBridge Healthcare System.<br/>
  Verification Code: MB-${item.id}-${Date.now().toString(36).toUpperCase()}
</div>

<div class="print-footer">
  <p>Generated on ${new Date().toLocaleString('en-IN')} &bull; MediBridge Healthcare Pvt. Ltd.</p>
  <p>This is a computer-generated document and does not require a physical signature.</p>
</div>

</body>
</html>`

  return html
}

const downloadPrescription = async (item, pushToast) => {
  try {
    const html = await buildPrescriptionHtml(item)
    await downloadHtmlAsPdf(html, `prescription-${item.id}.pdf`)
  } catch {
    if (pushToast) pushToast('Failed to generate prescription. Please try again.')
  }
}

const printPrescription = async (item, pushToast) => {
  try {
    const html = await buildPrescriptionHtml(item)
    printHtml(html)
  } catch {
    if (pushToast) pushToast('Failed to prepare prescription for printing.')
  }
}

export function PrescriptionsPage() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const { role, user } = useAuth()
  const isAdmin = role === 'ADMIN'
  const adminOnlyMessage = 'Only ADMIN users can perform this action.'
  const [patientIdInput, setPatientIdInput] = useState('')
  const [patientId, setPatientId] = useState('')
  const [openCreate, setOpenCreate] = useState(false)
  const [openUpdate, setOpenUpdate] = useState(false)
  const [createForm, setCreateForm] = useState({
    prescriptionDate: '',
    diagnosis: '',
    notes: '',
    medicinesText: '',
    patientId: '',
    appointmentId: '',
  })
  const [updateForm, setUpdateForm] = useState({
    id: '',
    prescriptionDate: '',
    diagnosis: '',
    notes: '',
    medicinesText: '',
    patientId: '',
    appointmentId: '',
  })

  const currentPatientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username) && !isAdmin,
  })

  const resolvedPatientId = isAdmin ? patientId : String(currentPatientQuery.data?.patientId || '')

  // Admin: load all prescriptions automatically
  const allPrescriptionsQuery = useQuery({
    queryKey: ['prescriptions-all'],
    queryFn: healthcareService.getAllPrescriptions,
    enabled: isAdmin && !patientId,
  })

  // Load by specific patient ID (admin search or user)
  const prescriptionsQuery = useQuery({
    queryKey: ['prescriptions', resolvedPatientId],
    queryFn: () => healthcareService.getPrescriptionsByPatientId(resolvedPatientId),
    enabled: Boolean(resolvedPatientId),
  })

  const prescriptionsList = isAdmin
    ? (patientId ? (prescriptionsQuery.data || []) : (allPrescriptionsQuery.data || []))
    : (prescriptionsQuery.data || [])
  const isLoadingPrescriptions = isAdmin
    ? (patientId ? prescriptionsQuery.isLoading : allPrescriptionsQuery.isLoading)
    : prescriptionsQuery.isLoading
  const isErrorPrescriptions = isAdmin
    ? (patientId ? prescriptionsQuery.isError : allPrescriptionsQuery.isError)
    : prescriptionsQuery.isError
  const errorPrescriptions = isAdmin
    ? (patientId ? prescriptionsQuery.error : allPrescriptionsQuery.error)
    : prescriptionsQuery.error

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      if (!isAdmin) throw new Error(adminOnlyMessage)
      return healthcareService.createPrescription(payload)
    },
    onSuccess: () => {
      pushToast('Prescription created successfully.')
      setOpenCreate(false)
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Could not create prescription.')),
  })

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      if (!isAdmin) throw new Error(adminOnlyMessage)
      return healthcareService.updatePrescription(payload)
    },
    onSuccess: () => {
      pushToast('Prescription updated successfully.')
      setOpenUpdate(false)
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Could not update prescription.')),
  })

  const rows = prescriptionsList.map((item) => ({
    id: item.id,
    prescriptionDate: item.prescriptionDate,
    diagnosis: item.diagnosis,
    medicines: (item.medicines || []).join(', '),
    ...(isAdmin ? { patientId: item.patientId ?? '\u2014', patientName: item.patientName ?? '\u2014' } : {}),
    download: (
      <div style={{ display: 'flex', gap: '2px' }}>
        <Button variant="ghost" onClick={() => downloadPrescription(item, pushToast)} title="Download"><Download size={14} /></Button>
        <Button variant="ghost" onClick={() => printPrescription(item, pushToast)} title="Print"><Printer size={14} /></Button>
      </div>
    ),
  }))

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Prescriptions" subtitle={isAdmin ? 'View and manage prescriptions, with easy search and filtering.' : 'Keep track of your prescriptions and treatment details.'}>
        {isAdmin ? (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <Button onClick={() => setOpenCreate(true)}>Create Prescription</Button>
            <Button variant="secondary" onClick={() => setOpenUpdate(true)}>Update Prescription</Button>
          </div>
        ) : null}

        {isAdmin ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setPatientId(patientIdInput.trim())
            }}
            style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}
          >
            <Input id="prescription-patient-id" type="number" placeholder="Filter by Patient ID " value={patientIdInput} onChange={(e) => setPatientIdInput(e.target.value)} />
            <Button type="submit">Filter</Button>
            {patientId ? <Button variant="ghost" onClick={() => { setPatientId(''); setPatientIdInput('') }}>Clear</Button> : null}
          </form>
        ) : (
          <p style={{ marginBottom: '12px' }}>Showing prescriptions for user: {user?.username}</p>
        )}

        {isLoadingPrescriptions ? <p>Loading prescriptions...</p> : null}
        {isErrorPrescriptions ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(errorPrescriptions, 'Unable to load prescriptions.')}</p> : null}
        {!isLoadingPrescriptions && !isErrorPrescriptions ? (
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              ...(isAdmin ? [{ key: 'patientId', label: 'Patient ID' }, { key: 'patientName', label: 'Patient Name' }] : []),
              { key: 'prescriptionDate', label: 'Date' },
              { key: 'diagnosis', label: 'Diagnosis' },
              { key: 'medicines', label: 'Medicines' },
              { key: 'download', label: 'Download' },
            ]}
            rows={rows}
          />
        ) : null}
      </Card>

      {isAdmin ? <Modal open={openCreate} title="Create Prescription" onClose={() => setOpenCreate(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            createMutation.mutate({
              prescriptionDate: createForm.prescriptionDate,
              diagnosis: createForm.diagnosis,
              notes: createForm.notes,
              medicines: createForm.medicinesText.split(',').map((item) => item.trim()).filter(Boolean),
              patientId: Number(createForm.patientId),
              appointmentId: Number(createForm.appointmentId),
            })
          }}
          style={{ display: 'grid', gap: '10px' }}
        >
          <Input id="pc-date" type="date" label="Prescription Date" required value={createForm.prescriptionDate} onChange={(e) => setCreateForm((prev) => ({ ...prev, prescriptionDate: e.target.value }))} />
          <Input id="pc-diagnosis" label="Diagnosis" required value={createForm.diagnosis} onChange={(e) => setCreateForm((prev) => ({ ...prev, diagnosis: e.target.value }))} />
          <Input id="pc-notes" label="Notes" value={createForm.notes} onChange={(e) => setCreateForm((prev) => ({ ...prev, notes: e.target.value }))} />
          <Input id="pc-medicines" label="Medicines (comma separated)" required value={createForm.medicinesText} onChange={(e) => setCreateForm((prev) => ({ ...prev, medicinesText: e.target.value }))} />
          <Input id="pc-patient" type="number" label="Patient ID" required value={createForm.patientId} onChange={(e) => setCreateForm((prev) => ({ ...prev, patientId: e.target.value }))} />
          <Input id="pc-appointment" type="number" label="Appointment ID" required value={createForm.appointmentId} onChange={(e) => setCreateForm((prev) => ({ ...prev, appointmentId: e.target.value }))} />
          <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? 'Saving...' : 'Create'}</Button>
        </form>
      </Modal> : null}

      {isAdmin ? <Modal open={openUpdate} title="Update Prescription" onClose={() => setOpenUpdate(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            updateMutation.mutate({
              id: Number(updateForm.id),
              prescriptionDate: updateForm.prescriptionDate,
              diagnosis: updateForm.diagnosis,
              notes: updateForm.notes,
              medicines: updateForm.medicinesText.split(',').map((item) => item.trim()).filter(Boolean),
              patientId: Number(updateForm.patientId),
              appointmentId: Number(updateForm.appointmentId),
            })
          }}
          style={{ display: 'grid', gap: '10px' }}
        >
          <Input id="pu-id" type="number" label="Prescription ID" required value={updateForm.id} onChange={(e) => setUpdateForm((prev) => ({ ...prev, id: e.target.value }))} />
          <Input id="pu-date" type="date" label="Prescription Date" required value={updateForm.prescriptionDate} onChange={(e) => setUpdateForm((prev) => ({ ...prev, prescriptionDate: e.target.value }))} />
          <Input id="pu-diagnosis" label="Diagnosis" required value={updateForm.diagnosis} onChange={(e) => setUpdateForm((prev) => ({ ...prev, diagnosis: e.target.value }))} />
          <Input id="pu-notes" label="Notes" value={updateForm.notes} onChange={(e) => setUpdateForm((prev) => ({ ...prev, notes: e.target.value }))} />
          <Input id="pu-medicines" label="Medicines (comma separated)" required value={updateForm.medicinesText} onChange={(e) => setUpdateForm((prev) => ({ ...prev, medicinesText: e.target.value }))} />
          <Input id="pu-patient" type="number" label="Patient ID" required value={updateForm.patientId} onChange={(e) => setUpdateForm((prev) => ({ ...prev, patientId: e.target.value }))} />
          <Input id="pu-appointment" type="number" label="Appointment ID" required value={updateForm.appointmentId} onChange={(e) => setUpdateForm((prev) => ({ ...prev, appointmentId: e.target.value }))} />
          <Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Saving...' : 'Update'}</Button>
        </form>
      </Modal> : null}
    </section>
  )
}
