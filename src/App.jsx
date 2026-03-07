import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext.jsx'
import ErrorBoundary from './components/shared/ErrorBoundary.jsx'
import Login from './components/auth/Login.jsx'
import Shell from './components/layout/Shell.jsx'
import Dashboard from './components/dashboard/Dashboard.jsx'
import BudgetTracker from './components/workflows/BudgetTracker.jsx'
import AssetManagement from './components/workflows/AssetManagement.jsx'
import ProjectHub from './components/workflows/ProjectHub.jsx'
import RiskRegister from './components/workflows/RiskRegister.jsx'
import Compliance from './components/workflows/Compliance.jsx'
const AIAnalytics = lazy(() => import('./components/analytics/AIAnalytics.jsx'))
import ProductMetrics from './components/metrics/ProductMetrics.jsx'
import Roadmap from './components/roadmap/Roadmap.jsx'
import GoalTracking from './components/goals/GoalTracking.jsx'
import FeatureRequestBoard from './components/feedback/FeatureRequestBoard.jsx'
import NPSSurvey from './components/survey/NPSSurvey.jsx'
import ReleaseNotes from './components/changelog/ReleaseNotes.jsx'
import GanttChart from './components/gantt/GanttChart.jsx'
import StakeholderMap from './components/stakeholders/StakeholderMap.jsx'
import RetentionTable from './components/retention/RetentionTable.jsx'
import PRDGenerator from './components/prd/PRDGenerator.jsx'
import NotFound from './components/shared/NotFound.jsx'
import PermissionGuard from './components/shared/PermissionGuard.jsx'

function ProtectedRoutes() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Shell />
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/budget" element={
              <PermissionGuard permission="manage_budgets"><BudgetTracker /></PermissionGuard>
            } />
            <Route path="/assets" element={
              <PermissionGuard permission="manage_assets"><AssetManagement /></PermissionGuard>
            } />
            <Route path="/projects" element={
              <PermissionGuard permission="manage_projects"><ProjectHub /></PermissionGuard>
            } />
            <Route path="/risks" element={
              <PermissionGuard permission="manage_risks"><RiskRegister /></PermissionGuard>
            } />
            <Route path="/compliance" element={
              <PermissionGuard permission="manage_compliance"><Compliance /></PermissionGuard>
            } />
            <Route path="/analytics" element={
              <PermissionGuard permission="ai_analytics">
                <Suspense fallback={<div style={{padding:'2rem',textAlign:'center',color:'var(--text-secondary)'}}>Loading AI Analytics…</div>}>
                  <AIAnalytics />
                </Suspense>
              </PermissionGuard>
            } />
            <Route path="/metrics" element={
              <PermissionGuard permission="view_metrics"><ProductMetrics /></PermissionGuard>
            } />
            <Route path="/roadmap" element={
              <PermissionGuard permission="view_roadmap"><Roadmap /></PermissionGuard>
            } />
            <Route path="/goals" element={
              <PermissionGuard permission="manage_goals"><GoalTracking /></PermissionGuard>
            } />
            <Route path="/features" element={
              <PermissionGuard permission="manage_features"><FeatureRequestBoard /></PermissionGuard>
            } />
            <Route path="/survey" element={
              <PermissionGuard permission="view_survey"><NPSSurvey /></PermissionGuard>
            } />
            <Route path="/changelog" element={
              <PermissionGuard permission="view_changelog"><ReleaseNotes /></PermissionGuard>
            } />
            <Route path="/gantt" element={
              <PermissionGuard permission="view_gantt"><GanttChart /></PermissionGuard>
            } />
            <Route path="/stakeholders" element={
              <PermissionGuard permission="view_stakeholders"><StakeholderMap /></PermissionGuard>
            } />
            <Route path="/retention" element={
              <PermissionGuard permission="view_retention"><RetentionTable /></PermissionGuard>
            } />
            <Route path="/prd" element={
              <PermissionGuard permission="generate_prd"><PRDGenerator /></PermissionGuard>
            } />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
