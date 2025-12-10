import { Routes, Route } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  FileText, 
  Search, 
  BarChart3,
  FolderOpen,
  Calendar
} from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Sidebar from '../../components/layout/Sidebar'
import HROverview from './HROverview'
import EmployeeManagement from './EmployeeManagement'
import AddEmployee from './AddEmployee'
import EmployeeSearch from './EmployeeSearch'
import HRReports from './HRReports'
import DocumentManagement from './DocumentManagement'

const HRDashboard = () => {
  const navigation = [
    { name: 'Dashboard', href: '/hr', icon: LayoutDashboard },
    { name: 'Employee Management', href: '/hr/employees', icon: Users, badge: '156' },
    { name: 'Add Employee', href: '/hr/add-employee', icon: UserPlus },
    { name: 'Search Employees', href: '/hr/search', icon: Search },
    { name: 'Documents', href: '/hr/documents', icon: FolderOpen },
    { name: 'Reports', href: '/hr/reports', icon: BarChart3 },
  ]

  const sidebar = <Sidebar navigation={navigation} userRole="hr" />

  return (
    <DashboardLayout sidebar={sidebar} title="HR Dashboard">
      <Routes>
        <Route index element={<HROverview />} />
        <Route path="employees" element={<EmployeeManagement />} />
        <Route path="add-employee" element={<AddEmployee />} />
        <Route path="search" element={<EmployeeSearch />} />
        <Route path="documents" element={<DocumentManagement />} />
        <Route path="reports" element={<HRReports />} />
      </Routes>
    </DashboardLayout>
  )
}

export default HRDashboard