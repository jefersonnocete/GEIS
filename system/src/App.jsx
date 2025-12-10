import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import LoginPage from './pages/LoginPage'
import WorkingLoginPage from './pages/WorkingLoginPage'
import TestPage from './pages/TestPage'
import TestDataPage from './pages/TestDataPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import WorkingAdminDashboard from './pages/WorkingAdminDashboard'
import HRDashboard from './pages/hr/HRDashboard'
import WorkingHRDashboard from './pages/WorkingHRDashboard'
import WorkingEmployeeDashboard from './pages/WorkingEmployeeDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import LoadingSpinner from './components/LoadingSpinner'

function App() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate initial app loading
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/test" element={<TestPage />} />
            <Route path="/test-data" element={<TestDataPage />} />
            <Route path="/login" element={<WorkingLoginPage />} />
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <WorkingAdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* HR Routes */}
            <Route
              path="/hr"
              element={
                <ProtectedRoute allowedRoles={['admin', 'hr']}>
                  <WorkingHRDashboard />
                </ProtectedRoute>
              }
            />

            {/* Employee Routes */}
            <Route
              path="/employee"
              element={
                <ProtectedRoute allowedRoles={['admin', 'hr', 'employee']}>
                  <WorkingEmployeeDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App