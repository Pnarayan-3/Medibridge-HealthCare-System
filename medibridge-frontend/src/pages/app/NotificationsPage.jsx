import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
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
import { AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react'

const STATUS_BADGE = {
  SENT: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
  FAILED: { bg: '#fef2f2', color: '#dc2626', border: '#f87171' },
}

/* ══════════════════════════════════════════════════
   ADMIN NOTIFICATIONS — send + browse
   ══════════════════════════════════════════════════ */
function AdminNotifications() {
  const { pushToast } = useToast()
  const [patientIdInput, setPatientIdInput] = useState('')
  const [patientId, setPatientId] = useState('')
  const [openSend, setOpenSend] = useState(false)
  const [notifType, setNotifType] = useState('APPOINTMENT_REMINDER')
  const [sendForm, setSendForm] = useState({ patientId: '', appointmentId: '', email: '', phone: '', message: '' })
  const [smsConfirmed, setSmsConfirmed] = useState(false)
  const [smsSentResult, setSmsSentResult] = useState(null)
  const [smsHistory, setSmsHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('smsHistory') || '[]') } catch { return [] }
  })
  const [smsPhoneStatus, setSmsPhoneStatus] = useState(null) // null | 'checking' | { matched: false } | { matched: true, patient, hasPlan }

  // Fetch patients + purchased plans for SMS phone validation
  const allPatientsQuery = useQuery({ queryKey: ['patients-all'], queryFn: healthcareService.getAllPatients })
  const allPlansQuery2 = useQuery({ queryKey: ['purchased-plans-all-notif'], queryFn: healthcareService.getAllPurchasedPlans })

  // Load ALL notification logs automatically
  const allLogsQuery = useQuery({
    queryKey: ['notifications-all'],
    queryFn: healthcareService.getAllNotificationLogs,
    enabled: !patientId,
  })

  // Filter by patient ID when specified
  const patientLogsQuery = useQuery({
    queryKey: ['notifications', patientId],
    queryFn: () => healthcareService.getNotificationsByPatientId(patientId),
    enabled: Boolean(patientId),
  })

  const logs = patientId ? (patientLogsQuery.data || []) : (allLogsQuery.data || [])
  const isLoadingLogs = patientId ? patientLogsQuery.isLoading : allLogsQuery.isLoading
  const isErrorLogs = patientId ? patientLogsQuery.isError : allLogsQuery.isError
  const errorLogs = patientId ? patientLogsQuery.error : allLogsQuery.error

  const appointmentReminderMutation = useMutation({
    mutationFn: ({ patientId: pid, appointmentId: aid }) => healthcareService.sendAppointmentReminder(pid, aid),
    onSuccess: () => { pushToast('Appointment reminder sent.'); setOpenSend(false) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to send reminder.')),
  })
  const testResultMutation = useMutation({
    mutationFn: (pid) => healthcareService.sendTestResultNotification(pid),
    onSuccess: () => { pushToast('Test result notification sent.'); setOpenSend(false) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to send notification.')),
  })
  const emailMutation = useMutation({
    mutationFn: ({ email, message }) => healthcareService.sendEmailNotification(email, message),
    onSuccess: () => { pushToast('Email notification sent.'); setOpenSend(false) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to send email.')),
  })
  const smsMutation = useMutation({
    mutationFn: ({ phone, message }) => healthcareService.sendSmsNotification(phone, message),
    onSuccess: () => { pushToast('SMS notification sent.'); setOpenSend(false) },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to send SMS.')),
  })

  const isSending = appointmentReminderMutation.isPending || testResultMutation.isPending || emailMutation.isPending || smsMutation.isPending

  const validateSmsPhone = (phone) => {
    const patients = allPatientsQuery.data || []
    const plans = allPlansQuery2.data || []
    const normalizedPhone = phone.trim()
    const matchedPatient = patients.find((p) => p.phoneNo === normalizedPhone)
    if (!matchedPatient) {
      return { matched: false }
    }
    const activePlan = plans.find(
      (p) => p.patientId === matchedPatient.patientId && p.status === 'ACTIVE' && (p.healthPlanName || '').toLowerCase().includes('sms')
    )
    return { matched: true, patient: matchedPatient, hasPlan: Boolean(activePlan) }
  }

  const handleSend = (e) => {
    e.preventDefault()
    if (notifType === 'APPOINTMENT_REMINDER') {
      appointmentReminderMutation.mutate({ patientId: sendForm.patientId, appointmentId: sendForm.appointmentId })
    } else if (notifType === 'TEST_RESULT') {
      testResultMutation.mutate(sendForm.patientId)
    } else if (notifType === 'EMAIL') {
      emailMutation.mutate({ email: sendForm.email, message: sendForm.message })
    } else if (notifType === 'SMS') {
      // Step 1: Validate phone
      if (!smsPhoneStatus || smsPhoneStatus === 'checking') {
        const result = validateSmsPhone(sendForm.phone)
        setSmsPhoneStatus(result)
        if (!result.matched || !result.hasPlan) return
      }
      // Step 2: Confirm charges
      if (!smsConfirmed) {
        setSmsConfirmed(true)
        return
      }
      // Step 3: Send (dummy)
      const entry = { id: Date.now(), phone: sendForm.phone, message: sendForm.message, patient: smsPhoneStatus?.patient?.name || 'Unknown', sentAt: new Date().toLocaleString('en-IN') }
      setSmsHistory((prev) => { const next = [entry, ...prev]; localStorage.setItem('smsHistory', JSON.stringify(next)); return next })
      setSmsSentResult(entry)
      setSmsConfirmed(false)
      pushToast('SMS sent successfully (demo).')
    }
  }

  const rows = logs.map((item) => {
    const badge = STATUS_BADGE[item.status] || { bg: '#f1f5f9', color: '#64748b', border: '#cbd5e1' }
    const displayStatus = item.status === 'SENT' ? 'Sent' : item.status
    return {
      id: item.id,
      type: item.notificationType,
      recipient: item.recipient,
      patientId: item.patientId ?? '—',
      status: (
        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
          {displayStatus}
        </span>
      ),
      sentAt: item.sentAt ? new Date(item.sentAt).toLocaleString('en-IN') : '\u2014',
      message: item.message?.length > 60 ? item.message.substring(0, 60) + '...' : item.message,
    }
  })

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Notification Center" subtitle="View and manage notifications across patients and activities.">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
          <Button onClick={() => { setNotifType('APPOINTMENT_REMINDER'); setOpenSend(true) }}>Send Notification</Button>
          <Button variant="secondary" onClick={() => { setNotifType('SMS'); setSmsConfirmed(false); setSmsSentResult(null); setOpenSend(true) }}><MessageSquare size={14} /> Send SMS</Button>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); setPatientId(patientIdInput.trim()) }}
          style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}
        >
          <Input id="notif-patient-id" type="number" placeholder="Filter by Patient ID " value={patientIdInput} onChange={(e) => setPatientIdInput(e.target.value)} />
          <Button type="submit">Filter</Button>
          {patientId ? <Button variant="ghost" onClick={() => { setPatientId(''); setPatientIdInput('') }}>Clear</Button> : null}
        </form>

        {isLoadingLogs ? <p>Loading notification logs...</p> : null}
        {isErrorLogs ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(errorLogs, 'Unable to load notifications.')}</p> : null}
        {!isLoadingLogs && !isErrorLogs ? (
          rows.length > 0 ? (
            <Table
              columns={[
                { key: 'id', label: 'ID' },
                { key: 'patientId', label: 'Patient ID' },
                { key: 'type', label: 'Type' },
                { key: 'recipient', label: 'Recipient' },
                { key: 'status', label: 'Status' },
                { key: 'sentAt', label: 'Sent At' },
                { key: 'message', label: 'Message' },
              ]}
              rows={rows}
            />
          ) : <p style={{ color: 'var(--text-secondary)' }}>No notifications found{patientId ? ' for this patient' : ''}.</p>
        ) : null}
      </Card>

      {/* SMS Sent History */}
      {smsHistory.length > 0 ? (
        <Card title="SMS Sent History" subtitle="View and track all SMS notifications sent across the platform.">
          <Table
            columns={[
              { key: 'phone', label: 'Phone' },
              { key: 'patient', label: 'Patient' },
              { key: 'message', label: 'Message' },
              { key: 'sentAt', label: 'Sent At' },
            ]}
            rows={smsHistory}
          />
        </Card>
      ) : null}

      {/* Send Notification Modal */}
      <Modal open={openSend} title="Send Notification" onClose={() => { setOpenSend(false); setSmsConfirmed(false); setSmsSentResult(null) }}>
        <form onSubmit={handleSend} style={{ display: 'grid', gap: '12px' }}>
          <Select
            id="notif-type"
            label="Notification Type"
            value={notifType}
            onChange={(e) => { setNotifType(e.target.value); setSmsConfirmed(false); setSmsSentResult(null) }}
            options={[
              { value: 'APPOINTMENT_REMINDER', label: 'Appointment Reminder' },
              { value: 'TEST_RESULT', label: 'Test Result Notification' },
              { value: 'EMAIL', label: 'Send Email' },
              { value: 'SMS', label: 'Send SMS' },
            ]}
          />

          {notifType === 'APPOINTMENT_REMINDER' ? (
            <>
              <Input id="ns-patient" type="number" label="Patient ID" required value={sendForm.patientId} onChange={(e) => setSendForm((p) => ({ ...p, patientId: e.target.value }))} />
              <Input id="ns-appt" type="number" label="Appointment ID" required value={sendForm.appointmentId} onChange={(e) => setSendForm((p) => ({ ...p, appointmentId: e.target.value }))} />
              <Input id="ns-appt-msg" label="Message (optional)" value={sendForm.message} onChange={(e) => setSendForm((p) => ({ ...p, message: e.target.value }))} />
            </>
          ) : null}

          {notifType === 'TEST_RESULT' ? (
            <>
              <Input id="ns-patient-tr" type="number" label="Patient ID" required value={sendForm.patientId} onChange={(e) => setSendForm((p) => ({ ...p, patientId: e.target.value }))} />
              <Input id="ns-tr-msg" label="Message (optional)" value={sendForm.message} onChange={(e) => setSendForm((p) => ({ ...p, message: e.target.value }))} />
            </>
          ) : null}

          {notifType === 'EMAIL' ? (
            <>
              <Input id="ns-email" type="email" label="Email Address" required value={sendForm.email} onChange={(e) => setSendForm((p) => ({ ...p, email: e.target.value }))} />
              <Input id="ns-email-msg" label="Message" required value={sendForm.message} onChange={(e) => setSendForm((p) => ({ ...p, message: e.target.value }))} />
            </>
          ) : null}

          {notifType === 'SMS' ? (
            <>
              <Input id="ns-phone" label="Phone Number" required value={sendForm.phone} onChange={(e) => { setSendForm((p) => ({ ...p, phone: e.target.value })); setSmsConfirmed(false); setSmsSentResult(null); setSmsPhoneStatus(null) }} />
              <Input id="ns-sms-msg" label="Message" required value={sendForm.message} onChange={(e) => { setSendForm((p) => ({ ...p, message: e.target.value })); setSmsConfirmed(false); setSmsSentResult(null) }} />

              {/* Phone not linked to any patient */}
              {smsPhoneStatus && !smsPhoneStatus.matched ? (
                <div style={{ display: 'flex', gap: '10px', padding: '12px 14px', background: '#fef2f2', border: '1px solid #f87171', borderRadius: 'var(--radius-md)', alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} style={{ color: '#dc2626', flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '0.88rem', color: '#991b1b' }}>
                    <strong>Phone number not linked.</strong> This phone number is currently not linked with any patient. Please verify the number and try again.
                  </div>
                </div>
              ) : null}

              {/* Phone matched but no SMS plan */}
              {smsPhoneStatus && smsPhoneStatus.matched && !smsPhoneStatus.hasPlan ? (
                <div style={{ display: 'flex', gap: '10px', padding: '12px 14px', background: '#fffbeb', border: '1px solid #fbbf24', borderRadius: 'var(--radius-md)', alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} style={{ color: '#d97706', flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '0.88rem', color: '#92400e' }}>
                    <strong>No SMS plan active.</strong> Patient <strong>{smsPhoneStatus.patient.name}</strong> (ID: {smsPhoneStatus.patient.patientId}) does not have an active SMS service plan. The patient must purchase an SMS plan before messages can be sent.
                  </div>
                </div>
              ) : null}

              {/* Phone matched + has plan → confirm charges */}
              {smsPhoneStatus && smsPhoneStatus.matched && smsPhoneStatus.hasPlan && smsConfirmed && !smsSentResult ? (
                <div style={{ display: 'flex', gap: '10px', padding: '12px 14px', background: '#fffbeb', border: '1px solid #fbbf24', borderRadius: 'var(--radius-md)', alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} style={{ color: '#d97706', flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '0.88rem', color: '#92400e' }}>
                    <strong>SMS is a paid service.</strong> Sending to patient <strong>{smsPhoneStatus.patient.name}</strong> ({sendForm.phone}). Per-message charges will apply. Click "Confirm &amp; Send SMS" to proceed.
                  </div>
                </div>
              ) : null}

              {/* Phone matched + has plan → show matched patient info */}
              {smsPhoneStatus && smsPhoneStatus.matched && smsPhoneStatus.hasPlan && !smsConfirmed && !smsSentResult ? (
                <div style={{ display: 'flex', gap: '10px', padding: '12px 14px', background: '#f0fdf4', border: '1px solid #4ade80', borderRadius: 'var(--radius-md)', alignItems: 'flex-start' }}>
                  <CheckCircle2 size={18} style={{ color: '#16a34a', flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '0.88rem', color: '#166534' }}>
                    Linked to patient: <strong>{smsPhoneStatus.patient.name}</strong> (ID: {smsPhoneStatus.patient.patientId}) — SMS plan active.
                  </div>
                </div>
              ) : null}

              {smsSentResult ? (
                <div style={{ display: 'flex', gap: '10px', padding: '12px 14px', background: '#f0fdf4', border: '1px solid #4ade80', borderRadius: 'var(--radius-md)', alignItems: 'flex-start' }}>
                  <CheckCircle2 size={18} style={{ color: '#16a34a', flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '0.88rem', color: '#166534' }}>
                    <strong>SMS delivered</strong><br />
                    To: {smsSentResult.phone} ({smsSentResult.patient})<br />
                    Message: {smsSentResult.message}
                  </div>
                </div>
              ) : null}
            </>
          ) : null}

          <Button type="submit" disabled={isSending || (smsPhoneStatus && (!smsPhoneStatus.matched || !smsPhoneStatus.hasPlan))}>
            {isSending ? 'Sending...' : notifType === 'SMS' && smsConfirmed && !smsSentResult ? 'Confirm & Send SMS' : smsSentResult ? 'Sent!' : 'Send Notification'}
          </Button>
        </form>
      </Modal>
    </section>
  )
}

/* ══════════════════════════════════════════════════
   USER NOTIFICATIONS — view only
   ══════════════════════════════════════════════════ */
function UserNotifications() {
  const { user } = useAuth()

  const currentPatientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
  })

  const resolvedPatientId = String(currentPatientQuery.data?.patientId || '')

  const notificationsQuery = useQuery({
    queryKey: ['notifications', resolvedPatientId],
    queryFn: () => healthcareService.getNotificationsByPatientId(resolvedPatientId),
    enabled: Boolean(resolvedPatientId),
  })

  const rows = (notificationsQuery.data || []).map((item) => {
    const badge = STATUS_BADGE[item.status] || { bg: '#f1f5f9', color: '#64748b', border: '#cbd5e1' }
    const displayStatus = item.status === 'SENT' ? 'Received' : item.status
    return {
      id: item.id,
      type: item.notificationType,
      recipient: item.recipient,
      status: (
        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
          {displayStatus}
        </span>
      ),
      sentAt: item.sentAt ? new Date(item.sentAt).toLocaleString('en-IN') : '\u2014',
    }
  })

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="My Notifications" subtitle={`Showing notifications for ${user?.username}`}>
        {currentPatientQuery.isLoading ? <p>Loading...</p> : null}
        {notificationsQuery.isLoading ? <p>Loading notifications...</p> : null}
        {notificationsQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(notificationsQuery.error, 'Unable to load notifications.')}</p> : null}
        {!notificationsQuery.isLoading && !notificationsQuery.isError && resolvedPatientId ? (
          rows.length > 0 ? (
            <Table
              columns={[
                { key: 'id', label: 'ID' },
                { key: 'type', label: 'Type' },
                { key: 'recipient', label: 'Recipient' },
                { key: 'status', label: 'Status' },
                { key: 'sentAt', label: 'Sent At' },
              ]}
              rows={rows}
            />
          ) : <p style={{ color: 'var(--text-secondary)' }}>No notifications yet.</p>
        ) : null}
      </Card>
    </section>
  )
}

export function NotificationsPage() {
  const { role } = useAuth()
  return role === 'ADMIN' ? <AdminNotifications /> : <UserNotifications />
}
