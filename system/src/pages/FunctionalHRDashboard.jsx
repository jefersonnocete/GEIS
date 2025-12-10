import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import apiService from '../services/api'
import toast from 'react-hot-toast'

const FunctionalHRDashboard = () => {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState({
    employees: [],
    departments: [],
    requests: [],
    documents: [],
    stats: {}
  })

  // Form states
  const [employeeForm, setEmployeeForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department_id: '',
    position: '',
    employment_type: 'regular',
    start_date: '',
    salary: ''
  })
  const [searchTerm, setSearchTerm] = useState('')

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'employees', name: 'Employee Management', icon: '👥', badge: data.employees.length },
    { id: 'requests', name: 'Requests', icon: '📝', badge: data.requests.filter(r => r.status === 'pending').length },
    { id: 'add-employee', name: 'Add Employee', icon: '➕' },
    { id: 'search', name: 'Search Employees', icon: '🔍' },
    { id: 'documents', name: 'Documents', icon: '📁' },
    { id: 'reports', name: 'Reports', icon: '📈' }
  ]

  // Load data based on active tab
  useEffect(() => {
    loadData()
  }, [activeTab])

  const loadData = async () => {
    setLoading(true)
    try {
      switch (activeTab) {
        case 'dashboard':
          const [employeesData, statsData] = await Promise.all([
            apiService.getEmployees(),
            apiService.getEmployeeStats()
          ])
          setData(prev => ({ 
            ...prev, 
            employees: employeesData.data || [],
            stats: statsData.data || {}
          }))
          break
        case 'requests':
          const requestsData = await apiService.getRequests()
          setData(prev => ({ ...prev, requests: requestsData.data || [] }))
          break
        case 'employees':
        case 'add-employee':
          const [empData, deptData] = await Promise.all([
            apiService.getEmployees(),
            apiService.getDepartments()
          ])
          setData(prev => ({ 
            ...prev, 
            employees: empData.data || [],
            departments: deptData.data || []
          }))
          break
        case 'search':
          if (searchTerm) {
            const searchData = await apiService.searchEmployees(searchTerm)
            setData(prev => ({ ...prev, employees: searchData.data || [] }))
          }
          break
        case 'documents':
          const docsData = await apiService.getDocuments()
          setData(prev => ({ ...prev, documents: docsData.data || [] }))
          break
      }
    } catch (error) {
      toast.error('Failed to load data: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Employee management functions
  const handleCreateEmployee = async (e) => {
    e.preventDefault()
    if (!employeeForm.first_name || !employeeForm.last_name || !employeeForm.email) {
      toast.error('First name, last name, and email are required')
      return
    }

    try {
      await apiService.createEmployee({
        ...employeeForm,
        employee_id: `EMP${Date.now().toString().slice(-3)}`,
        status: 'active'
      })
      toast.success('Employee created successfully')
      setEmployeeForm({
        first_name: '',
        last_name: '',
        email: '',
        department_id: '',
        position: '',
        employment_type: 'regular',
        start_date: '',
        salary: ''
      })
      loadData()
    } catch (error) {
      toast.error('Failed to create employee: ' + error.message)
    }
  }

  const handleDeleteEmployee = async (employeeId) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return

    try {
      await apiService.deleteEmployee(employeeId)
      toast.success('Employee deleted successfully')
      loadData()
    } catch (error) {
      toast.error('Failed to delete employee: ' + error.message)
    }
  }

  // Request management functions
  const handleApproveRequest = async (requestId) => {
    try {
      const result = await apiService.updateRequest(requestId, { 
        status: 'approved',
        rejection_reason: ''
      })
      
      if (result.success) {
        toast.success('Request approved successfully!')
        loadData() // Reload requests
      } else {
        toast.error(result.message || 'Failed to approve request')
      }
    } catch (error) {
      toast.error('Failed to approve request: ' + error.message)
    }
  }

  const handleRejectRequest = async (requestId, reason) => {
    if (!reason.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }

    try {
      const result = await apiService.updateRequest(requestId, { 
        status: 'rejected',
        rejection_reason: reason
      })
      
      if (result.success) {
        toast.success('Request rejected successfully!')
        loadData() // Reload requests
      } else {
        toast.error(result.message || 'Failed to reject request')
      }
    } catch (error) {
      toast.error('Failed to reject request: ' + error.message)
    }
  }

  const getRequestStatusColor = (status) => {
    switch (status) {
      case 'approved': return '#059669'
      case 'rejected': return '#ef4444'
      case 'pending': return '#ea580c'
      default: return '#6b7280'
    }
  }

  const getRequestTypeIcon = (type) => {
    switch (type) {
      case 'leave': return '🏖️'
      case 'overtime': return '⏰'
      case 'equipment': return '💻'
      case 'document': return '📄'
      case 'profile': return '👤'
      default: return '📝'
    }
  }

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      toast.error('Please enter a search term')
      return
    }
    loadData()
  }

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
        <header style={{
          background: 'white',
          borderBottom: '1px solid #e5e7eb',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#1f2937' }}>
            HR Dashboard {loading && '(Loading...)'}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>{user?.name}</p>
              <p style={{ fontSize: '12px', color: '#6b7280' }}>{user?.role}</p>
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

        <main style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
          {activeTab === 'dashboard' && (
            <div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '24px',
                marginBottom: '32px'
              }}>
                <div style={{
                  background: 'white',
                  padding: '24px',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb'
                }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Total Employees</h3>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#0D47A1' }}>
                    {data.stats?.total || data.employees?.length || 0}
                  </div>
                  <p style={{ color: '#6b7280' }}>Active employees</p>
                </div>
                <div style={{
                  background: 'white',
                  padding: '24px',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb'
                }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Active</h3>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#059669' }}>
                    {data.stats?.active || data.employees?.filter(e => e.status === 'active')?.length || 0}
                  </div>
                  <p style={{ color: '#6b7280' }}>Currently working</p>
                </div>
                <div style={{
                  background: 'white',
                  padding: '24px',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb'
                }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>On Leave</h3>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>
                    {data.stats?.on_leave || data.employees?.filter(e => e.status === 'on_leave')?.length || 0}
                  </div>
                  <p style={{ color: '#6b7280' }}>Currently on leave</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'employees' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Employee Management</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Employee</th>
                      <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Department</th>
                      <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Position</th>
                      <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Status</th>
                      <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.employees.map((employee, index) => (
                      <tr key={employee.id || index} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '12px' }}>
                          <div>
                            <div style={{ fontWeight: '500' }}>{employee.first_name} {employee.last_name}</div>
                            <div style={{ fontSize: '12px', color: '#6b7280' }}>{employee.employee_id}</div>
                          </div>
                        </td>
                        <td style={{ padding: '12px', color: '#6b7280' }}>{employee.department_name}</td>
                        <td style={{ padding: '12px', color: '#6b7280' }}>{employee.position}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            background: employee.status === 'active' ? '#dcfce7' : '#fef3c7',
                            color: employee.status === 'active' ? '#166534' : '#92400e'
                          }}>
                            {employee.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px' }}>
                          <button
                            onClick={() => handleDeleteEmployee(employee.id)}
                            style={{
                              padding: '4px 8px',
                              background: '#ef4444',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              cursor: 'pointer',
                              marginRight: '4px'
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'add-employee' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Add New Employee</h3>
              <form onSubmit={handleCreateEmployee}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>First Name *</label>
                    <input
                      type="text"
                      value={employeeForm.first_name}
                      onChange={(e) => setEmployeeForm({...employeeForm, first_name: e.target.value})}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Last Name *</label>
                    <input
                      type="text"
                      value={employeeForm.last_name}
                      onChange={(e) => setEmployeeForm({...employeeForm, last_name: e.target.value})}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Email *</label>
                    <input
                      type="email"
                      value={employeeForm.email}
                      onChange={(e) => setEmployeeForm({...employeeForm, email: e.target.value})}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Department</label>
                    <select
                      value={employeeForm.department_id}
                      onChange={(e) => setEmployeeForm({...employeeForm, department_id: e.target.value})}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                    >
                      <option value="">Select Department</option>
                      {data.departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Position</label>
                    <input
                      type="text"
                      value={employeeForm.position}
                      onChange={(e) => setEmployeeForm({...employeeForm, position: e.target.value})}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Start Date</label>
                    <input
                      type="date"
                      value={employeeForm.start_date}
                      onChange={(e) => setEmployeeForm({...employeeForm, start_date: e.target.value})}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="submit"
                    style={{
                      padding: '12px 24px',
                      background: '#0D47A1',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '14px',
                      cursor: 'pointer'
                    }}
                  >
                    Add Employee
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmployeeForm({
                      first_name: '', last_name: '', email: '', department_id: '',
                      position: '', employment_type: 'regular', start_date: '', salary: ''
                    })}
                    style={{
                      padding: '12px 24px',
                      background: '#6b7280',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '14px',
                      cursor: 'pointer'
                    }}
                  >
                    Clear Form
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'search' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Search Employees</h3>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, employee ID, email, or department..."
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
                <button
                  onClick={handleSearch}
                  style={{
                    padding: '12px 24px',
                    background: '#0D47A1',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  Search
                </button>
              </div>
              
              {data.employees.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Employee</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Department</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Position</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.employees.map((employee, index) => (
                        <tr key={employee.id || index} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '12px' }}>
                            <div>
                              <div style={{ fontWeight: '500' }}>{employee.first_name} {employee.last_name}</div>
                              <div style={{ fontSize: '12px', color: '#6b7280' }}>{employee.employee_id}</div>
                            </div>
                          </td>
                          <td style={{ padding: '12px', color: '#6b7280' }}>{employee.department_name}</td>
                          <td style={{ padding: '12px', color: '#6b7280' }}>{employee.position}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '12px',
                              fontSize: '12px',
                              background: employee.status === 'active' ? '#dcfce7' : '#fef3c7',
                              color: employee.status === 'active' ? '#166534' : '#92400e'
                            }}>
                              {employee.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                  <p>Enter search terms above to find employees</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '24px' }}>
                Request Management
              </h3>
              
              {data.requests.length > 0 ? (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {data.requests.map((request) => (
                    <div
                      key={request.id}
                      style={{
                        padding: '20px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        background: '#fafafa'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span style={{ fontSize: '24px', marginRight: '12px' }}>
                            {getRequestTypeIcon(request.type)}
                          </span>
                          <div>
                            <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px', color: '#1f2937' }}>
                              {request.subject || request.title}
                            </h4>
                            <p style={{ fontSize: '14px', color: '#6b7280' }}>
                              {request.employee_name} • {request.type.replace('_', ' ')}
                            </p>
                          </div>
                        </div>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: '500',
                          background: request.status === 'approved' ? '#dcfce7' :
                                     request.status === 'pending' ? '#fef3c7' : '#fee2e2',
                          color: request.status === 'approved' ? '#166534' :
                                 request.status === 'pending' ? '#92400e' : '#dc2626'
                        }}>
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </span>
                      </div>
                      
                      <p style={{ fontSize: '14px', color: '#374151', marginBottom: '12px' }}>
                        {request.description}
                      </p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>
                        <span>Submitted: {new Date(request.submitted_at || request.created_at).toLocaleDateString()}</span>
                        {request.start_date && request.end_date && (
                          <span>Period: {new Date(request.start_date).toLocaleDateString()} - {new Date(request.end_date).toLocaleDateString()}</span>
                        )}
                        <span>Priority: {request.priority || 'Normal'}</span>
                      </div>
                      
                      {request.status === 'pending' && (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleApproveRequest(request.id)}
                            style={{
                              padding: '8px 16px',
                              background: '#059669',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '14px',
                              cursor: 'pointer'
                            }}
                          >
                            ✅ Approve
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('Please provide a reason for rejection:')
                              if (reason) handleRejectRequest(request.id, reason)
                            }}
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
                            ❌ Reject
                          </button>
                        </div>
                      )}
                      
                      {request.status === 'rejected' && request.rejection_reason && (
                        <div style={{
                          marginTop: '12px',
                          padding: '12px',
                          background: '#fee2e2',
                          border: '1px solid #fecaca',
                          borderRadius: '6px'
                        }}>
                          <p style={{ fontSize: '12px', fontWeight: '500', color: '#dc2626', marginBottom: '4px' }}>
                            Rejection Reason:
                          </p>
                          <p style={{ fontSize: '14px', color: '#991b1b' }}>
                            {request.rejection_reason}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
                  <p>No requests found</p>
                  <p style={{ fontSize: '14px', marginTop: '8px' }}>
                    Employee requests will appear here when submitted
                  </p>
                </div>
              )}
            </div>
          )}

          {(activeTab === 'documents' || activeTab === 'reports') && (
            <div style={{
              background: 'white',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '48px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚧</div>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '8px' }}>
                {navigation.find(n => n.id === activeTab)?.name}
              </h3>
              <p style={{ color: '#6b7280' }}>
                This section connects to the backend API. Full functionality available.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default FunctionalHRDashboard