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
import { SearchFilter } from '../../components/ui/SearchFilter'

export function TestResultsPage() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const { role, user } = useAuth()
  const isAdmin = role === 'ADMIN'
  const adminOnlyMessage = 'Only ADMIN users can perform this action.'
  const [criteriaInput, setCriteriaInput] = useState('')
  const [criteria, setCriteria] = useState('')
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [openCreate, setOpenCreate] = useState(false)
  const [openUpdate, setOpenUpdate] = useState(false)
  const [deleteResultId, setDeleteResultId] = useState(null)
  const [createForm, setCreateForm] = useState({
    condition: '',
    testReading: '',
    appointmentId: '',
    testId: '',
  })
  const [updateForm, setUpdateForm] = useState({
    id: '',
    condition: '',
    testReading: '',
    appointmentId: '',
    testId: '',
  })

  const currentPatientQuery = useQuery({
    queryKey: ['patient', user?.username],
    queryFn: () => healthcareService.getPatientByUsername(user?.username || ''),
    enabled: Boolean(user?.username),
  })

  const patientResultsQuery = useQuery({
    queryKey: ['test-results', 'patient', currentPatientQuery.data?.patientId],
    queryFn: () => healthcareService.getTestResultsByPatientId(currentPatientQuery.data?.patientId),
    enabled: Boolean(currentPatientQuery.data?.patientId) && !isAdmin,
  })

  const resultsQuery = useQuery({
    queryKey: ['test-results', criteria],
    queryFn: () => healthcareService.getTestResults(criteria),
    enabled: isAdmin,
  })

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      if (!isAdmin) throw new Error(adminOnlyMessage)
      return healthcareService.addTestResult(payload)
    },
    onSuccess: () => {
      pushToast('Test result created successfully.')
      setOpenCreate(false)
      queryClient.invalidateQueries({ queryKey: ['test-results'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Could not create test result.')),
  })

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      if (!isAdmin) throw new Error(adminOnlyMessage)
      return healthcareService.updateTestResult(payload)
    },
    onSuccess: () => {
      pushToast('Test result updated successfully.')
      setOpenUpdate(false)
      queryClient.invalidateQueries({ queryKey: ['test-results'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Could not update test result.')),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      if (!isAdmin) throw new Error(adminOnlyMessage)
      return healthcareService.deleteTestResult(id)
    },
    onSuccess: () => {
      pushToast('Test result deleted successfully.')
      setDeleteResultId(null)
      queryClient.invalidateQueries({ queryKey: ['test-results'] })
    },
    onError: (error) => pushToast(readErrorMessage(error, 'Could not delete test result.')),
  })

  const sourceData = isAdmin ? (resultsQuery.data || []) : Array.from(patientResultsQuery.data || [])

  const rows = sourceData.map((item) => ({
    id: item.id,
    testName: item.testName || '\u2014',
    condition: item.condition,
    testReading: item.testReading,
    normalValue: item.normalValue || '\u2014',
    appointmentId: item.appointmentId,
    patientName: item.patientName || '\u2014',
    ...(isAdmin ? { actions: <Button variant="ghost" onClick={() => setDeleteResultId(item.id)}>Delete</Button> } : {}),
  }))

  const filteredRows = filterText
    ? rows.filter((r) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') return String(r.testName).toLowerCase().includes(term) || String(r.condition).toLowerCase().includes(term) || String(r.id).includes(term) || String(r.appointmentId).includes(term) || String(r.testReading).includes(term) || String(r.patientName).toLowerCase().includes(term)
        if (searchField === 'testName') return String(r.testName).toLowerCase().includes(term)
        if (searchField === 'condition') return String(r.condition).toLowerCase().includes(term)
        if (searchField === 'reading') return String(r.testReading).includes(term)
        if (searchField === 'appointmentId') return String(r.appointmentId).includes(term)
        if (searchField === 'patientName') return String(r.patientName).toLowerCase().includes(term)
        if (searchField === 'id') return String(r.id).includes(term)
        return true
      })
    : rows

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Test Results" subtitle="View and search your test results in one place.">
        {isAdmin ? (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <Button onClick={() => setOpenCreate(true)}>Add Result</Button>
            <Button variant="secondary" onClick={() => setOpenUpdate(true)}>Update Result</Button>
          </div>
        ) : null}

        {!isAdmin ? (
          <p style={{ marginBottom: '12px' }}>Showing test results for user: {user?.username}</p>
        ) : null}

        {rows.length > 3 ? (
          <SearchFilter id="test-results" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
            { key: 'all', label: 'All' },
            { key: 'patientName', label: 'Patient Name' },
            { key: 'testName', label: 'Test Name' },
            { key: 'condition', label: 'Condition' },
            { key: 'reading', label: 'Reading' },
            { key: 'appointmentId', label: 'Appointment ID' },
            { key: 'id', label: 'ID' },
          ]} />
        ) : null}

        {(isAdmin ? resultsQuery.isLoading : patientResultsQuery.isLoading) ? <p>Loading results...</p> : null}
        {(isAdmin ? resultsQuery.isError : patientResultsQuery.isError) ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(isAdmin ? resultsQuery.error : patientResultsQuery.error, 'Unable to load test results.')}</p> : null}
        {!(isAdmin ? resultsQuery.isLoading : patientResultsQuery.isLoading) && !(isAdmin ? resultsQuery.isError : patientResultsQuery.isError) ? (
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'patientName', label: 'Patient Name' },
              { key: 'testName', label: 'Test Name' },
              { key: 'condition', label: 'Condition' },
              { key: 'testReading', label: 'Reading' },
              { key: 'normalValue', label: 'Normal Range' },
              { key: 'appointmentId', label: 'Appointment ID' },
              ...(isAdmin ? [{ key: 'actions', label: 'Actions' }] : []),
            ]}
            rows={filteredRows}
          />
        ) : null}
      </Card>

      {isAdmin ? <Modal open={openCreate} title="Add Test Result" onClose={() => setOpenCreate(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            createMutation.mutate({
              condition: createForm.condition,
              testReading: Number(createForm.testReading),
              appointmentId: Number(createForm.appointmentId),
              testId: createForm.testId ? Number(createForm.testId) : null,
            })
          }}
          style={{ display: 'grid', gap: '10px' }}
        >
          <Input id="trc-condition" label="Condition" required value={createForm.condition} onChange={(e) => setCreateForm((prev) => ({ ...prev, condition: e.target.value }))} />
          <Input id="trc-reading" type="number" step="0.01" label="Test Reading" required value={createForm.testReading} onChange={(e) => setCreateForm((prev) => ({ ...prev, testReading: e.target.value }))} />
          <Input id="trc-appointment" type="number" label="Appointment ID" required value={createForm.appointmentId} onChange={(e) => setCreateForm((prev) => ({ ...prev, appointmentId: e.target.value }))} />
          <Input id="trc-testid" type="number" label="Diagnostic Test ID" value={createForm.testId} onChange={(e) => setCreateForm((prev) => ({ ...prev, testId: e.target.value }))} />
          <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? 'Saving...' : 'Add Result'}</Button>
        </form>
      </Modal> : null}

      {isAdmin ? <Modal open={openUpdate} title="Update Test Result" onClose={() => setOpenUpdate(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            updateMutation.mutate({
              id: Number(updateForm.id),
              condition: updateForm.condition,
              testReading: Number(updateForm.testReading),
              appointmentId: Number(updateForm.appointmentId),
              testId: updateForm.testId ? Number(updateForm.testId) : null,
            })
          }}
          style={{ display: 'grid', gap: '10px' }}
        >
          <Input id="tru-id" type="number" label="Result ID" required value={updateForm.id} onChange={(e) => setUpdateForm((prev) => ({ ...prev, id: e.target.value }))} />
          <Input id="tru-condition" label="Condition" required value={updateForm.condition} onChange={(e) => setUpdateForm((prev) => ({ ...prev, condition: e.target.value }))} />
          <Input id="tru-reading" type="number" step="0.01" label="Test Reading" required value={updateForm.testReading} onChange={(e) => setUpdateForm((prev) => ({ ...prev, testReading: e.target.value }))} />
          <Input id="tru-appointment" type="number" label="Appointment ID" required value={updateForm.appointmentId} onChange={(e) => setUpdateForm((prev) => ({ ...prev, appointmentId: e.target.value }))} />
          <Input id="tru-testid" type="number" label="Diagnostic Test ID" value={updateForm.testId} onChange={(e) => setUpdateForm((prev) => ({ ...prev, testId: e.target.value }))} />
          <Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Saving...' : 'Update Result'}</Button>
        </form>
      </Modal> : null}

      {isAdmin ? <Modal open={Boolean(deleteResultId)} title="Confirm Test Result Deletion" onClose={() => setDeleteResultId(null)}>
        <p style={{ marginBottom: '12px' }}>
          Delete test result ID {deleteResultId}? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="secondary" onClick={() => setDeleteResultId(null)}>
            Cancel
          </Button>
          <Button onClick={() => deleteMutation.mutate(deleteResultId)} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </div>
      </Modal> : null}
    </section>
  )
}
