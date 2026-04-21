import { Input } from './Input'
import { Select } from './Select'

const COUNTRY_CODES = [
  { value: '+1', label: 'US +1' },
  { value: '+44', label: 'UK +44' },
  { value: '+91', label: 'IN +91' },
  { value: '+61', label: 'AU +61' },
]

export function PhoneInput({ code, onCodeChange, number, onNumberChange }) {
  return (
    <div className="grid" style={{ gridTemplateColumns: '130px 1fr', gap: '12px' }}>
      <Select label="Country" value={code} onChange={(event) => onCodeChange(event.target.value)} options={COUNTRY_CODES} />
      <Input label="Phone Number" value={number} onChange={(event) => onNumberChange(event.target.value)} placeholder="Enter phone number" />
    </div>
  )
}
