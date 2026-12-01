import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import DashboardLayout from './components/layout/DashboardLayout'
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'))
const Appointments = lazy(() => import('./pages/Appointments'))
const Patients = lazy(() => import('./pages/Patients'))
const Queue = lazy(() => import('./pages/Queue'))
const Odontogram = lazy(() => import('./pages/Odontogram'))
const DentalRecords = lazy(() => import('./pages/DentalRecords'))
const Prescriptions = lazy(() => import('./pages/Prescriptions'))
const Dentists = lazy(() => import('./pages/Dentists'))
const Payments = lazy(() => import('./pages/Payments'))
const Inventory = lazy(() => import('./pages/Inventory'))
const Reports = lazy(() => import('./pages/Reports'))

function ModuleLoading() {
  return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading module...</div>
}

function ProtectedApp() {
  const [activeItem, setActiveItem] = useState('Dashboard')

  return (
    <DashboardLayout activeItem={activeItem} onNavigate={setActiveItem}>
      <Suspense fallback={<ModuleLoading />}>
        {activeItem === 'Appointments' ? <Appointments /> :
         activeItem === 'Patients' ? <Patients /> :
        activeItem === 'Queue' ? <Queue /> :
        activeItem === 'Dental Chart' ? <Odontogram /> :
        activeItem === 'Dental Records' ? <DentalRecords /> :
        activeItem === 'Prescriptions' ? <Prescriptions /> :
        activeItem === 'Doctors' ? <Dentists /> :
        activeItem === 'Payments' ? <Payments /> :
        activeItem === 'Inventory' ? <Inventory /> :
        activeItem === 'Reports' ? <Reports /> :
         <Dashboard activeItem={activeItem} />}
      </Suspense>
    </DashboardLayout>
  )
}

function ProtectedRoute({ children }) {
  const demoSession = localStorage.getItem('dentwise_demo_session')
  if (!demoSession) {
    localStorage.setItem('dentwise_demo_session', 'demo-owner')
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<Suspense fallback={<ModuleLoading />}><Login /></Suspense>} />
        <Route path="/register" element={<Suspense fallback={<ModuleLoading />}><Register /></Suspense>} />
        <Route path="/forgot-password" element={<Suspense fallback={<ModuleLoading />}><ForgotPassword /></Suspense>} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <ProtectedApp />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
