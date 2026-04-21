import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { Table } from '../../components/ui/Table'
import { Button } from '../../components/ui/Button'
import { SearchFilter } from '../../components/ui/SearchFilter'
import { healthcareService } from '../../services/healthcareService'
import { readErrorMessage } from '../../services/queryUtils'

const ACTION_BADGE = {
  CREATE: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
  UPDATE: { bg: '#eff6ff', color: '#2563eb', border: '#93c5fd' },
  DELETE: { bg: '#fef2f2', color: '#dc2626', border: '#f87171' },
  APPROVE: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
  REJECT: { bg: '#fef2f2', color: '#dc2626', border: '#f87171' },
  RESCHEDULE: { bg: '#fefce8', color: '#ca8a04', border: '#facc15' },
  PAYMENT: { bg: '#fefce8', color: '#ca8a04', border: '#facc15' },
}

const formatTimestamp = (ts) => {
  if (!ts) return '—'
  const d = new Date(ts)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) +
    ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

export function AuditLogsPage() {
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [exporting, setExporting] = useState(false)

  const logsQuery = useQuery({
    queryKey: ['audit-logs'],
    queryFn: healthcareService.getAuditLogs,
  })

  const allLogs = logsQuery.data || []

  const rows = allLogs.map((log) => {
    const badge = ACTION_BADGE[log.action] || ACTION_BADGE.UPDATE
    return {
      id: log.id,
      action: (
        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 600, background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
          {log.action}
        </span>
      ),
      _action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      details: log.details,
      performedBy: log.performedBy,
      role: log.role,
      timestamp: formatTimestamp(log.timestamp),
      _timestamp: log.timestamp,
    }
  })

  const filteredRows = filterText
    ? rows.filter((r) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') {
          return (
            String(r._action).toLowerCase().includes(term) ||
            String(r.entityType).toLowerCase().includes(term) ||
            String(r.entityId).toLowerCase().includes(term) ||
            String(r.details).toLowerCase().includes(term) ||
            String(r.performedBy).toLowerCase().includes(term) ||
            String(r.role).toLowerCase().includes(term)
          )
        }
        if (searchField === 'action') return String(r._action).toLowerCase().includes(term)
        if (searchField === 'entityType') return String(r.entityType).toLowerCase().includes(term)
        if (searchField === 'performedBy') return String(r.performedBy).toLowerCase().includes(term)
        if (searchField === 'details') return String(r.details).toLowerCase().includes(term)
        return true
      })
    : rows

  const handleExportCsv = async () => {
    setExporting(true)
    try {
      const blob = await healthcareService.exportAuditLogsCsv()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'audit-logs.csv'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      // silent
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card
        title="Audit Logs"
        subtitle={`${allLogs.length} logged actions across the system.`}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
          <Button variant="secondary" onClick={handleExportCsv} disabled={exporting || allLogs.length === 0} style={{ fontSize: '0.82rem' }}>
            {exporting ? 'Exporting...' : 'Export CSV'}
          </Button>
        </div>
        {allLogs.length > 5 ? (
          <SearchFilter
            id="audit"
            value={filterText}
            onChange={setFilterText}
            selectedField={searchField}
            onFieldChange={setSearchField}
            fields={[
              { key: 'all', label: 'All' },
              { key: 'action', label: 'Action' },
              { key: 'entityType', label: 'Entity Type' },
              { key: 'performedBy', label: 'Performed By' },
              { key: 'details', label: 'Details' },
            ]}
          />
        ) : null}

        {logsQuery.isLoading ? <p>Loading audit logs...</p> : null}
        {logsQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(logsQuery.error, 'Unable to load audit logs.')}</p> : null}
        {!logsQuery.isLoading && !logsQuery.isError ? (
          filteredRows.length > 0 ? (
            <Table
              columns={[
                { key: 'id', label: 'ID' },
                { key: 'timestamp', label: 'Timestamp' },
                { key: 'action', label: 'Action' },
                { key: 'entityType', label: 'Entity' },
                { key: 'entityId', label: 'Entity ID' },
                { key: 'details', label: 'Details' },
                { key: 'performedBy', label: 'Performed By' },
                { key: 'role', label: 'Role' },
              ]}
              rows={filteredRows}
            />
          ) : (
            <p style={{ color: 'var(--text-secondary)' }}>No audit logs found.</p>
          )
        ) : null}
      </Card>
    </section>
  )
}
