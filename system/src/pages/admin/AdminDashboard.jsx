import { Routes, Route } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  FileText, 
  Settings, 
  BarChart3,
  Shield,
  Activity
} from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Sidebar from '../../components/layout/Sidebar'
import AdminOverview from './AdminOverview'
import ManageHR from './ManageHR'
import ManageEmployees from './ManageEmployees'
import SystemReports from './SystemReports'
import SystemSettings from './SystemSettings'
import AuditLogs from './AuditLogs'

const AdminDashboard = () => {
  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Manage HR Staff', href: '/admin/hr', icon: UserCheck, badge: '3' },
    { name: 'Manage Employees', href: '/admin/employees', icon: Users, badge: '156' },
    { name: 'System Reports', href: '/admin/reports', icon: BarChart3 },
    { name: 'Audit Logs', href: '/admin/audit', icon: Activity },
    { name: 'System Settings', href: '/admin/settings', icon: Settings },
  ]

  const sidebar = <Sidebar navigation={navigation} userRole="admin" />

  return (
    <DashboardLayout sidebar={sidebar} title="Admin Dashboard">
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="hr" element={<ManageHR />} />
        <Route path="employees" element={<ManageEmployees />} />
        <Route path="reports" element={<SystemReports />} />
        <Route path="audit" element={<AuditLogs />} />
        <Route path="settings" element={<SystemSettings />} />
      </Routes>
    </DashboardLayout>
  )
}

export default AdminDashboard