import { useState, useEffect } from 'react'
import { X, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to ConstructHub! 👋',
    content: 'ConstructHub is your all-in-one construction management platform. This quick tour will walk you through the key features.',
    target: null,
  },
  {
    id: 'sidebar',
    title: 'Navigation Sidebar',
    content: 'Use the sidebar on the left to navigate between pages. It organizes features into Operations, Intelligence, and Product sections.',
    target: null,
  },
  {
    id: 'dashboard',
    title: 'Dashboard',
    content: 'The dashboard gives you a bird\'s-eye view of all your KPIs — budget utilisation, active projects, risks, compliance status, and assets.',
    path: '/dashboard',
  },
  {
    id: 'budget',
    title: 'Budget Tracker',
    content: 'Track line-item budgets, spot variances, and export reports. Color-coded utilisation bars show you at a glance where spend is high.',
    path: '/budget',
  },
  {
    id: 'risks',
    title: 'Risk Register',
    content: 'Log and score risks using a severity × likelihood matrix. High-scoring risks automatically appear in your notification center.',
    path: '/risks',
  },
  {
    id: 'analytics',
    title: 'AI Analytics',
    content: 'Ask natural language questions about your project data. Supports Ollama (local LLM), Groq, Gemini, or a built-in demo mode.',
    path: '/analytics',
  },
  {
    id: 'done',
    title: 'You\'re all set! 🎉',
    content: 'Press Ctrl+K (or Cmd+K) anytime to open the command palette and jump to any page or search your data instantly.',
    target: null,
  },
]

export default function OnboardingTour({ onFinish }) {
  const [step, setStep] = useState(0)
  const navigate = useNavigate()
  const current = STEPS[step]

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      const next = STEPS[step + 1]
      if (next.path) navigate(next.path)
      setStep(s => s + 1)
    } else {
      onFinish()
    }
  }

  const handleSkip = () => onFinish()

  useEffect(() => {
    if (current.path) navigate(current.path)
  }, [])

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000, pointerEvents: 'none',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '32px'
    }}>
      {/* Blur backdrop only for first/last step */}
      {(step === 0 || step === STEPS.length - 1) && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(2px)', pointerEvents: 'auto' }} onClick={handleSkip} />
      )}

      {/* Tour card */}
      <div style={{
        position: 'relative', pointerEvents: 'auto',
        width: '460px', maxWidth: '90vw',
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: '16px', padding: '24px', boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
        animation: 'tourIn 0.25s ease'
      }}>
        {/* Close */}
        <button className="btn btn-ghost btn-icon btn-sm" onClick={handleSkip}
          style={{ position: 'absolute', top: '12px', right: '12px' }}><X size={15} /></button>

        {/* Progress dots */}
        <div style={{ display: 'flex', gap: '5px', marginBottom: '16px' }}>
          {STEPS.map((_, i) => (
            <div key={i} style={{ height: '4px', flex: 1, borderRadius: '2px', background: i <= step ? 'var(--accent)' : 'var(--border)', transition: 'background 0.3s' }} />
          ))}
        </div>

        {/* Content */}
        <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
          Step {step + 1} of {STEPS.length}
        </div>
        <div style={{ fontWeight: 700, fontSize: '1.125rem', marginBottom: '8px' }}>{current.title}</div>
        <div style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{current.content}</div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
          <button className="btn btn-ghost btn-sm" onClick={handleSkip}>Skip tour</button>
          <button className="btn btn-primary btn-sm" onClick={handleNext}>
            {step === STEPS.length - 1 ? 'Get started' : 'Next'} <ArrowRight size={14} />
          </button>
        </div>
      </div>
      <style>{`@keyframes tourIn { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }`}</style>
    </div>
  )
}
