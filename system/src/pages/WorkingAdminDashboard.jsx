import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import apiService from '../services/api'
import toast from 'react-hot-toast'

const WorkingAdminDashboard = () => {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)

  // HR Staff Management state
  const [selectedHRStaff, setSelectedHRStaff] = useState(null)
  const [showHRManageModal, setShowHRManageModal] = useState(false)
  const [hrStaffForm, setHRStaffForm] = useState({
    id: '',
    name: '',
    email: '',
    position: '',
    permissions: [],
    status: 'active'
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [empResult, deptResult, statsResult, auditResult] = await Promise.all([
        apiService.getEmployees(),
        apiService.getDepartments(),
        apiService.getDashboardStats(),
        apiService.getAuditLogs(20)
      ])

      if (empResult.success) {
        console.log('Admin Dashboard - Loaded employees:', empResult.data)
        setEmployees(empResult.data)
      }
      if (deptResult.success) setDepartments(deptResult.data)
      if (statsResult.success) setStats(statsResult.data)
      if (auditResult.success) setAuditLogs(auditResult.data)
    } catch (error) {
      toast.error('Failed to load data')
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const displayStats = [
    { name: 'Total Employees', value: stats.total_employees || 0, change: `${stats.active_employees || 0} active`, color: '#0D47A1' },
    { name: 'HR Staff', value: employees.filter(emp => emp.department === 'Human Resources').length, change: 'Active HR', color: '#059669' },
    { name: 'Departments', value: stats.total_departments || 0, change: 'Active departments', color: '#7c3aed' },
    { name: 'Pending Requests', value: stats.pending_requests || 0, change: 'Awaiting approval', color: '#ea580c' }
  ]

  const handleDeleteEmployee = async (id) => {
    console.log('Admin Dashboard - Attempting to delete employee with ID:', id, typeof id)

    if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      try {
        const result = await apiService.deleteEmployee(id)
        console.log('Admin Dashboard - Delete result:', result)

        if (result.success) {
          toast.success('Employee deleted successfully!')
          loadData()
        } else {
          toast.error(result.message || 'Failed to delete employee')
        }
      } catch (error) {
        toast.error('Failed to delete employee')
        console.error('Error deleting employee:', error)
      }
    }
  }

  // HR Staff Management Functions
  const handleManageHRStaff = (staff) => {
    setSelectedHRStaff(staff)
    setHRStaffForm({
      id: staff.id,
      name: staff.name,
      email: staff.email,
      position: staff.position,
      permissions: getHRPermissions(staff.position),
      status: staff.status
    })
    setShowHRManageModal(true)
  }

  const getHRPermissions = (position) => {
    // Define permissions based on HR position
    const permissionSets = {
      'HR Manager': ['manage_employees', 'manage_documents', 'approve_requests', 'generate_reports', 'manage_hr_staff'],
      'HR Specialist': ['manage_employees', 'manage_documents', 'approve_requests', 'generate_reports'],
      'HR Assistant': ['manage_employees', 'manage_documents', 'generate_reports'],
      'HR Coordinator': ['manage_employees', 'approve_requests', 'generate_reports']
    }
    return permissionSets[position] || ['manage_employees']
  }

  const handleUpdateHRStaff = async () => {
    try {
      const result = await apiService.updateEmployee(hrStaffForm)
      if (result.success) {
        toast.success('HR staff updated successfully!')
        setShowHRManageModal(false)
        loadData()
      } else {
        toast.error(result.message || 'Failed to update HR staff')
      }
    } catch (error) {
      toast.error('Failed to update HR staff')
      console.error('Error updating HR staff:', error)
    }
  }

  const handleDeactivateHRStaff = async (staffId) => {
    if (window.confirm('Are you sure you want to deactivate this HR staff member? They will lose access to the system.')) {
      try {
        const result = await apiService.updateEmployee({ id: staffId, status: 'inactive' })
        if (result.success) {
          toast.success('HR staff deactivated successfully!')
          setShowHRManageModal(false)
          loadData()
        } else {
          toast.error('Failed to deactivate HR staff')
        }
      } catch (error) {
        toast.error('Failed to deactivate HR staff')
        console.error('Error deactivating HR staff:', error)
      }
    }
  }

  const handleReactivateHRStaff = async (staffId) => {
    try {
      const result = await apiService.updateEmployee({ id: staffId, status: 'active' })
      if (result.success) {
        toast.success('HR staff reactivated successfully!')
        setShowHRManageModal(false)
        loadData()
      } else {
        toast.error('Failed to reactivate HR staff')
      }
    } catch (error) {
      toast.error('Failed to reactivate HR staff')
      console.error('Error reactivating HR staff:', error)
    }
  }

  const handleGenerateReport = async (reportType) => {
    try {
      let result
      switch (reportType) {
        case 'system-overview':
          result = await apiService.getDashboardStats()
          break
        case 'employee-report':
          result = await apiService.getEmployeeSummaryReport()
          break
        case 'audit-summary':
          result = await apiService.getAuditStats()
          break
        default:
          toast.error('Unknown report type')
          return
      }

      if (result.success) {
        generateProfessionalReport(reportType, result.data)
        toast.success('Report generated successfully!')
      } else {
        toast.error('Failed to generate report')
      }
    } catch (error) {
      toast.error('Error generating report')
      console.error('Report generation error:', error)
    }
  }

  const generateProfessionalReport = (reportType, data) => {
    const reportWindow = window.open('', '_blank', 'width=800,height=600')

    let reportTitle = ''
    let reportContent = ''

    switch (reportType) {
      case 'system-overview':
        reportTitle = 'System Overview Report'
        reportContent = generateSystemOverviewReport(data)
        break
      case 'employee-report':
        reportTitle = 'Employee Summary Report'
        reportContent = generateEmployeeReport(data)
        break
      case 'audit-summary':
        reportTitle = 'Audit Summary Report'
        reportContent = generateAuditReport(data)
        break
    }

    const reportHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${reportTitle} - GEIS</title>
        <style>
          body {
            font-family: 'Times New Roman', serif;
            margin: 0;
            padding: 20px;
            background: white;
            color: #000;
            line-height: 1.6;
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #0D47A1;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #0D47A1;
            margin-bottom: 10px;
          }
          .agency-name {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .report-title {
            font-size: 20px;
            font-weight: bold;
            margin: 20px 0;
            text-transform: uppercase;
          }
          .report-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            padding: 15px;
            background: #f8f9fa;
            border: 1px solid #dee2e6;
          }
          .section {
            margin-bottom: 30px;
          }
          .section-title {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 15px;
            color: #0D47A1;
            border-bottom: 1px solid #0D47A1;
            padding-bottom: 5px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th, td {
            border: 1px solid #000;
            padding: 8px;
            text-align: left;
          }
          th {
            background: #f8f9fa;
            font-weight: bold;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
          }
          .stat-box {
            border: 1px solid #000;
            padding: 15px;
            text-align: center;
          }
          .stat-number {
            font-size: 24px;
            font-weight: bold;
            color: #0D47A1;
          }
          .footer {
            margin-top: 50px;
            border-top: 1px solid #000;
            padding-top: 20px;
            text-align: center;
            font-size: 12px;
          }
          .signature-section {
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
          }
          .signature-box {
            text-align: center;
            width: 200px;
          }
          .signature-line {
            border-top: 1px solid #000;
            margin-top: 40px;
            padding-top: 5px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">🏛️ REPUBLIC OF THE PHILIPPINES</div>
          <div class="agency-name">GOVERNMENT EMPLOYEE INFORMATION SYSTEM</div>
          <div style="font-size: 14px; margin-top: 10px;">
            Official Government Report
          </div>
        </div>

        <div class="report-title">${reportTitle}</div>

        <div class="report-info">
          <div>
            <strong>Report ID:</strong> RPT-${Date.now()}<br>
            <strong>Generated By:</strong> ${user?.name || 'System Administrator'}<br>
            <strong>Position:</strong> ${user?.position || 'System Administrator'}
          </div>
          <div>
            <strong>Date Generated:</strong> ${new Date().toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })}<br>
            <strong>Time:</strong> ${new Date().toLocaleTimeString('en-PH')}<br>
            <strong>Classification:</strong> OFFICIAL USE ONLY
          </div>
        </div>

        ${reportContent}

        <div class="signature-section">
          <div class="signature-box">
            <div class="signature-line">
              <strong>Prepared By:</strong><br>
              ${user?.name || 'System Administrator'}<br>
              ${user?.position || 'System Administrator'}
            </div>
          </div>
          <div class="signature-box">
            <div class="signature-line">
              <strong>Reviewed By:</strong><br>
              HR Manager<br>
              Human Resources Department
            </div>
          </div>
        </div>

        <div class="footer">
          <p><strong>CONFIDENTIAL DOCUMENT</strong></p>
          <p>This report contains sensitive government information and is intended for official use only.</p>
          <p>Generated by Government Employee Information System (GEIS) v1.0</p>
          <p>Page 1 of 1 | Report ID: RPT-${Date.now()}</p>
        </div>

        <div class="no-print" style="margin-top: 30px; text-align: center;">
          <button onclick="window.print()" style="padding: 10px 20px; background: #0D47A1; color: white; border: none; border-radius: 5px; margin-right: 10px; cursor: pointer;">
            🖨️ Print Report
          </button>
          <button onclick="window.close()" style="padding: 10px 20px; background: #6b7280; color: white; border: none; border-radius: 5px; cursor: pointer;">
            ✕ Close
          </button>
        </div>
      </body>
      </html>
    `

    reportWindow.document.write(reportHTML)
    reportWindow.document.close()
  }

  const generateSystemOverviewReport = (data) => {
    return `
      <div class="section">
        <div class="section-title">EXECUTIVE SUMMARY</div>
        <p>This report provides a comprehensive overview of the Government Employee Information System (GEIS) 
        as of ${new Date().toLocaleDateString('en-PH')}. The system currently manages employee records, 
        departmental information, and administrative functions across the organization.</p>
      </div>

      <div class="section">
        <div class="section-title">SYSTEM STATISTICS</div>
        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-number">${data?.total_employees || employees.length}</div>
            <div>Total Employees</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">${data?.active_employees || employees.filter(e => e.status === 'active').length}</div>
            <div>Active Employees</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">${data?.total_departments || departments.length}</div>
            <div>Total Departments</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">${data?.pending_requests || 0}</div>
            <div>Pending Requests</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">DEPARTMENTAL BREAKDOWN</div>
        <table>
          <thead>
            <tr>
              <th>Department</th>
              <th>Employee Count</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${departments.map(dept => `
              <tr>
                <td>${dept.name}</td>
                <td>${employees.filter(emp => emp.department_id === dept.id).length}</td>
                <td>Active</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="section-title">SYSTEM HEALTH STATUS</div>
        <table>
          <thead>
            <tr>
              <th>Component</th>
              <th>Status</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Employee Database</td>
              <td style="color: green;">✓ Operational</td>
              <td>${new Date().toLocaleDateString()}</td>
            </tr>
            <tr>
              <td>Authentication System</td>
              <td style="color: green;">✓ Operational</td>
              <td>${new Date().toLocaleDateString()}</td>
            </tr>
            <tr>
              <td>Document Management</td>
              <td style="color: green;">✓ Operational</td>
              <td>${new Date().toLocaleDateString()}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `
  }

  const generateEmployeeReport = (data) => {
    return `
      <div class="section">
        <div class="section-title">EMPLOYEE SUMMARY</div>
        <p>Comprehensive listing of all employees in the Government Employee Information System.</p>
      </div>

      <div class="section">
        <div class="section-title">EMPLOYEE ROSTER</div>
        <table>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Full Name</th>
              <th>Position</th>
              <th>Department</th>
              <th>Status</th>
              <th>Hire Date</th>
            </tr>
          </thead>
          <tbody>
            ${employees.map(emp => `
              <tr>
                <td>${emp.employee_id}</td>
                <td>${emp.name}</td>
                <td>${emp.position}</td>
                <td>${emp.department}</td>
                <td>${emp.status}</td>
                <td>${emp.hire_date ? new Date(emp.hire_date).toLocaleDateString() : 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="section-title">EMPLOYMENT STATISTICS</div>
        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-number">${employees.filter(e => e.status === 'active').length}</div>
            <div>Active Employees</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">${employees.filter(e => e.status === 'inactive').length}</div>
            <div>Inactive Employees</div>
          </div>
        </div>
      </div>
    `
  }

  const generateAuditReport = (data) => {
    return `
      <div class="section">
        <div class="section-title">AUDIT SUMMARY</div>
        <p>System audit trail and security log summary for the reporting period.</p>
      </div>

      <div class="section">
        <div class="section-title">RECENT SYSTEM ACTIVITIES</div>
        <table>
          <thead>
            <tr>
              <th>Date/Time</th>
              <th>User</th>
              <th>Action</th>
              <th>Resource</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${auditLogs.slice(0, 10).map(log => `
              <tr>
                <td>${new Date(log.created_at).toLocaleString()}</td>
                <td>${log.user_name || 'System'}</td>
                <td>${log.action}</td>
                <td>${log.resource_type}</td>
                <td style="color: green;">Success</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="section-title">SECURITY METRICS</div>
        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-number">${auditLogs.length}</div>
            <div>Total Audit Entries</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">0</div>
            <div>Security Incidents</div>
          </div>
        </div>
      </div>
    `
  }

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'employees', name: 'Manage Employees', icon: '👤' },
    { id: 'hr', name: 'Manage HR Staff', icon: '👥' },
    { id: 'reports', name: 'System Reports', icon: '📈' },
    { id: 'audit', name: 'Audit Logs', icon: '📋' },
    { id: 'settings', name: 'System Settings', icon: '⚙️' }
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f9fafb', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Sidebar */}
      <div style={{
        width: '256px',
        background: 'white',
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            background: '#0D47A1',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            marginRight: '12px'
          }}>
            G
          </div>
          <span style={{ fontWeight: '600', color: '#1f2937' }}>GEIS</span>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '16px' }}>
          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                padding: '12px',
                marginBottom: '4px',
                background: activeTab === item.id ? '#eff6ff' : 'transparent',
                color: activeTab === item.id ? '#1d4ed8' : '#6b7280',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                textAlign: 'left'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== item.id) {
                  e.target.style.background = '#f3f4f6'
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== item.id) {
                  e.target.style.background = 'transparent'
                }
              }}
            >
              <span style={{ marginRight: '12px', fontSize: '16px' }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.name}</span>
              {item.badge && (
                <span style={{
                  background: '#dbeafe',
                  color: '#1d4ed8',
                  fontSize: '12px',
                  padding: '2px 8px',
                  borderRadius: '12px'
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <header style={{
          background: 'white',
          borderBottom: '1px solid #e5e7eb',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#1f2937' }}>
            Admin Dashboard
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>{user?.name}</p>
              <p style={{ fontSize: '12px', color: '#6b7280' }}>{user?.role}</p>
            </div>
            <div style={{
              width: '32px',
              height: '32px',
              background: '#0D47A1',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              {user?.name?.charAt(0)}
            </div>
            <button
              onClick={logout}
              style={{
                padding: '8px 16px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Logout
            </button>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
          {activeTab === 'dashboard' && (
            <div>
              {/* Stats Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '24px',
                marginBottom: '32px'
              }}>
                {displayStats.map((stat, index) => (
                  <div
                    key={stat.name}
                    style={{
                      background: 'white',
                      padding: '24px',
                      borderRadius: '12px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: stat.color,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '16px',
                        flexShrink: 0
                      }}>
                        <span style={{ color: 'white', fontSize: '20px' }}>📊</span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                          fontSize: '14px',
                          color: '#6b7280',
                          marginBottom: '4px',
                          fontWeight: '500',
                          lineHeight: '1.2'
                        }}>
                          {stat.name}
                        </p>
                        <p style={{
                          fontSize: '28px',
                          fontWeight: 'bold',
                          color: '#1f2937',
                          marginBottom: '4px',
                          lineHeight: '1'
                        }}>
                          {stat.value}
                        </p>
                        <p style={{
                          fontSize: '12px',
                          fontWeight: '500',
                          color: '#6b7280',
                          lineHeight: '1.2'
                        }}>
                          {stat.change}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent Activities */}
              <div style={{
                background: 'white',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>Recent Activities</h3>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>Latest system activities and user actions</p>
                </div>
                <div style={{ padding: '16px' }}>
                  {loading ? (
                    <div style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>
                      Loading activities...
                    </div>
                  ) : auditLogs.length > 0 ? (
                    auditLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '12px',
                          marginBottom: '8px',
                          background: '#f9fafb',
                          borderRadius: '8px'
                        }}
                      >
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: log.action === 'LOGIN' ? '#059669' :
                            log.action.includes('DELETE') ? '#ef4444' :
                              log.action.includes('CREATE') ? '#0D47A1' : '#ea580c',
                          marginRight: '12px'
                        }} />
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: '14px', color: '#1f2937' }}>
                            {log.user_name || 'System'} - {log.action.replace('_', ' ').toLowerCase()}
                          </p>
                          <p style={{ fontSize: '12px', color: '#6b7280' }}>
                            {log.details} • {new Date(log.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>
                      No recent activities
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'hr' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>HR Staff Management</h3>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  Loading HR staff...
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                  {employees.filter(emp => emp.department === 'Human Resources').map((staff) => (
                    <div key={staff.id} style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                      <h4 style={{ fontWeight: '600', marginBottom: '8px' }}>{staff.name}</h4>
                      <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>{staff.email}</p>
                      <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>{staff.position}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          background: staff.status === 'active' ? '#dcfce7' : '#fee2e2',
                          color: staff.status === 'active' ? '#166534' : '#dc2626'
                        }}>
                          {staff.status}
                        </span>
                        <button
                          onClick={() => handleManageHRStaff(staff)}
                          style={{
                            padding: '4px 8px',
                            background: '#0D47A1',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Manage
                        </button>
                      </div>
                    </div>
                  ))}

                  {employees.filter(emp => emp.department === 'Human Resources').length === 0 && (
                    <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280', gridColumn: '1 / -1' }}>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>👥</div>
                      <p>No HR staff found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'employees' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Employee Management</h3>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  Loading employees...
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Employee</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Department</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Position</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Salary</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((emp) => (
                        <tr key={emp.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '12px' }}>
                            <div>
                              <div style={{ fontWeight: '500' }}>{emp.name}</div>
                              <div style={{ fontSize: '12px', color: '#6b7280' }}>{emp.employee_id}</div>
                              <div style={{ fontSize: '12px', color: '#6b7280' }}>{emp.email}</div>
                            </div>
                          </td>
                          <td style={{ padding: '12px', color: '#6b7280' }}>{emp.department}</td>
                          <td style={{ padding: '12px', color: '#6b7280' }}>{emp.position}</td>
                          <td style={{ padding: '12px', color: '#6b7280' }}>₱{emp.salary?.toLocaleString()}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '12px',
                              fontSize: '12px',
                              background: emp.status === 'active' ? '#dcfce7' : '#fef3c7',
                              color: emp.status === 'active' ? '#166534' : '#92400e'
                            }}>
                              {emp.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px' }}>
                            <button
                              onClick={() => handleDeleteEmployee(emp.id)}
                              style={{
                                padding: '4px 8px',
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {employees.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>👤</div>
                      <p>No employees found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reports' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>System Reports</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                {[
                  { id: 'system-overview', name: 'System Overview', description: 'Complete system statistics', icon: '📊' },
                  { id: 'employee-report', name: 'Employee Report', description: 'Employee summary and analysis', icon: '👥' },
                  { id: 'audit-summary', name: 'Audit Summary', description: 'System audit and security logs', icon: '🔒' }
                ].map((report) => (
                  <div key={report.id} style={{ padding: '20px', border: '1px solid #e5e7eb', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '32px', marginBottom: '12px' }}>{report.icon}</div>
                    <h4 style={{ fontWeight: '600', marginBottom: '8px' }}>{report.name}</h4>
                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>{report.description}</p>
                    <button
                      onClick={() => handleGenerateReport(report.id)}
                      style={{
                        padding: '8px 16px',
                        background: '#0D47A1',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                    >
                      Generate
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Audit Logs</h3>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  Loading audit logs...
                </div>
              ) : (
                <div style={{ space: '16px 0' }}>
                  {auditLogs.map((log) => (
                    <div key={log.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      marginBottom: '8px',
                      background: '#f9fafb',
                      borderRadius: '8px'
                    }}>
                      <div>
                        <div style={{ fontWeight: '500' }}>{log.action.replace('_', ' ')}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          {log.user_name || 'System'} • {new Date(log.created_at).toLocaleString()}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                          {log.details}
                        </div>
                      </div>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        background: log.action.includes('FAILED') ? '#fee2e2' : '#dcfce7',
                        color: log.action.includes('FAILED') ? '#dc2626' : '#166534'
                      }}>
                        {log.action.includes('FAILED') ? 'Failed' : 'Success'}
                      </span>
                    </div>
                  ))}

                  {auditLogs.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
                      <p>No audit logs found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>System Settings</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <div>
                  <h4 style={{ fontWeight: '600', marginBottom: '12px' }}>General Settings</h4>
                  <div style={{ space: '8px 0' }}>
                    <div style={{ marginBottom: '8px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>System Name</label>
                      <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                        value="Government Employee Information System" readOnly />
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Timezone</label>
                      <select style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}>
                        <option>Asia/Manila (GMT+8)</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 style={{ fontWeight: '600', marginBottom: '12px' }}>Security Settings</h4>
                  <div style={{ space: '8px 0' }}>
                    <div style={{ marginBottom: '8px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Session Timeout</label>
                      <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                        value="30 minutes" readOnly />
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Max Login Attempts</label>
                      <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                        value="5" readOnly />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* HR Staff Management Modal */}
      {showHRManageModal && selectedHRStaff && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Manage HR Staff</h3>
              <button
                onClick={() => setShowHRManageModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ✕
              </button>
            </div>

            {/* Staff Information */}
            <div style={{
              padding: '16px',
              background: '#f9fafb',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  background: '#059669',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '16px',
                  color: 'white',
                  fontSize: '20px'
                }}>
                  👤
                </div>
                <div>
                  <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px', color: '#1f2937' }}>
                    {selectedHRStaff.name}
                  </h4>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>
                    {selectedHRStaff.position} • {selectedHRStaff.email}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
                <div>
                  <span style={{ fontWeight: '500', color: '#374151' }}>Employee ID: </span>
                  <span style={{ color: '#6b7280' }}>{selectedHRStaff.employee_id}</span>
                </div>
                <div>
                  <span style={{ fontWeight: '500', color: '#374151' }}>Status: </span>
                  <span style={{
                    color: selectedHRStaff.status === 'active' ? '#059669' : '#ef4444',
                    fontWeight: '500'
                  }}>
                    {selectedHRStaff.status.charAt(0).toUpperCase() + selectedHRStaff.status.slice(1)}
                  </span>
                </div>
                <div>
                  <span style={{ fontWeight: '500', color: '#374151' }}>Department: </span>
                  <span style={{ color: '#6b7280' }}>{selectedHRStaff.department}</span>
                </div>
                <div>
                  <span style={{ fontWeight: '500', color: '#374151' }}>Hire Date: </span>
                  <span style={{ color: '#6b7280' }}>
                    {selectedHRStaff.hire_date ? new Date(selectedHRStaff.hire_date).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Position and Permissions */}
            <div style={{ marginBottom: '20px' }}>
              <h5 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1f2937' }}>
                Position & Permissions
              </h5>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                  Position
                </label>
                <select
                  value={hrStaffForm.position}
                  onChange={(e) => {
                    const newPosition = e.target.value
                    setHRStaffForm({
                      ...hrStaffForm,
                      position: newPosition,
                      permissions: getHRPermissions(newPosition)
                    })
                  }}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px'
                  }}
                >
                  <option value="HR Manager">HR Manager</option>
                  <option value="HR Specialist">HR Specialist</option>
                  <option value="HR Assistant">HR Assistant</option>
                  <option value="HR Coordinator">HR Coordinator</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                  System Permissions
                </label>
                <div style={{
                  padding: '12px',
                  background: '#f3f4f6',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db'
                }}>
                  {hrStaffForm.permissions.map((permission, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      marginBottom: '4px',
                      fontSize: '14px'
                    }}>
                      <span style={{ color: '#059669', marginRight: '8px' }}>✓</span>
                      <span style={{ color: '#374151' }}>
                        {permission.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={handleUpdateHRStaff}
                style={{
                  padding: '12px 16px',
                  background: '#059669',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                💾 Update Position
              </button>

              {selectedHRStaff.status === 'active' ? (
                <button
                  onClick={() => handleDeactivateHRStaff(selectedHRStaff.id)}
                  style={{
                    padding: '12px 16px',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  🚫 Deactivate Access
                </button>
              ) : (
                <button
                  onClick={() => handleReactivateHRStaff(selectedHRStaff.id)}
                  style={{
                    padding: '12px 16px',
                    background: '#059669',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  ✅ Reactivate Access
                </button>
              )}

              <button
                onClick={() => setShowHRManageModal(false)}
                style={{
                  padding: '12px 16px',
                  background: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                ✕ Close
              </button>
            </div>

            {/* Warning for Deactivation */}
            {selectedHRStaff.status === 'active' && (
              <div style={{
                marginTop: '20px',
                padding: '12px',
                background: '#fef3c7',
                border: '1px solid #fbbf24',
                borderRadius: '6px'
              }}>
                <p style={{ fontSize: '12px', color: '#92400e', margin: 0 }}>
                  <strong>⚠️ Warning:</strong> Deactivating HR staff will immediately revoke their system access.
                  They will not be able to log in or perform any HR functions until reactivated.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default WorkingAdminDashboard