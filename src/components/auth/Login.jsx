import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Building2, ChevronRight } from 'lucide-react'
import { ROLES, ROLE_LABELS, ROLE_COLORS } from '../../utils/permissions'
import './Login.css'

const USERS = [
  { id: 'u1', name: 'Alex Morgan', role: ROLES.PRODUCT_OWNER, email: 'alex@constructhub.io', bio: 'Full platform access, AI analytics, product tooling' },
  { id: 'u2', name: 'Sam Rivera', role: ROLES.SITE_SUPERVISOR, email: 'sam@constructhub.io', bio: 'Operations access — budgets, projects, risks' },
  { id: 'u3', name: 'Jordan Lee', role: ROLES.CONTRACTOR, email: 'jordan@constructhub.io', bio: 'Assets and project management' },
  { id: 'u4', name: 'Casey Kim', role: ROLES.FIELD_INSPECTOR, email: 'casey@constructhub.io', bio: 'Assets, risks, and compliance tracking' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [selected, setSelected] = useState(null)

  const handleLogin = (user) => {
    login(user)
    navigate('/dashboard')
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-branding">
          <div className="login-logo">
            <Building2 size={32} />
          </div>
          <h1 className="login-title">ConstructHub</h1>
          <p className="login-subtitle">Construction Management Platform</p>
        </div>

        <div className="login-card">
          <h2 className="login-heading">Choose your role</h2>
          <p className="login-hint">Select a user profile to explore the platform with role-specific access.</p>

          <div className="role-list">
            {USERS.map(user => (
              <button
                key={user.id}
                className={`role-card ${selected === user.id ? 'selected' : ''}`}
                onClick={() => handleLogin(user)}
              >
                <div className={`role-avatar role-${ROLE_COLORS[user.role]}`}>
                  {user.name.charAt(0)}
                </div>
                <div className="role-info">
                  <div className="role-name">{user.name}</div>
                  <div className={`role-badge badge badge-${ROLE_COLORS[user.role]}`}>{ROLE_LABELS[user.role]}</div>
                  <div className="role-bio">{user.bio}</div>
                </div>
                <ChevronRight size={18} className="role-arrow" />
              </button>
            ))}
          </div>
        </div>


      </div>
    </div>
  )
}
