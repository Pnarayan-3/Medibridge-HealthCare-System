export function Button({ variant = 'primary', className = '', ...props }) {
  return <button className={`ui-button ${variant} ${className}`.trim()} {...props} />
}
