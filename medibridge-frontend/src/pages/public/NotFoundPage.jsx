import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="container" style={{ maxWidth: '540px' }}>
      <Card title="Page not found" subtitle="The route you requested requires authentication or sign-in.">
        <Link to="/"><Button>Return home</Button></Link>
      </Card>
    </div>
  )
}
