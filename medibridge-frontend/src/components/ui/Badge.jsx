export function Badge({ tone = 'info', children }) {
  return <span className={`ui-badge ${tone}`}>{children}</span>
}
