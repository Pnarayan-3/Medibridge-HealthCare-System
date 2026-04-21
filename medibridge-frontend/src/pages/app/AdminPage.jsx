import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { Table } from '../../components/ui/Table'
import { Button } from '../../components/ui/Button'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'
import { useToast } from '../../components/ui/ToastProvider'

export function AdminPage() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()

  const adminAppointmentsQuery = useQuery({
    queryKey: ['admin-appointments'],
    queryFn: healthcareService.getAdminAppointments,
  })

  const approveMutation = useMutation({
    mutationFn: (id) => healthcareService.adminApproveAppointment(id),
    onSuccess: () => {
      pushToast('Appointment approved.')
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Failed to approve.')),
  })

  const rejectMutation = useMutation({
    mutationFn: (id) => healthcareService.adminRejectAppointment(id),
    onSuccess: () => {
      pushToast('Appointment rejected.')
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Failed to reject.')),
  })

  const rows = (adminAppointmentsQuery.data || []).map((item) => {
    const id = item.id
    const status = item.approvalStatus || item.approval_status || 'PENDING'
    return {
      id,
      appointmentDate: item.appointmentDate,
      approvalStatus: status,
      patientId: item.patient?.patientId ?? item.patientId ?? '-',
      centerName: item.diagnosticCenter?.name ?? item.centerId ?? '-',
      actions: status === 'PENDING' ? (
        <div style={{ display: 'flex', gap: '6px' }}>
          <Button onClick={() => approveMutation.mutate(id)} disabled={approveMutation.isPending}>
            Approve
          </Button>
          <Button variant="ghost" onClick={() => rejectMutation.mutate(id)} disabled={rejectMutation.isPending}>
            Reject
          </Button>
        </div>
      ) : (
        <span style={{ color: status === 'APPROVED' ? 'var(--success)' : 'var(--danger)' }}>{status}</span>
      ),
    }
  })

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Admin Panel — Appointment Governance" subtitle="Approve or reject pending diagnostic appointments.">
        {adminAppointmentsQuery.isLoading ? <p>Loading appointments...</p> : null}
        {adminAppointmentsQuery.isError ? (
          <p style={{ color: 'var(--danger)' }}>
            {readErrorMessage(adminAppointmentsQuery.error, 'Unable to load admin appointments.')}
          </p>
        ) : null}

        {!adminAppointmentsQuery.isLoading && !adminAppointmentsQuery.isError ? (
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'appointmentDate', label: 'Date' },
              { key: 'approvalStatus', label: 'Status' },
              { key: 'patientId', label: 'Patient' },
              { key: 'centerName', label: 'Center' },
              { key: 'actions', label: 'Actions' },
            ]}
            rows={rows}
          />
        ) : null}
      </Card>
    </section>
  )
}
