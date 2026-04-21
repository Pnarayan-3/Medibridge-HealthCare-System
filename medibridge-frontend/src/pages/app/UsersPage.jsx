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
import { SearchFilter } from '../../components/ui/SearchFilter'

const ROLE_BADGE = {
  ADMIN: { bg: '#fef2f2', color: '#dc2626', border: '#f87171' },
  USER: { bg: '#f0fdf4', color: '#16a34a', border: '#4ade80' },
}

export function UsersPage() {
  const queryClient = useQueryClient()
  const { pushToast } = useToast()
  const [filterText, setFilterText] = useState('')
  const [searchField, setSearchField] = useState('all')
  const [deleteUser, setDeleteUser] = useState(null)

  const usersQuery = useQuery({
    queryKey: ['users-all'],
    queryFn: healthcareService.getAllUsers,
  })

  const deleteMutation = useMutation({
    mutationFn: (payload) => healthcareService.deleteUser(payload),
    onSuccess: () => {
      pushToast('User deleted.')
      setDeleteUser(null)
      queryClient.invalidateQueries({ queryKey: ['users-all'] })
    },
    onError: (e) => pushToast(readErrorMessage(e, 'Failed to delete user.')),
  })

  const allUsers = usersQuery.data || []

  const rows = allUsers.map((u) => {
    const badge = ROLE_BADGE[u.role] || ROLE_BADGE.USER
    return {
      id: u.id,
      username: u.username,
      email: u.email || '—',
      role: (
        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
          {u.role}
        </span>
      ),
      _role: u.role,
      actions: (
        <Button variant="ghost" onClick={() => setDeleteUser(u)}>Delete</Button>
      ),
    }
  })

  const filteredRows = filterText
    ? rows.filter((r) => {
        const term = filterText.toLowerCase()
        if (searchField === 'all') return String(r.username).toLowerCase().includes(term) || String(r._role).toLowerCase().includes(term) || String(r.id).includes(term) || String(r.email).toLowerCase().includes(term)
        if (searchField === 'username') return String(r.username).toLowerCase().includes(term)
        if (searchField === 'email') return String(r.email).toLowerCase().includes(term)
        if (searchField === 'role') return String(r._role).toLowerCase().includes(term)
        if (searchField === 'id') return String(r.id).includes(term)
        return true
      })
    : rows

  const adminCount = allUsers.filter((u) => u.role === 'ADMIN').length
  const userCount = allUsers.filter((u) => u.role === 'USER').length

  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title="Manage Users" subtitle={`${allUsers.length} registered users — ${adminCount} admins, ${userCount} users.`}>
        {allUsers.length > 5 ? (
          <SearchFilter id="user" value={filterText} onChange={setFilterText} selectedField={searchField} onFieldChange={setSearchField} fields={[
            { key: 'all', label: 'All' },
            { key: 'username', label: 'Username' },
            { key: 'email', label: 'Email' },
            { key: 'role', label: 'Role' },
            { key: 'id', label: 'ID' },
          ]} />
        ) : null}

        {usersQuery.isLoading ? <p>Loading users...</p> : null}
        {usersQuery.isError ? <p style={{ color: 'var(--danger)' }}>{readErrorMessage(usersQuery.error, 'Unable to load users.')}</p> : null}
        {!usersQuery.isLoading && !usersQuery.isError ? (
          filteredRows.length > 0 ? (
            <Table
              columns={[
                { key: 'id', label: 'ID' },
                { key: 'username', label: 'Username' },
                { key: 'email', label: 'Email' },
                { key: 'role', label: 'Role' },
                { key: 'actions', label: 'Actions' },
              ]}
              rows={filteredRows}
            />
          ) : <p style={{ color: 'var(--text-secondary)' }}>No users found.</p>
        ) : null}
      </Card>

      <Modal open={Boolean(deleteUser)} title="Confirm User Deletion" onClose={() => setDeleteUser(null)}>
        {deleteUser ? (
          <>
            <p style={{ marginBottom: '12px' }}>
              Delete user <strong>{deleteUser.username}</strong> (ID: {deleteUser.id}, Role: {deleteUser._role || deleteUser.role})?
              This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button variant="secondary" onClick={() => setDeleteUser(null)}>Cancel</Button>
              <Button
                onClick={() => deleteMutation.mutate({ id: deleteUser.id, username: deleteUser.username, password: 'x', role: deleteUser._role || deleteUser.role })}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </>
        ) : null}
      </Modal>
    </section>
  )
}
