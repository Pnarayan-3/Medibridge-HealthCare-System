export function Select({ label, id, options = [], ...props }) {
  return (
    <div className="ui-field">
      {label ? <label className="ui-label" htmlFor={id}>{label}</label> : null}
      <select id={id} className="ui-select" {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
