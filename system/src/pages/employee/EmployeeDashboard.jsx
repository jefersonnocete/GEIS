import { Routes, Route } from 'react-router-dom'
import { 
  LayoutDashboard, 
  User, 
  FileText, 
  Download, 
  Edit, 
  Clock,
  Settings
} from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Sidebar from '../../components/layout/Sidebar'
import EmployeeOverview from './EmployeeOverview'
import EmployeeProfile from './EmployeeProfile'
import EmployeeDocuments from './EmployeeDocuments'
import EmployeeRequests from './EmployeeRequests'
import EmployeeSettings from './EmployeeSettings'

const EmployeeDashboard = () => {
  const navigation = [
    { name: 'Dashboard', href: '/employee', icon: LayoutDashboard },
    { name: 'My Profile', href: '/employee/profile', icon: User },
    { name: 'My Documents', href: '/employee/documents', icon: FileText },
    { name: 'Requests', href: '/employee/requests', icon: Edit },
    { name: 'Settings', href: '/employee/settings', icon: Settings },
  ]

  const sidebar = <Sidebar navigation={navigation} userRole="employee" />

  return (
    <DashboardLayout sidebar={sidebar} title="Employee Portal">
      <Routes>
        <Route index element={<EmployeeOverview />} />
        <Route path="profile" element={<EmployeeProfile />} />
        <Route path="documents" element={<EmployeeDocuments />} />
        <Route path="requests" element={<EmployeeRequests />} />
        <Route path="settings" element={<EmployeeSettings />} />
      </Routes>
    </DashboardLayout>
  )
}

export default EmployeeDashboard