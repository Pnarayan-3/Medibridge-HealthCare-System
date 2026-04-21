export function Input({ label, id, error, ...props }) {
  return (
    <div className="ui-field">
      {label ? <label className="ui-label" htmlFor={id}>{label}</label> : null}
      <input id={id} className="ui-input" {...props} />
      {error ? <small style={{ color: 'var(--danger)' }}>{error}</small> : null}
    </div>
  )
}
