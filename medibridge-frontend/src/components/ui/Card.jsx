export function Card({ title, subtitle, children, className = '', style, onClick }) {
  return (
    <article className={`ui-card ${className}`.trim()} style={style} onClick={onClick}>
      {(title || subtitle) && (
        <header className="ui-card-header">
          {title ? <h3 className="ui-card-title">{title}</h3> : null}
          {subtitle ? <p className="ui-card-subtitle">{subtitle}</p> : null}
        </header>
      )}
      {children}
    </article>
  )
}
