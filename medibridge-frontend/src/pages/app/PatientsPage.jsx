import { useState, useMemo, useRef, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Table } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Select'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useToast } from '../../components/ui/ToastProvider'
import { useAuth } from '../../hooks/useAuth'
import { UserCircle2, Phone, Mail, Calendar, Heart, Stethoscope, Pill, FlaskConical, ChevronDown, ChevronUp, Droplet, Pencil, Ruler, Weight, Camera, ShieldAlert, Scissors, AlertTriangle } from 'lucide-react'
import { SearchFilter } from '../../components/ui/SearchFilter'

const bmiCategory = (bmi) => {
  if (bmi == null) return null
  if (bmi < 18.5) return { label: 'Underweight', color: '#d97706' }
  if (bmi < 25) return { label: 'Normal', color: '#16a34a' }
  if (bmi < 30) return { label: 'Overweight', color: '#ea580c' }
  return { label: 'Obese', color: '#dc2626' }
}

const GENDER_OPTIONS = [
  { value: '', label: 'Select Gender' },
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Others', label: 'Others' },
]

const BLOOD_GROUP_OPTIONS = [
  { value: '', label: 'Select Blood Group' },
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
]

/* ══════════════════════════════════════════════════
   ADMIN — list ALL patients immediately, register, update
   ══════════════════════════════════════════════════ */
function AdminPatients() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [openUpdate, setOpenUpdate] = useState(false)
  const [updateForm, setUpdateForm] = useState({ patientId: '', name: '', phoneNo: '', age: '', gender: '', email: '', bloodGroup: '', heightCm: '', weightKg: '', existingConditions: '', pastSurgeries: '', allergies: '', userId: '' })

  const allPatientsQuery = useQuery({
    queryKey: ['patients-all'],
    queryFn: healthcareService.getAllPatients,
  })

  const updateMutation = useMutation({
    mutationFn: healthcareService.updatePatient,
    onSuccess: () => { pushToast('Patient updated.'); setOpenUpdate(false); queryClient.invalidateQueries({ queryKey: ['patients-all'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Could not update patient.')),
  })

  const allPatients = allPatientsQuery.data || []

  const rows = allPatients.map((p) => ({
    patientId: p.patientId,
    name: p.name,
    email: p.email,
    phone: p.phoneNo,
    age: p.age,
    gender: p.gender,
    bloodGroup: p.bloodGroup || '-',
    height: p.heightCm != null ? `${p.heightCm}` : '-',
    weight: p.weightKg != null ? `${p.weightKg}` : '-',
    bmi: p.bmi != null ? `${p.bmi}` : '-',
    userId: p.userId,
    actions: (
      <Button variant="ghost" onClick={() => {
        setUpdateForm({ patientId: p.patientId, name: p.name, phoneNo: p.phoneNo, age: p.age, gender: p.gender, email: p.email, bloodGroup: p.bloodGroup || '', heightCm: p.heightCm != null ? String(p.heightCm) : '', weightKg: p.weightKg != null ? String(p.weightKg) : '', existingConditions: p.existingConditions || '', pastSurgeries: p.pastSurgeries || '', allergies: p.allergies || '', userId: p.userId })
        setOpenUpdate(true)
      }}>Edit</Button>
    ),
  }))

  const filteredRows = filterText
    ? rows.filter((r) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') return String(r.name).toLowerCase().includes(term) || String(r.email).toLowerCase().includes(term) || String(r.patientId).includes(term) || String(r.phone).includes(term)
        if (searchField === 'name') return String(r.name).toLowerCase().includes(term)
        if (searchField === 'email') return String(r.email).toLowerCase().includes(term)
        if (searchField === 'phone') return String(r.phone).includes(term)
        if (searchField === 'id') return String(r.patientId).includes(term)
        return true
      })
    : rows

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="All Registered Patients" subtitle={`${allPatients.length} patients in the system.`}>

        {allPatients.length > 5 ? (
          <SearchFilter id="patient" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
            { key: 'all', label: 'All' },
            { key: 'name', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'phone', label: 'Phone' },
            { key: 'id', label: 'Patient ID' },
          ]} />
        ) : null}

        {allPatientsQuery.isLoading ? <p>Loading patients...</p> : null}
        {allPatientsQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(allPatientsQuery.error, 'Unable to load patients.')}</p> : null}
        {!allPatientsQuery.isLoading && !allPatientsQuery.isError ? (
          filteredRows.length > 0 ? (
            <Table
              columns={[
                { key: 'patientId', label: 'ID' },
                { key: 'name', label: 'Name' },
                { key: 'email', label: 'Email' },
                { key: 'phone', label: 'Phone' },
                { key: 'age', label: 'Age' },
                { key: 'gender', label: 'Gender' },
                { key: 'bloodGroup', label: 'Blood Group' },
                { key: 'height', label: 'Height (cm)' },
                { key: 'weight', label: 'Weight (kg)' },
                { key: 'bmi', label: 'BMI' },
                { key: 'userId', label: 'User ID' },
                { key: 'actions', label: 'Actions' },
              ]}
              rows={filteredRows}
            />
          ) : <p style={{ color: 'var(--text-secondary)' }}>No patients found.</p>
        ) : null}
      </Card>



      {/* Update Modal */}
      <Modal open={openUpdate} title="Update Patient" onClose={() => setOpenUpdate(false)}>
        <form onSubmit={(e) => { e.preventDefault(); updateMutation.mutate({ ...updateForm, patientId: Number(updateForm.patientId), age: Number(updateForm.age), heightCm: updateForm.heightCm ? Number(updateForm.heightCm) : null, weightKg: updateForm.weightKg ? Number(updateForm.weightKg) : null, userId: Number(updateForm.userId) }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="up-id" type="number" label="Patient ID" required readOnly value={updateForm.patientId} />
          <Input id="up-name" label="Name" required value={updateForm.name} onChange={(e) => setUpdateForm((p) => ({ ...p, name: e.target.value }))} />
          <Input id="up-phone" label="Phone" required value={updateForm.phoneNo} onChange={(e) => setUpdateForm((p) => ({ ...p, phoneNo: e.target.value }))} />
          <Input id="up-age" type="number" label="Age" required value={updateForm.age} onChange={(e) => setUpdateForm((p) => ({ ...p, age: e.target.value }))} />
          <Select id="up-gender" label="Gender" required value={updateForm.gender} onChange={(e) => setUpdateForm((p) => ({ ...p, gender: e.target.value }))} options={GENDER_OPTIONS} />
          <Input id="up-email" type="email" label="Email" required value={updateForm.email} onChange={(e) => setUpdateForm((p) => ({ ...p, email: e.target.value }))} />
          <Select id="up-blood" label="Blood Group" value={updateForm.bloodGroup} onChange={(e) => setUpdateForm((p) => ({ ...p, bloodGroup: e.target.value }))} options={BLOOD_GROUP_OPTIONS} />
          <Input id="up-height" type="number" label="Height (cm)" value={updateForm.heightCm} onChange={(e) => setUpdateForm((p) => ({ ...p, heightCm: e.target.value }))} />
          <Input id="up-weight" type="number" label="Weight (kg)" value={updateForm.weightKg} onChange={(e) => setUpdateForm((p) => ({ ...p, weightKg: e.target.value }))} />
          <Input id="up-conditions" label="Existing Conditions" placeholder="e.g. Diabetes, BP, Asthma" value={updateForm.existingConditions} onChange={(e) => setUpdateForm((p) => ({ ...p, existingConditions: e.target.value }))} />
          <Input id="up-surgeries" label="Past Surgeries" placeholder="e.g. Appendectomy (2020)" value={updateForm.pastSurgeries} onChange={(e) => setUpdateForm((p) => ({ ...p, pastSurgeries: e.target.value }))} />
          <Input id="up-allergies" label="Allergies" placeholder="e.g. Penicillin, Peanuts" value={updateForm.allergies} onChange={(e) => setUpdateForm((p) => ({ ...p, allergies: e.target.value }))} />
          <Input id="up-userid" type="number" label="User ID" required value={updateForm.userId} onChange={(e) => setUpdateForm((p) => ({ ...p, userId: e.target.value }))} />
          <Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Saving...' : 'Update'}</Button>
        </form>
      </Modal>
    </section>
  )
}

/* ══════════════════════════════════════════════════
   USER — view own profile, register
   ══════════════════════════════════════════════════ */
function UserPatients() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const { user } = useAuth()
  const [openCreate, setOpenCreate] = useState(false)
  const [openEdit, setOpenEdit] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', phoneNo: '', age: '', gender: '', email: '', bloodGroup: '', heightCm: '', weightKg: '', existingConditions: '', pastSurgeries: '', allergies: '' })
  const [createForm, setCreateForm] = useState({ name: '', phoneNo: '', age: '', gender: '', email: '', bloodGroup: '', heightCm: '', weightKg: '', existingConditions: '', pastSurgeries: '', allergies: '', userId: '' })
  const fileInputRef = useRef(null)
  const [avatarUrl, setAvatarUrl] = useState(null)
  const [imgVersion, setImgVersion] = useState(0)

  useEffect(() => {
    if (user?.username) {
      healthcareService.getProfileImage(user.username)
        .then((url) => setAvatarUrl(url))
        .catch(() => setAvatarUrl(null))
    }
  }, [user?.username, imgVersion])

  // Auto-fill userId from auth context when opening the form
  const handleOpenRegister = () => {
    setCreateForm((prev) => ({ ...prev, userId: user?.id != null ? String(user.id) : '' }))
    setOpenCreate(true)
  }

  const myPatientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
    retry: false,
  })

  const hasProfile = Boolean(myPatientQuery.data?.patientId)
  const patient = myPatientQuery.data

  const registerMutation = useMutation({
    mutationFn: healthcareService.registerPatient,
    onSuccess: () => { pushToast('Patient registered.'); setOpenCreate(false); setCreateForm({ name: '', phoneNo: '', age: '', gender: '', email: '', bloodGroup: '', heightCm: '', weightKg: '', existingConditions: '', pastSurgeries: '', allergies: '', userId: '' }); queryClient.invalidateQueries({ queryKey: ['patient'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Could not register patient.')),
  })

  const updateMutation = useMutation({
    mutationFn: healthcareService.updatePatient,
    onSuccess: () => { pushToast('Profile updated.'); setOpenEdit(false); queryClient.invalidateQueries({ queryKey: ['patient'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Could not update profile.')),
  })

  const uploadImageMutation = useMutation({
    mutationFn: (file) => healthcareService.uploadProfileImage(user?.username, file),
    onSuccess: () => { pushToast('Profile picture updated.'); setImgVersion((v) => v + 1); queryClient.invalidateQueries({ queryKey: ['patient'] }) },
    onError: (e) => pushToast(readErrorMessage(e, 'Could not upload image.')),
  })

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { pushToast('Image must be under 5MB.'); return }
    uploadImageMutation.mutate(file)
  }

  const handleOpenEdit = () => {
    if (!patient) return
    setEditForm({
      name: patient.name || '',
      phoneNo: patient.phoneNo || '',
      age: patient.age != null ? String(patient.age) : '',
      gender: patient.gender || '',
      email: patient.email || '',
      bloodGroup: patient.bloodGroup || '',
      heightCm: patient.heightCm != null ? String(patient.heightCm) : '',
      weightKg: patient.weightKg != null ? String(patient.weightKg) : '',
      existingConditions: patient.existingConditions || '',
      pastSurgeries: patient.pastSurgeries || '',
      allergies: patient.allergies || '',
    })
    setOpenEdit(true)
  }

  /* ── Medical History Timeline data ── */
  const patientId = patient?.patientId
  const [timelineExpanded, setTimelineExpanded] = useState(true)

  const appointmentsQuery = useQuery({
    queryKey: ['timeline-appointments', user?.username],
    queryFn: () => healthcareService.getAppointmentsByUsername(user?.username || ''),
    enabled: Boolean(patientId),
  })
  const prescriptionsQuery = useQuery({
    queryKey: ['timeline-prescriptions', patientId],
    queryFn: () => healthcareService.getPrescriptionsByPatientId(patientId),
    enabled: Boolean(patientId),
  })
  const testResultsQuery = useQuery({
    queryKey: ['timeline-testresults', patientId],
    queryFn: () => healthcareService.getTestResultsByPatientId(patientId),
    enabled: Boolean(patientId),
  })

  const timelineItems = useMemo(() => {
    const items = []
    const appts = appointmentsQuery.data || []
    const prescriptions = prescriptionsQuery.data || []
    const testResults = testResultsQuery.data || []

    // Build a map of appointmentId → appointmentDate for test results
    const apptDateMap = {}
    appts.forEach((a) => { apptDateMap[a.id] = a.appointmentDate })

    appts.forEach((a) => {
      items.push({
        type: 'appointment',
        date: a.appointmentDate || '1970-01-01',
        id: a.id,
        icon: Stethoscope,
        color: '#1d4ed8',
        bg: '#eff6ff',
        title: `Appointment #${a.id}`,
        detail: `Status: ${a.approvalStatus || 'N/A'}`,
        sub: a.centerId ? `Center ID: ${a.centerId}` : null,
      })
    })
    prescriptions.forEach((p) => {
      items.push({
        type: 'prescription',
        date: p.prescriptionDate || '1970-01-01',
        id: p.id,
        icon: Pill,
        color: '#059669',
        bg: '#ecfdf5',
        title: `Prescription #${p.id}`,
        detail: p.diagnosis ? `Diagnosis: ${p.diagnosis}` : 'No diagnosis',
        sub: (p.medicines || []).length > 0 ? `${p.medicines.length} medicine(s)` : null,
      })
    })
    testResults.forEach((t) => {
      items.push({
        type: 'testResult',
        date: apptDateMap[t.appointmentId] || '1970-01-01',
        id: t.id,
        icon: FlaskConical,
        color: '#d97706',
        bg: '#fffbeb',
        title: `Test Result #${t.id}`,
        detail: `Reading: ${t.testReading ?? 'N/A'} — ${t.condition || 'N/A'}`,
        sub: t.appointmentId ? `Appointment #${t.appointmentId}` : null,
      })
    })

    items.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0))
    return items
  }, [appointmentsQuery.data, prescriptionsQuery.data, testResultsQuery.data])

  const timelineLoading = appointmentsQuery.isLoading || prescriptionsQuery.isLoading || testResultsQuery.isLoading

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px', maxWidth: '900px' }}>
      <Card title="My Patient Profile" subtitle="View and manage your personal and health information.">
        {myPatientQuery.isLoading ? <p>Loading your profile...</p> : null}
        {myPatientQuery.isError && !hasProfile ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <UserCircle2 size={48} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
            <h3 style={{ marginBottom: '6px' }}>No patient profile yet</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontSize: '0.9rem' }}>
              Register as a patient to book appointments, view test results, and purchase health plans.
            </p>
            <Button onClick={handleOpenRegister}>Register as Patient</Button>
          </div>
        ) : null}
        {hasProfile ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={handleOpenEdit} style={{ fontSize: '0.85rem', padding: '6px 12px' }}><Pencil size={14} style={{ marginRight: '4px' }} /> Edit Profile</Button>
          </div>
        ) : null}
      </Card>

      {patient ? (
        <div className="grid grid-2">
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
              <div style={{ position: 'relative', width: '56px', height: '56px' }}>
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile"
                    style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-soft)' }}
                  />
                ) : (
                  <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--brand-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <UserCircle2 size={32} style={{ color: 'var(--brand-600)' }} />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '22px', height: '22px', borderRadius: '50%', background: 'var(--brand-600)', border: '2px solid var(--surface, #fff)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}
                  title="Upload photo"
                >
                  <Camera size={11} style={{ color: '#fff' }} />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
              </div>
              <div>
                <h3 style={{ margin: 0 }}>{patient.name}</h3>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Patient ID: {patient.patientId}</span>
              </div>
            </div>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Mail size={16} style={{ color: 'var(--text-muted)' }} /><span>{patient.email || '-'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Phone size={16} style={{ color: 'var(--text-muted)' }} /><span>{patient.phoneNo || '-'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <UserCircle2 size={16} style={{ color: 'var(--text-muted)' }} /><span>User ID: <strong>{patient.userId ?? '-'}</strong></span>
              </div>
            </div>
          </Card>
          <Card>
            <h4 style={{ marginTop: 0, marginBottom: '14px', color: 'var(--text-secondary)' }}>Clinical Details</h4>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Calendar size={16} style={{ color: 'var(--text-muted)' }} /><span>Age: <strong>{patient.age ?? '-'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Heart size={16} style={{ color: 'var(--text-muted)' }} /><span>Gender: <strong>{patient.gender || '-'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Droplet size={16} style={{ color: 'var(--text-muted)' }} /><span>Blood Group: <strong>{patient.bloodGroup || '-'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Ruler size={16} style={{ color: 'var(--text-muted)' }} /><span>Height: <strong>{patient.heightCm != null ? `${patient.heightCm} cm` : '-'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Weight size={16} style={{ color: 'var(--text-muted)' }} /><span>Weight: <strong>{patient.weightKg != null ? `${patient.weightKg} kg` : '-'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Stethoscope size={16} style={{ color: 'var(--text-muted)' }} /><span>BMI: <strong>{patient.bmi != null ? patient.bmi : '-'}</strong>{bmiCategory(patient.bmi) ? <span style={{ marginLeft: '8px', padding: '2px 8px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, color: bmiCategory(patient.bmi).color, background: `${bmiCategory(patient.bmi).color}15`, border: `1px solid ${bmiCategory(patient.bmi).color}40` }}>{bmiCategory(patient.bmi).label}</span> : null}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <ShieldAlert size={16} style={{ color: 'var(--text-muted)' }} /><span>Conditions: <strong>{patient.existingConditions || '-'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <Scissors size={16} style={{ color: 'var(--text-muted)' }} /><span>Past Surgeries: <strong>{patient.pastSurgeries || '-'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                <AlertTriangle size={16} style={{ color: 'var(--text-muted)' }} /><span>Allergies: <strong>{patient.allergies || '-'}</strong></span>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ── Medical History Timeline ── */}
      {patient ? (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: timelineExpanded ? '20px' : 0 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Medical History Timeline</h3>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {timelineItems.length} events — appointments, prescriptions &amp; test results
              </span>
            </div>
            <Button variant="ghost" onClick={() => setTimelineExpanded((v) => !v)} style={{ padding: '6px' }}>
              {timelineExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </Button>
          </div>

          {timelineExpanded && (
            <>
              {timelineLoading ? <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Loading history...</p> : null}

              {!timelineLoading && timelineItems.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '20px 0' }}>
                  No medical history found yet. Book an appointment to get started.
                </p>
              ) : null}

              {!timelineLoading && timelineItems.length > 0 ? (
                <div style={{ position: 'relative', paddingLeft: '32px' }}>
                  {/* Vertical line */}
                  <div style={{ position: 'absolute', left: '11px', top: '4px', bottom: '4px', width: '2px', background: 'var(--border, #e2e8f0)', borderRadius: '2px' }} />

                  {timelineItems.map((item, idx) => {
                    const Icon = item.icon
                    return (
                      <div key={`${item.type}-${item.id}`} style={{ position: 'relative', paddingBottom: idx < timelineItems.length - 1 ? '24px' : '0' }}>
                        {/* Dot / Icon */}
                        <div style={{
                          position: 'absolute', left: '-32px', top: '2px',
                          width: '24px', height: '24px', borderRadius: '50%',
                          background: item.bg, border: `2px solid ${item.color}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          zIndex: 1,
                        }}>
                          <Icon size={12} style={{ color: item.color }} />
                        </div>

                        {/* Content */}
                        <div style={{
                          background: item.bg, border: `1px solid ${item.color}22`,
                          borderRadius: '10px', padding: '12px 16px',
                          transition: 'box-shadow 0.2s',
                        }}
                          onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 2px 8px ${item.color}22` }}
                          onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.92rem', color: item.color }}>{item.title}</span>
                            <span style={{
                              fontSize: '0.75rem', color: 'var(--text-muted)',
                              background: 'var(--surface, #f8fafc)', padding: '2px 8px', borderRadius: '6px',
                              fontFamily: 'monospace',
                            }}>
                              {item.date !== '1970-01-01' ? item.date : 'No date'}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary, #475569)' }}>{item.detail}</p>
                          {item.sub ? <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)' }}>{item.sub}</p> : null}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : null}
            </>
          )}
        </Card>
      ) : null}

      <Modal open={openCreate} title="Register Patient" onClose={() => setOpenCreate(false)}>
        <form onSubmit={(e) => { e.preventDefault(); registerMutation.mutate({ ...createForm, age: Number(createForm.age), heightCm: createForm.heightCm ? Number(createForm.heightCm) : null, weightKg: createForm.weightKg ? Number(createForm.weightKg) : null, userId: Number(createForm.userId) }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="p-name" label="Name" required value={createForm.name} onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))} />
          <Input id="p-phone" label="Phone" required value={createForm.phoneNo} onChange={(e) => setCreateForm((p) => ({ ...p, phoneNo: e.target.value }))} />
          <Input id="p-age" type="number" label="Age" required value={createForm.age} onChange={(e) => setCreateForm((p) => ({ ...p, age: e.target.value }))} />
          <Select id="p-gender" label="Gender" required value={createForm.gender} onChange={(e) => setCreateForm((p) => ({ ...p, gender: e.target.value }))} options={GENDER_OPTIONS} />
          <Input id="p-email" type="email" label="Email" required value={createForm.email} onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))} />
          <Select id="p-blood" label="Blood Group" value={createForm.bloodGroup} onChange={(e) => setCreateForm((p) => ({ ...p, bloodGroup: e.target.value }))} options={BLOOD_GROUP_OPTIONS} />
          <Input id="p-height" type="number" label="Height (cm)" value={createForm.heightCm} onChange={(e) => setCreateForm((p) => ({ ...p, heightCm: e.target.value }))} />
          <Input id="p-weight" type="number" label="Weight (kg)" value={createForm.weightKg} onChange={(e) => setCreateForm((p) => ({ ...p, weightKg: e.target.value }))} />
          <Input id="p-conditions" label="Existing Conditions" placeholder="e.g. Diabetes, BP, Asthma" value={createForm.existingConditions} onChange={(e) => setCreateForm((p) => ({ ...p, existingConditions: e.target.value }))} />
          <Input id="p-surgeries" label="Past Surgeries" placeholder="e.g. Appendectomy (2020)" value={createForm.pastSurgeries} onChange={(e) => setCreateForm((p) => ({ ...p, pastSurgeries: e.target.value }))} />
          <Input id="p-allergies" label="Allergies" placeholder="e.g. Penicillin, Peanuts" value={createForm.allergies} onChange={(e) => setCreateForm((p) => ({ ...p, allergies: e.target.value }))} />
          <Input id="p-userid" type="number" label="User ID" required readOnly={Boolean(user?.id)} value={createForm.userId} onChange={(e) => setCreateForm((p) => ({ ...p, userId: e.target.value }))} />
          <Button type="submit" disabled={registerMutation.isPending}>{registerMutation.isPending ? 'Saving...' : 'Register'}</Button>
        </form>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal open={openEdit} title="Edit Profile" onClose={() => setOpenEdit(false)}>
        <form onSubmit={(e) => { e.preventDefault(); updateMutation.mutate({ patientId: patient?.patientId, ...editForm, age: Number(editForm.age), heightCm: editForm.heightCm ? Number(editForm.heightCm) : null, weightKg: editForm.weightKg ? Number(editForm.weightKg) : null, userId: patient?.userId }) }} style={{ display: 'grid', gap: '10px' }}>
          <Input id="ep-name" label="Name" required value={editForm.name} onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))} />
          <Input id="ep-phone" label="Phone" required value={editForm.phoneNo} onChange={(e) => setEditForm((p) => ({ ...p, phoneNo: e.target.value }))} />
          <Input id="ep-age" type="number" label="Age" required value={editForm.age} onChange={(e) => setEditForm((p) => ({ ...p, age: e.target.value }))} />
          <Select id="ep-gender" label="Gender" required value={editForm.gender} onChange={(e) => setEditForm((p) => ({ ...p, gender: e.target.value }))} options={GENDER_OPTIONS} />
          <Input id="ep-email" type="email" label="Email" required value={editForm.email} onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))} />
          <Select id="ep-blood" label="Blood Group" value={editForm.bloodGroup} onChange={(e) => setEditForm((p) => ({ ...p, bloodGroup: e.target.value }))} options={BLOOD_GROUP_OPTIONS} />
          <Input id="ep-height" type="number" label="Height (cm)" value={editForm.heightCm} onChange={(e) => setEditForm((p) => ({ ...p, heightCm: e.target.value }))} />
          <Input id="ep-weight" type="number" label="Weight (kg)" value={editForm.weightKg} onChange={(e) => setEditForm((p) => ({ ...p, weightKg: e.target.value }))} />
          <Input id="ep-conditions" label="Existing Conditions" placeholder="e.g. Diabetes, BP, Asthma" value={editForm.existingConditions} onChange={(e) => setEditForm((p) => ({ ...p, existingConditions: e.target.value }))} />
          <Input id="ep-surgeries" label="Past Surgeries" placeholder="e.g. Appendectomy (2020)" value={editForm.pastSurgeries} onChange={(e) => setEditForm((p) => ({ ...p, pastSurgeries: e.target.value }))} />
          <Input id="ep-allergies" label="Allergies" placeholder="e.g. Penicillin, Peanuts" value={editForm.allergies} onChange={(e) => setEditForm((p) => ({ ...p, allergies: e.target.value }))} />
          <Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Saving...' : 'Update Profile'}</Button>
        </form>
      </Modal>
    </section>
  )
}

export function PatientsPage() {
  const { role } = useAuth()
  return role === 'ADMIN' ? <AdminPatients /> : <UserPatients />
}
