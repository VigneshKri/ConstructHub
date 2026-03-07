import { Link } from 'react-router-dom'
import { Building2, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', gap: '24px', textAlign: 'center', padding: '40px' }}>
      <div style={{ fontSize: '6rem', fontWeight: 800, color: 'var(--border)', lineHeight: 1 }}>404</div>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Page Not Found</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '340px' }}>
          The page you're looking for doesn't exist or you don't have access.
        </p>
      </div>
      <Link to="/dashboard" className="btn btn-primary">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
    </div>
  )
}
