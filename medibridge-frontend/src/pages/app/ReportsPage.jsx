import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { healthcareService } from '../../services/healthcareService'
import { FileDown, FileBarChart, Calendar, TrendingUp, Loader2 } from 'lucide-react'
import { useToast } from '../../components/ui/ToastProvider'

const currentYear = new Date().getFullYear()
const currentMonth = new Date().getMonth() + 1

const MONTHS = [
  { value: 1, label: 'January' }, { value: 2, label: 'February' }, { value: 3, label: 'March' },
  { value: 4, label: 'April' }, { value: 5, label: 'May' }, { value: 6, label: 'June' },
  { value: 7, label: 'July' }, { value: 8, label: 'August' }, { value: 9, label: 'September' },
  { value: 10, label: 'October' }, { value: 11, label: 'November' }, { value: 12, label: 'December' },
]

const YEARS = Array.from({ length: 5 }, (_, i) => currentYear - i)

export function ReportsPage() {
  const [year, setYear] = useState(currentYear)
  const [month, setMonth] = useState(currentMonth)
  const [downloading, setDownloading] = useState(false)
  const toast = useToast()

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const blob = await healthcareService.downloadMonthlyReport(year, month)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `MediBridge_Report_${year}_${String(month).padStart(2, '0')}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Report downloaded successfully!')
    } catch {
      toast.error('Failed to download report. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  const selectedMonthLabel = MONTHS.find((m) => m.value === month)?.label || ''

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>Download PDF reports of monthly appointments, revenue summaries and more</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.5rem 0' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #3b82f6, #2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileBarChart size={22} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 2 }}>Report Type</p>
              <p style={{ fontWeight: 600, fontSize: '1.05rem' }}>Monthly Summary</p>
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.5rem 0' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={22} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 2 }}>Includes</p>
              <p style={{ fontWeight: 600, fontSize: '1.05rem' }}>Revenue & Appointments</p>
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.5rem 0' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={22} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 2 }}>Format</p>
              <p style={{ fontWeight: 600, fontSize: '1.05rem' }}>PDF Download</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileDown size={20} /> Generate Monthly Report
        </h2>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Year</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              style={{
                padding: '0.55rem 0.85rem',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '0.92rem',
                minWidth: 120,
                cursor: 'pointer',
              }}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              style={{
                padding: '0.55rem 0.85rem',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '0.92rem',
                minWidth: 160,
                cursor: 'pointer',
              }}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

          <Button onClick={handleDownload} disabled={downloading} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40 }}>
            {downloading ? <Loader2 size={16} className="spin" /> : <FileDown size={16} />}
            {downloading ? 'Generating...' : 'Download PDF'}
          </Button>
        </div>

        <div style={{
          marginTop: '1.5rem',
          padding: '1.25rem',
          borderRadius: 10,
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
        }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.75rem' }}>
            Report Preview — {selectedMonthLabel} {year}
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            The PDF report will include:
          </p>
          <ul style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 2, paddingLeft: '1.25rem', marginTop: 6 }}>
            <li><strong>Appointment Summary</strong> — Total, Approved, Pending & Rejected counts with detailed table</li>
            <li><strong>Revenue Summary</strong> — Appointment revenue, Product order revenue, Health plan revenue & Grand total</li>
            <li><strong>Product Orders</strong> — Full order listing with patient, product, quantity, amount & status</li>
            <li><strong>Health Plan Purchases</strong> — Subscriptions purchased during the month</li>
            <li><strong>Center-wise Breakdown</strong> — Appointments grouped by diagnostic center with status counts</li>
          </ul>
        </div>
      </Card>
    </div>
  )
}
