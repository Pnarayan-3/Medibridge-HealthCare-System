export function Skeleton({ height = 18, width = '100%', style = {} }) {
  return <div className="ui-skeleton" style={{ height, width, ...style }} />
}
