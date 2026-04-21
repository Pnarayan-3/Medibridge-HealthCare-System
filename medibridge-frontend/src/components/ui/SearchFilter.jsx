import { useState } from 'react'
import { Input } from './Input'

const radioGroupStyle = {
  display: 'flex',
  gap: '6px',
  flexWrap: 'wrap',
  marginBottom: '6px',
}

const radioLabelStyle = (active) => ({
  padding: '4px 12px',
  borderRadius: '999px',
  fontSize: '0.8rem',
  fontWeight: 600,
  cursor: 'pointer',
  border: `1.5px solid ${active ? 'var(--brand-600, #2563eb)' : 'var(--border-soft, #cbd5e1)'}`,
  background: active ? 'var(--brand-50, #eff6ff)' : 'transparent',
  color: active ? 'var(--brand-700, #1d4ed8)' : 'var(--text-secondary, #64748b)',
  transition: 'all 0.15s',
  userSelect: 'none',
})

/**
 * SearchFilter — renders radio-button parameter selectors + search input.
 *
 * Props:
 * - id: string — unique id prefix
 * - value: string — current search text
 * - onChange: (text: string) => void
 * - fields: Array<{ key: string, label: string }>
 *     Each field is a searchable parameter. When there's more than one field,
 *     radio buttons appear so the user can pick which parameter to search by.
 *     The special key "all" means search across all fields.
 * - placeholder?: string — override default placeholder
 * - style?: object
 * - selectedField: string — current selected field key
 * - onFieldChange: (key: string) => void
 */
export function SearchFilter({ id, value, onChange, fields, placeholder, style, selectedField, onFieldChange }) {
  const showRadios = fields.length > 1

  const activeField = fields.find((f) => f.key === selectedField) || fields[0]
  const defaultPlaceholder = activeField.key === 'all'
    ? `Search across all fields...`
    : `Search by ${activeField.label.toLowerCase()}...`

  return (
    <div style={{ marginBottom: '10px', ...style }}>
      {showRadios ? (
        <div style={radioGroupStyle}>
          {fields.map((f) => (
            <label key={f.key} style={radioLabelStyle(selectedField === f.key)}>
              <input
                type="radio"
                name={`${id}-search-field`}
                value={f.key}
                checked={selectedField === f.key}
                onChange={() => onFieldChange(f.key)}
                style={{ display: 'none' }}
              />
              {f.label}
            </label>
          ))}
        </div>
      ) : null}
      <Input
        id={`${id}-search`}
        placeholder={placeholder || defaultPlaceholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
