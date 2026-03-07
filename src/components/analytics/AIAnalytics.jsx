import { useState, useRef, useEffect } from 'react'
import { Send, Settings, BrainCircuit, Loader, ChevronDown, ChevronUp, RefreshCw, Wifi, WifiOff, Download } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { queryAI, getAIConfig, saveAIConfig, fetchOllamaModels } from '../../services/aiService'
import { WEB_LLM_MODELS, loadWebLLMModel, isWebLLMLoaded, getLoadedModelId, testWebLLM } from '../../services/webLLMService'
import { useNotification } from '../../contexts/NotificationContext'
import './AIAnalytics.css'

const PROVIDERS = [
  { id: 'ollama', label: 'Ollama (Local)', description: 'Requires Ollama running on localhost:11434' },
  { id: 'groq', label: 'Groq (Cloud)', description: 'Fast inference. Free tier at console.groq.com' },
  { id: 'gemini', label: 'Gemini (Google)', description: 'Get API key from Google AI Studio' },
  { id: 'webllm', label: 'WebLLM (Browser)', description: 'Runs fully in-browser via WebGPU. No API key.' },
  { id: 'demo', label: 'Demo Mode', description: 'Canned responses, no API key needed' },
]

const GROQ_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'llama3-70b-8192',
  'llama3-8b-8192',
  'gemma2-9b-it',
]
const GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro']

const SAMPLE_QUERIES = [
  'What budget categories are over budget?',
  'Summarize the high severity risks and their mitigation status',
  'Which projects are behind schedule or on hold?',
  'What compliance items are expiring soon?',
  'Give me an executive summary of the portfolio health',
  'Which assets need maintenance soon?',
]

export default function AIAnalytics() {
  const { getAll } = useData()
  const { addNotification } = useNotification()
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your construction management AI assistant. Ask me anything about your projects, budgets, risks, assets, or compliance records — or try one of the sample queries below.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [config, setConfig] = useState(getAIConfig())
  const [savingConfig, setSavingConfig] = useState(false)
  const bottomRef = useRef(null)

  // Ollama
  const [ollamaModels, setOllamaModels] = useState([])
  const [ollamaFetching, setOllamaFetching] = useState(false)

  // WebLLM
  const [webllmLoading, setWebllmLoading] = useState(false)
  const [webllmProgress, setWebllmProgress] = useState(null)
  const [webllmLoaded, setWebllmLoaded] = useState(isWebLLMLoaded)
  const [webllmTesting, setWebllmTesting] = useState(false)

  const handleFetchOllamaModels = async () => {
    setOllamaFetching(true)
    try {
      const models = await fetchOllamaModels(config.ollamaUrl)
      setOllamaModels(models)
      if (models.length) {
        setConfig(c => ({ ...c, ollamaModel: models[0] }))
        addNotification(`Found ${models.length} Ollama model${models.length !== 1 ? 's' : ''}`, 'success')
      } else {
        addNotification('Ollama connected but no models installed. Run: ollama pull llama3', 'warning')
      }
    } catch (err) {
      addNotification(`Cannot reach Ollama: ${err.message}`, 'error')
    } finally {
      setOllamaFetching(false)
    }
  }

  const handleLoadWebLLM = async () => {
    setWebllmLoading(true)
    setWebllmProgress({ text: 'Initializing…', progress: 0 })
    try {
      await loadWebLLMModel(config.webllmModel, (report) => {
        setWebllmProgress({ text: report.text, progress: Math.round((report.progress || 0) * 100) })
      })
      setWebllmLoaded(true)
      setWebllmProgress(null)
      addNotification('WebLLM model loaded successfully!', 'success')
    } catch (err) {
      setWebllmProgress(null)
      addNotification(`WebLLM load failed: ${err.message}`, 'error')
    } finally {
      setWebllmLoading(false)
    }
  }

  const handleTestWebLLM = async () => {
    setWebllmTesting(true)
    try {
      const result = await testWebLLM()
      addNotification(`WebLLM test: "${result.slice(0, 80)}"`, 'success')
    } catch (err) {
      addNotification(`WebLLM test failed: ${err.message}`, 'error')
    } finally {
      setWebllmTesting(false)
    }
  }

  const handleTestGroq = async () => {
    if (!config.groqApiKey) return addNotification('Enter your Groq API key first', 'warning')
    try {
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${config.groqApiKey}` },
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      addNotification(`Groq connected — ${data.data?.length || 0} models available`, 'success')
    } catch (err) {
      addNotification(`Groq connection failed: ${err.message}`, 'error')
    }
  }

  const handleTestGemini = async () => {
    if (!config.geminiApiKey) return addNotification('Enter your Gemini API key first', 'warning')
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${config.geminiApiKey}`,
        { signal: AbortSignal.timeout(8000) }
      )
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      addNotification(`Gemini connected — ${data.models?.length || 0} models available`, 'success')
    } catch (err) {
      addNotification(`Gemini connection failed: ${err.message}`, 'error')
    }
  }

  const contextData = {
    projects: getAll('projects'),
    budgets: getAll('budgets'),
    risks: getAll('risks'),
    assets: getAll('assets'),
    compliance: getAll('compliance'),
  }

  const sendMessage = async (query) => {
    const q = (query || input).trim()
    if (!q || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: q }])
    setLoading(true)
    try {
      const response = await queryAI(q, contextData)
      setMessages(m => [...m, { role: 'assistant', content: response }])
    } catch (err) {
      setMessages(m => [...m, { role: 'assistant', content: `❌ Error: ${err.message}. Check your AI provider settings.`, error: true }])
    } finally {
      setLoading(false)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }

  const handleSaveConfig = () => {
    saveAIConfig(config)
    setSavingConfig(true)
    addNotification('AI settings saved', 'success')
    setTimeout(() => setSavingConfig(false), 1500)
  }

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: 'Chat cleared. Ask me anything about your construction data!' }])
  }

  return (
    <div className="page ai-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Analytics</h1>
          <p className="page-subtitle">Natural language queries across all project data</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost btn-sm" onClick={clearChat}><RefreshCw size={14} /> Clear</button>
          <button className={`btn btn-sm ${showSettings ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setShowSettings(s => !s)}>
            <Settings size={14} /> Settings {showSettings ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>
      </div>

      {/* Settings panel */}
      {showSettings && (
        <div className="card mb-4 ai-settings">
          <h3 style={{ marginBottom: '16px', fontWeight: 600 }}>AI Provider Configuration</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Provider</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px' }}>
                {PROVIDERS.map(p => (
                  <label key={p.id} className={`provider-option ${config.provider === p.id ? 'selected' : ''}`}>
                    <input type="radio" name="provider" value={p.id} checked={config.provider === p.id} onChange={() => setConfig(c => ({ ...c, provider: p.id }))} style={{ display: 'none' }} />
                    <div style={{ fontWeight: 600, marginBottom: '2px' }}>{p.label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.description}</div>
                  </label>
                ))}
              </div>
            </div>
            {config.provider === 'groq' && (
              <div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Groq API Key</label>
                    <input type="password" className="form-input" placeholder="gsk_…" value={config.groqApiKey} onChange={e => setConfig(c => ({ ...c, groqApiKey: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Model</label>
                    <select className="form-select" value={config.groqModel} onChange={e => setConfig(c => ({ ...c, groqModel: e.target.value }))}>
                      {GROQ_MODELS.map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={handleTestGroq}><Wifi size={13} /> Test Connection</button>
              </div>
            )}
            {config.provider === 'gemini' && (
              <div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Gemini API Key</label>
                    <input type="password" className="form-input" placeholder="AIza…" value={config.geminiApiKey} onChange={e => setConfig(c => ({ ...c, geminiApiKey: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Model</label>
                    <select className="form-select" value={config.geminiModel} onChange={e => setConfig(c => ({ ...c, geminiModel: e.target.value }))}>
                      {GEMINI_MODELS.map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={handleTestGemini}><Wifi size={13} /> Test Connection</button>
              </div>
            )}
            {config.provider === 'ollama' && (
              <div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Ollama URL</label>
                    <input className="form-input" value={config.ollamaUrl} onChange={e => setConfig(c => ({ ...c, ollamaUrl: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Model</label>
                    {ollamaModels.length > 0 ? (
                      <select className="form-select" value={config.ollamaModel} onChange={e => setConfig(c => ({ ...c, ollamaModel: e.target.value }))}>
                        {ollamaModels.map(m => <option key={m}>{m}</option>)}
                      </select>
                    ) : (
                      <input className="form-input" placeholder="llama3" value={config.ollamaModel} onChange={e => setConfig(c => ({ ...c, ollamaModel: e.target.value }))} />
                    )}
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={handleFetchOllamaModels} disabled={ollamaFetching}>
                  {ollamaFetching ? <><Loader size={13} className="spinner" /> Connecting…</> : <><Wifi size={13} /> Test Connection</>}
                </button>
              </div>
            )}
            {config.provider === 'webllm' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: 'var(--bg-secondary)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  💡 WebLLM runs entirely in your browser using WebGPU — no internet or API key needed after the first download. Requires Chrome 113+ or Edge 113+.
                </div>
                <div className="form-group">
                  <label className="form-label">Model</label>
                  <select className="form-select" value={config.webllmModel} onChange={e => setConfig(c => ({ ...c, webllmModel: e.target.value }))}>
                    {WEB_LLM_MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
                  </select>
                </div>
                {webllmProgress && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '4px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{webllmProgress.text}</span>
                      <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{webllmProgress.progress}%</span>
                    </div>
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${webllmProgress.progress}%`, background: 'var(--accent)' }} /></div>
                  </div>
                )}
                <div className="flex gap-2">
                  <button className="btn btn-primary btn-sm" onClick={handleLoadWebLLM} disabled={webllmLoading}>
                    {webllmLoading ? <><Loader size={13} className="spinner" /> Loading…</> : <><Download size={13} /> {webllmLoaded && getLoadedModelId() === config.webllmModel ? 'Reload Model' : 'Load Model'}</>}
                  </button>
                  {webllmLoaded && (
                    <button className="btn btn-ghost btn-sm" onClick={handleTestWebLLM} disabled={webllmTesting}>
                      {webllmTesting ? <><Loader size={13} className="spinner" /> Testing…</> : <><Wifi size={13} /> Test</>}
                    </button>
                  )}
                  {webllmLoaded && <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}><Wifi size={12} /> Model loaded</span>}
                </div>
              </div>
            )}
            <div>
              <button className="btn btn-primary btn-sm" onClick={handleSaveConfig}>{savingConfig ? '✓ Saved' : 'Save Settings'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Sample queries */}
      <div className="card mb-4">
        <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '10px', fontWeight: 500 }}>Try a sample query:</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {SAMPLE_QUERIES.map(q => (
            <button key={q} className="chip" style={{ cursor: 'pointer' }} onClick={() => sendMessage(q)}>{q}</button>
          ))}
        </div>
      </div>

      {/* Chat */}
      <div className="card ai-chat-container">
        <div className="ai-messages">
          {messages.map((m, i) => (
            <div key={i} className={`ai-message ${m.role}`}>
              {m.role === 'assistant' && (
                <div className="ai-avatar"><BrainCircuit size={16} /></div>
              )}
              <div className={`ai-bubble ${m.error ? 'error' : ''}`}>
                <MessageContent content={m.content} />
              </div>
            </div>
          ))}
          {loading && (
            <div className="ai-message assistant">
              <div className="ai-avatar"><BrainCircuit size={16} /></div>
              <div className="ai-bubble">
                <Loader size={16} className="spinner" /> Thinking…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="ai-input-row">
          <input
            className="form-input"
            placeholder="Ask about your projects, budgets, risks…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            disabled={loading}
          />
          <button className="btn btn-primary" onClick={() => sendMessage()} disabled={!input.trim() || loading}>
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

function MessageContent({ content }) {
  // Simple markdown-like rendering
  const lines = content.split('\n')
  return (
    <div className="ai-content">
      {lines.map((line, i) => {
        if (line.startsWith('**') && line.endsWith('**')) return <strong key={i} style={{ display: 'block', marginBottom: '4px' }}>{line.slice(2, -2)}</strong>
        if (line.startsWith('• ') || line.startsWith('- ')) return <div key={i} style={{ marginLeft: '12px', marginBottom: '2px' }}>• {line.slice(2)}</div>
        if (line.startsWith('# ')) return <h3 key={i} style={{ marginBottom: '6px' }}>{line.slice(2)}</h3>
        if (line === '') return <br key={i} />
        return <span key={i}>{line}<br /></span>
      })}
    </div>
  )
}
