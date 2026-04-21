import { Card } from '../../components/ui/Card'
import { Skeleton } from '../../components/ui/Skeleton'

export function PageFrame({ title, subtitle }) {
  return (
    <section className="slide-up" style={{ display: 'grid', gap: '16px' }}>
      <Card title={title} subtitle={subtitle}>
        <div className="grid grid-3" style={{ marginBottom: '8px' }}>
          <Card title="Live Status"><Skeleton height="12px" /><Skeleton height="12px" /><Skeleton height="12px" /></Card>
          <Card title="Throughput"><Skeleton height="12px" /><Skeleton height="12px" /><Skeleton height="12px" /></Card>
          <Card title="Alerts"><Skeleton height="12px" /><Skeleton height="12px" /><Skeleton height="12px" /></Card>
        </div>
      </Card>
      <Card title="Workspace section" subtitle="Design shell only in phase 1. Data grids and forms arrive in phase 2.">
        <p>This module structure is ready for API integration with loading, empty, and error states.</p>
      </Card>
    </section>
  )
}
