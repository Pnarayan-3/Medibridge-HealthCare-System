import { Button } from './Button'

export function Modal({ open, title, children, onClose }) {
  if (!open) return null

  return (
    <div className="ui-modal-overlay" onClick={onClose}>
      <div className="ui-modal animate-in" onClick={(event) => event.stopPropagation()}>
        <div className="section-heading" style={{ marginBottom: '20px' }}>
          <h3>{title}</h3>
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </div>
        {children}
      </div>
    </div>
  )
}
