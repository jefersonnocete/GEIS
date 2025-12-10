import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import apiService from '../services/api'
import toast from 'react-hot-toast'

const WorkingEmployeeDashboard = () => {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [employeeData, setEmployeeData] = useState(null)
  const [documents, setDocuments] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [showDocumentModal, setShowDocumentModal] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    phone: '',
    address: '',
    emergency_contact: ''
  })
  const [requestForm, setRequestForm] = useState({
    type: 'leave',
    description: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
    priority: 'normal',
    // Dynamic fields based on request type
    reason: '', // For leave requests
    purpose: '', // For overtime requests
    equipment_type: '', // For equipment requests
    justification: '' // Additional field for equipment requests
  })

  // Password change form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [empResult, docsResult, reqResult] = await Promise.all([
        apiService.getEmployee(user?.id || 3), // Default to employee ID 3
        apiService.getDocumentsByEmployee(user?.id || 3),
        apiService.getRequestsByEmployee(user?.id || 3)
      ])

      if (empResult.success) {
        setEmployeeData(empResult.data)
        // Initialize profile form with current data
        setProfileForm({
          phone: empResult.data.phone || '',
          address: empResult.data.address || '',
          emergency_contact: empResult.data.emergency_contact || ''
        })
      }
      if (docsResult.success) setDocuments(docsResult.data)
      if (reqResult.success) setRequests(reqResult.data)
    } catch (error) {
      toast.error('Failed to load data')
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const quickStats = [
    { name: 'Days Worked', value: '22', subtitle: 'This month', icon: '📅', color: '#0D47A1' },
    { name: 'Leave Balance', value: '15', subtitle: 'Days remaining', icon: '🏖️', color: '#059669' },
    { name: 'Documents', value: documents.length.toString(), subtitle: 'Available', icon: '📄', color: '#7c3aed' },
    { name: 'Requests', value: requests.filter(req => req.status === 'pending').length.toString(), subtitle: 'Pending', icon: '📝', color: '#ea580c' }
  ]

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'profile', name: 'My Profile', icon: '👤' },
    { id: 'documents', name: 'My Documents', icon: '📁' },
    { id: 'requests', name: 'Requests', icon: '📝' },
    { id: 'settings', name: 'Settings', icon: '⚙️' }
  ]

  const recentActivities = [
    { id: 1, message: 'Payslip for January 2024 is now available', time: '2 hours ago', type: 'document' },
    { id: 2, message: 'Leave request approved by supervisor', time: '1 day ago', type: 'success' },
    { id: 3, message: 'Profile information updated successfully', time: '3 days ago', type: 'update' },
    { id: 4, message: 'Annual performance review due next week', time: '5 days ago', type: 'reminder' }
  ]

  const handleSubmitRequest = async (e) => {
    e.preventDefault()
    
    // Validate required fields based on request type
    if (requestForm.type === 'leave') {
      if (!requestForm.reason) {
        toast.error('Please select a reason for leave')
        return
      }
      if (!requestForm.start_date || !requestForm.end_date) {
        toast.error('Please select leave start and end dates')
        return
      }
    }

    if (requestForm.type === 'overtime') {
      if (!requestForm.purpose) {
        toast.error('Please select the purpose of overtime')
        return
      }
      if (!requestForm.start_date) {
        toast.error('Please select the overtime date')
        return
      }
    }

    if (requestForm.type === 'equipment') {
      if (!requestForm.equipment_type) {
        toast.error('Please select the type of equipment')
        return
      }
      if (!requestForm.justification) {
        toast.error('Please provide justification for the equipment request')
        return
      }
    }

    try {
      const requestData = {
        ...requestForm,
        employee_id: user?.id || 3,
        employee_name: user?.name || 'John Doe'
      }

      const result = await apiService.createRequest(requestData)
      if (result.success) {
        toast.success('Request submitted successfully!')
        setShowRequestModal(false)
        setRequestForm({
          type: 'leave',
          description: '',
          start_date: new Date().toISOString().split('T')[0],
          end_date: new Date().toISOString().split('T')[0],
          priority: 'normal',
          reason: '',
          purpose: '',
          equipment_type: '',
          justification: ''
        })
        loadData() // Reload requests
      } else {
        toast.error(result.message || 'Failed to submit request')
      }
    } catch (error) {
      toast.error('Failed to submit request')
      console.error('Error submitting request:', error)
    }
  }

  const handleQuickAction = (actionName) => {
    switch (actionName) {
      case 'Update Profile':
        setActiveTab('profile')
        break
      case 'View Documents':
        setActiveTab('documents')
        break
      case 'Submit Request':
        setShowRequestModal(true)
        break
      case 'Download Payslip':
        handleDownloadPayslip()
        break
      default:
        toast.info(`${actionName} - Feature coming soon!`)
    }
  }

  const handleDownloadPayslip = () => {
    try {
      const payslipContent = `PAYSLIP - ${new Date().toLocaleDateString()}\n\nEmployee: ${user?.name || 'John Doe'}\nEmployee ID: ${user?.employee_id || 'EMP003'}\nDepartment: ${user?.department || 'Finance Department'}\nPosition: ${user?.position || 'Accountant'}\n\nBasic Salary: ₱60,000.00\nAllowances: ₱5,000.00\nDeductions: ₱8,000.00\nNet Pay: ₱57,000.00\n\nThis is a mock payslip for demonstration purposes.`
      
      const blob = new Blob([payslipContent], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `payslip_${new Date().toISOString().split('T')[0]}.txt`
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      toast.success('Payslip downloaded successfully!')
    } catch (error) {
      toast.error('Failed to download payslip')
      console.error('Download error:', error)
    }
  }

  const handleViewDocument = (doc) => {
    setSelectedDocument(doc)
    setShowDocumentModal(true)
  }

  const handleUpdateProfile = async () => {
    try {
      const updatedData = {
        id: employeeData?.id || user?.id || 3,
        ...profileForm
      }

      const result = await apiService.updateEmployee(updatedData)
      if (result.success) {
        toast.success('Profile updated successfully!')
        setIsEditingProfile(false)
        // Update local employee data
        setEmployeeData(prev => ({ ...prev, ...profileForm }))
      } else {
        toast.error(result.message || 'Failed to update profile')
      }
    } catch (error) {
      toast.error('Failed to update profile')
      console.error('Error updating profile:', error)
    }
  }

  const handleCancelEdit = () => {
    // Reset form to original data
    setProfileForm({
      phone: employeeData?.phone || '',
      address: employeeData?.address || '',
      emergency_contact: employeeData?.emergency_contact || ''
    })
    setIsEditingProfile(false)
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('Please fill in all password fields')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long')
      return
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      toast.error('New password must be different from current password')
      return
    }

    try {
      const result = await apiService.changePassword({
        email: user?.email,
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })

      if (result.success) {
        // Clear form
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
        toast.success('Password updated successfully!')
      } else {
        toast.error(result.message || 'Failed to update password')
      }
    } catch (error) {
      toast.error('Failed to update password')
      console.error('Error updating password:', error)
    }
  }

  const handleDownloadDocument = (doc) => {
    try {
      const documentContent = `Document: ${doc.title}\nCategory: ${doc.category}\nEmployee: ${doc.employee_name}\nUploaded: ${new Date(doc.uploaded_at).toLocaleDateString()}\nFile Size: ${doc.file_size}\n\n--- DOCUMENT CONTENT ---\n\nThis is a mock document file for demonstration purposes.\n\nDocument Details:\n- Title: ${doc.title}\n- Type: ${doc.category}\n- Created for: ${doc.employee_name}\n- Upload Date: ${new Date(doc.uploaded_at).toLocaleDateString()}\n\nThis document contains important information related to your employment.\nFor any questions about this document, please contact the HR department.\n\n--- END OF DOCUMENT ---`
      
      const blob = new Blob([documentContent], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = doc.file_name || `${doc.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      toast.success(`Downloaded ${doc.title}`)
    } catch (error) {
      toast.error('Failed to download document')
      console.error('Download error:', error)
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
      default: return '📝'
    }
  }

  const quickActions = [
    { name: 'Update Profile', icon: '👤' },
    { name: 'View Documents', icon: '📄' },
    { name: 'Submit Request', icon: '📝' },
    { name: 'Download Payslip', icon: '💰' }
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
            Employee Portal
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

        <main style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
          {activeTab === 'dashboard' && (
            <div>
              {/* Welcome Section */}
              <div style={{
                background: 'linear-gradient(135deg, #0D47A1 0%, #1976D2 100%)',
                color: 'white',
                padding: '32px',
                borderRadius: '12px',
                marginBottom: '32px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    background: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '24px'
                  }}>
                    <span style={{ fontSize: '24px' }}>👤</span>
                  </div>
                  <div>
                    <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>
                      Welcome back, {user?.name}!
                    </h2>
                    <p style={{ fontSize: '16px', opacity: '0.9' }}>
                      {user?.position} • {user?.department}
                    </p>
                    <p style={{ fontSize: '14px', opacity: '0.8', marginTop: '4px' }}>
                      Have a productive day at work!
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '24px',
                marginBottom: '32px'
              }}>
                {quickStats.map((stat) => (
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
                        <span style={{ fontSize: '20px' }}>{stat.icon}</span>
                      </div>
                      <div>
                        <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>{stat.value}</p>
                        <p style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>{stat.name}</p>
                        <p style={{ fontSize: '12px', color: '#6b7280' }}>{stat.subtitle}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                {/* Quick Actions */}
                <div style={{
                  background: 'white',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
                }}>
                  <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>Quick Actions</h3>
                  </div>
                  <div style={{ padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {quickActions.map((action) => (
                      <button
                        key={action.name}
                        onClick={() => handleQuickAction(action.name)}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          padding: '16px',
                          background: '#f9fafb',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = '#f3f4f6'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = '#f9fafb'
                        }}
                      >
                        <span style={{ fontSize: '24px', marginBottom: '8px' }}>{action.icon}</span>
                        <span style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>{action.name}</span>
                      </button>
                    ))}
                  </div>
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
                  </div>
                  <div style={{ padding: '16px' }}>
                    {recentActivities.map((activity) => (
                      <div
                        key={activity.id}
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
                          background: activity.type === 'success' ? '#059669' : 
                                     activity.type === 'document' ? '#0D47A1' : '#6b7280',
                          marginRight: '12px'
                        }} />
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: '14px', color: '#1f2937' }}>{activity.message}</p>
                          <p style={{ fontSize: '12px', color: '#6b7280' }}>{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>My Profile</h3>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  Loading profile...
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{
                      width: '120px',
                      height: '120px',
                      background: '#0D47A1',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px',
                      fontSize: '48px',
                      color: 'white'
                    }}>
                      👤
                    </div>
                    <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>{employeeData?.name || user?.name}</h4>
                    <p style={{ color: '#6b7280', marginBottom: '8px' }}>{employeeData?.position || user?.position}</p>
                    <p style={{ fontSize: '14px', color: '#6b7280' }}>{employeeData?.department || user?.department}</p>
                    <div style={{ 
                      marginTop: '16px',
                      padding: '8px 12px',
                      background: employeeData?.status === 'active' ? '#dcfce7' : '#fef3c7',
                      color: employeeData?.status === 'active' ? '#166534' : '#92400e',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      {employeeData?.status || 'Active'}
                    </div>
                  </div>
                  <div>
                    <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Personal Information</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Full Name</label>
                        <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }} 
                               value={employeeData?.name || user?.name || ''} readOnly />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Email</label>
                        <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }} 
                               value={employeeData?.email || user?.email || ''} readOnly />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Phone</label>
                        <input 
                          style={{ 
                            width: '100%', 
                            padding: '8px', 
                            border: '1px solid #d1d5db', 
                            borderRadius: '4px',
                            background: isEditingProfile ? 'white' : '#f9fafb'
                          }} 
                          value={isEditingProfile ? profileForm.phone : (employeeData?.phone || '+63 912 345 6793')}
                          onChange={(e) => isEditingProfile && setProfileForm({...profileForm, phone: e.target.value})}
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Employee ID</label>
                        <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }} 
                               value={employeeData?.employee_id || user?.employee_id || 'EMP003'} readOnly />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Hire Date</label>
                        <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }} 
                               value={employeeData?.hire_date ? new Date(employeeData.hire_date).toLocaleDateString() : 'N/A'} readOnly />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Salary</label>
                        <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }} 
                               value={employeeData?.salary ? `₱${employeeData.salary.toLocaleString()}` : 'N/A'} readOnly />
                      </div>
                    </div>
                    <div style={{ marginTop: '16px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Address</label>
                      <textarea 
                        style={{ 
                          width: '100%', 
                          padding: '8px', 
                          border: '1px solid #d1d5db', 
                          borderRadius: '4px',
                          background: isEditingProfile ? 'white' : '#f9fafb'
                        }} 
                        rows="3" 
                        value={isEditingProfile ? profileForm.address : (employeeData?.address || '789 Finance Rd, Manila')}
                        onChange={(e) => isEditingProfile && setProfileForm({...profileForm, address: e.target.value})}
                        readOnly={!isEditingProfile}
                      />
                    </div>
                    <div style={{ marginTop: '16px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Emergency Contact</label>
                      <input 
                        style={{ 
                          width: '100%', 
                          padding: '8px', 
                          border: '1px solid #d1d5db', 
                          borderRadius: '4px',
                          background: isEditingProfile ? 'white' : '#f9fafb'
                        }} 
                        value={isEditingProfile ? profileForm.emergency_contact : (employeeData?.emergency_contact || 'Jane Doe - +63 912 345 6794')}
                        onChange={(e) => isEditingProfile && setProfileForm({...profileForm, emergency_contact: e.target.value})}
                        readOnly={!isEditingProfile}
                      />
                    </div>
                    <div style={{ marginTop: '24px' }}>
                      {!isEditingProfile ? (
                        <button 
                          onClick={() => setIsEditingProfile(true)}
                          style={{ 
                            padding: '12px 24px', 
                            background: '#0D47A1', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '6px', 
                            fontSize: '14px', 
                            cursor: 'pointer',
                            marginRight: '8px'
                          }}
                        >
                          Edit Profile
                        </button>
                      ) : (
                        <>
                          <button 
                            onClick={handleUpdateProfile}
                            style={{ 
                              padding: '12px 24px', 
                              background: '#059669', 
                              color: 'white', 
                              border: 'none', 
                              borderRadius: '6px', 
                              fontSize: '14px', 
                              cursor: 'pointer',
                              marginRight: '8px'
                            }}
                          >
                            Save Changes
                          </button>
                          <button 
                            onClick={handleCancelEdit}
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
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>My Documents</h3>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  Loading documents...
                </div>
              ) : documents.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                  {documents.map((doc) => (
                    <div key={doc.id} style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '24px', marginRight: '12px' }}>📄</span>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>{doc.title}</h4>
                          <p style={{ fontSize: '12px', color: '#6b7280' }}>{doc.category}</p>
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '12px' }}>
                        <span>{doc.file_size} • {new Date(doc.uploaded_at).toLocaleDateString()}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          onClick={() => handleDownloadDocument(doc)}
                          style={{ 
                            flex: 1,
                            padding: '8px 12px', 
                            background: '#0D47A1', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '4px', 
                            fontSize: '12px', 
                            cursor: 'pointer'
                          }}
                        >
                          📥 Download
                        </button>
                        <button 
                          onClick={() => handleViewDocument(doc)}
                          style={{ 
                            flex: 1,
                            padding: '8px 12px', 
                            background: '#059669', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '4px', 
                            fontSize: '12px', 
                            cursor: 'pointer'
                          }}
                        >
                          👁️ View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📄</div>
                  <p>No documents available</p>
                  <p style={{ fontSize: '14px', marginTop: '8px' }}>Your documents will appear here when they are uploaded by HR</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>My Requests</h3>
                <button 
                  onClick={() => setShowRequestModal(true)}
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
                  ➕ New Request
                </button>
              </div>
              
              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  Loading requests...
                </div>
              ) : requests.length > 0 ? (
                <div style={{ space: '16px 0' }}>
                  {requests.map((request) => (
                    <div key={request.id} style={{ 
                      padding: '16px', 
                      marginBottom: '12px', 
                      border: '1px solid #e5e7eb', 
                      borderRadius: '8px' 
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span style={{ fontSize: '20px', marginRight: '12px' }}>
                            {getRequestTypeIcon(request.type)}
                          </span>
                          <div>
                            <h4 style={{ fontWeight: '500', marginBottom: '4px' }}>
                              {request.type === 'leave' ? request.reason?.replace('_', ' ') || 'Leave Request' :
                               request.type === 'overtime' ? request.purpose?.replace('_', ' ') || 'Overtime Request' :
                               request.equipment_type?.replace('_', ' ') || 'Equipment Request'}
                            </h4>
                            <p style={{ fontSize: '14px', color: '#6b7280' }}>{request.type.replace('_', ' ')}</p>
                          </div>
                        </div>
                        <span style={{ 
                          padding: '4px 8px', 
                          borderRadius: '12px', 
                          fontSize: '12px', 
                          background: request.status === 'approved' ? '#dcfce7' : 
                                     request.status === 'pending' ? '#fef3c7' : '#fee2e2',
                          color: request.status === 'approved' ? '#166534' : 
                                 request.status === 'pending' ? '#92400e' : '#dc2626'
                        }}>
                          {request.status}
                        </span>
                      </div>
                      <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
                        {request.description}
                      </p>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        Submitted: {new Date(request.created_at).toLocaleDateString()} • Priority: {request.priority}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
                  <p>No requests submitted yet</p>
                  <p style={{ fontSize: '14px', marginTop: '8px' }}>Click "New Request" to submit your first request</p>
                </div>
              )}

              {/* Request Modal */}
              {showRequestModal && (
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
                    maxWidth: '500px',
                    width: '90%',
                    maxHeight: '90vh',
                    overflow: 'auto'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>Submit New Request</h3>
                      <button 
                        onClick={() => setShowRequestModal(false)}
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          fontSize: '20px', 
                          cursor: 'pointer',
                          color: '#6b7280'
                        }}
                      >
                        ✕
                      </button>
                    </div>

                    <form onSubmit={handleSubmitRequest}>
                      <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                          Request Type *
                        </label>
                        <select 
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                          value={requestForm.type}
                          onChange={(e) => {
                            // Reset form when type changes
                            setRequestForm({
                              ...requestForm, 
                              type: e.target.value,
                              description: '',
                              reason: '',
                              purpose: '',
                              equipment_type: '',
                              justification: ''
                            })
                          }}
                          required
                        >
                          <option value="leave">🏖️ Leave Request</option>
                          <option value="overtime">⏰ Overtime Request</option>
                          <option value="equipment">💻 Equipment Request</option>
                        </select>
                      </div>

                      {/* Dynamic Fields Based on Request Type */}
                      {requestForm.type === 'leave' && (
                        <div style={{ marginBottom: '16px' }}>
                          <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                            Reason for Leave *
                          </label>
                          <select
                            style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                            value={requestForm.reason}
                            onChange={(e) => setRequestForm({...requestForm, reason: e.target.value})}
                            required
                          >
                            <option value="">Select reason for leave</option>
                            <option value="vacation">Vacation Leave</option>
                            <option value="sick">Sick Leave</option>
                            <option value="emergency">Emergency Leave</option>
                            <option value="personal">Personal Leave</option>
                            <option value="maternity">Maternity Leave</option>
                            <option value="paternity">Paternity Leave</option>
                            <option value="bereavement">Bereavement Leave</option>
                            <option value="medical">Medical Leave</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      )}

                      {requestForm.type === 'overtime' && (
                        <div style={{ marginBottom: '16px' }}>
                          <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                            Purpose of Overtime *
                          </label>
                          <select
                            style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                            value={requestForm.purpose}
                            onChange={(e) => setRequestForm({...requestForm, purpose: e.target.value})}
                            required
                          >
                            <option value="">Select purpose of overtime</option>
                            <option value="project_deadline">Project Deadline</option>
                            <option value="urgent_task">Urgent Task Completion</option>
                            <option value="system_maintenance">System Maintenance</option>
                            <option value="report_preparation">Report Preparation</option>
                            <option value="client_meeting">Client Meeting Preparation</option>
                            <option value="training">Training/Workshop</option>
                            <option value="audit_support">Audit Support</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      )}

                      {requestForm.type === 'equipment' && (
                        <>
                          <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                              Type of Equipment *
                            </label>
                            <select
                              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                              value={requestForm.equipment_type}
                              onChange={(e) => setRequestForm({...requestForm, equipment_type: e.target.value})}
                              required
                            >
                              <option value="">Select type of equipment</option>
                              <option value="laptop">💻 Laptop/Computer</option>
                              <option value="monitor">🖥️ Monitor/Display</option>
                              <option value="printer">🖨️ Printer</option>
                              <option value="phone">📱 Mobile Phone</option>
                              <option value="tablet">📱 Tablet</option>
                              <option value="keyboard">⌨️ Keyboard</option>
                              <option value="mouse">🖱️ Mouse</option>
                              <option value="headset">🎧 Headset</option>
                              <option value="software">💿 Software License</option>
                              <option value="furniture">🪑 Office Furniture</option>
                              <option value="other">Other Equipment</option>
                            </select>
                          </div>
                          <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                              Justification *
                            </label>
                            <textarea
                              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                              rows="3"
                              placeholder="Explain why this equipment is needed for your work"
                              value={requestForm.justification}
                              onChange={(e) => setRequestForm({...requestForm, justification: e.target.value})}
                              required
                            />
                          </div>
                        </>
                      )}

                      <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                          Additional Details
                        </label>
                        <textarea 
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                          rows="3"
                          placeholder={
                            requestForm.type === 'leave' ? 'Any additional information about your leave request' :
                            requestForm.type === 'overtime' ? 'Detailed description of overtime work to be performed' :
                            'Any additional specifications or requirements'
                          }
                          value={requestForm.description}
                          onChange={(e) => setRequestForm({...requestForm, description: e.target.value})}
                        />
                      </div>

                      {/* Date Fields - Show based on request type */}
                      {(requestForm.type === 'leave' || requestForm.type === 'overtime') && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                              {requestForm.type === 'leave' ? 'Leave Start Date *' : 'Overtime Date *'}
                            </label>
                            <input 
                              type="date"
                              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                              value={requestForm.start_date}
                              onChange={(e) => setRequestForm({...requestForm, start_date: e.target.value})}
                              required
                            />
                          </div>
                          {requestForm.type === 'leave' && (
                            <div>
                              <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                                Leave End Date *
                              </label>
                              <input 
                                type="date"
                                style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                                value={requestForm.end_date}
                                onChange={(e) => setRequestForm({...requestForm, end_date: e.target.value})}
                                required
                              />
                            </div>
                          )}
                          {requestForm.type === 'overtime' && (
                            <div>
                              <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                                Estimated Hours *
                              </label>
                              <select
                                style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                                value={requestForm.end_date}
                                onChange={(e) => setRequestForm({...requestForm, end_date: e.target.value})}
                                required
                              >
                                <option value="">Select hours</option>
                                <option value="1">1 hour</option>
                                <option value="2">2 hours</option>
                                <option value="3">3 hours</option>
                                <option value="4">4 hours</option>
                                <option value="5">5 hours</option>
                                <option value="6">6 hours</option>
                                <option value="8">8 hours</option>
                                <option value="more">More than 8 hours</option>
                              </select>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Equipment Request - Show expected delivery date */}
                      {requestForm.type === 'equipment' && (
                        <div style={{ marginBottom: '16px' }}>
                          <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                            Required By Date
                          </label>
                          <input 
                            type="date"
                            style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                            value={requestForm.start_date}
                            onChange={(e) => setRequestForm({...requestForm, start_date: e.target.value})}
                          />
                        </div>
                      )}

                      <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                          Priority
                        </label>
                        <select 
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                          value={requestForm.priority}
                          onChange={(e) => setRequestForm({...requestForm, priority: e.target.value})}
                        >
                          <option value="normal">Normal</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>

                      <div style={{ display: 'flex', gap: '12px' }}>
                        <button 
                          type="submit"
                          style={{ 
                            flex: 1,
                            padding: '10px', 
                            background: '#0D47A1', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '6px', 
                            fontSize: '14px', 
                            cursor: 'pointer'
                          }}
                        >
                          Submit Request
                        </button>
                        <button 
                          type="button"
                          onClick={() => setShowRequestModal(false)}
                          style={{ 
                            flex: 1,
                            padding: '10px', 
                            background: '#6b7280', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '6px', 
                            fontSize: '14px', 
                            cursor: 'pointer'
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Account Settings</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>Change Password</h4>
                  <div style={{ space: '12px 0' }}>
                  <form onSubmit={handlePasswordChange}>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Current Password *</label>
                      <input 
                        style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                        type="password" 
                        placeholder="Enter current password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                        required
                      />
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>New Password *</label>
                      <input 
                        style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                        type="password" 
                        placeholder="Enter new password (min 6 characters)"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                        minLength="6"
                        required
                      />
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Confirm New Password *</label>
                      <input 
                        style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                        type="password" 
                        placeholder="Confirm new password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                        required
                      />
                    </div>
                    
                    {/* Password Requirements */}
                    <div style={{
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: '6px',
                      padding: '12px',
                      marginBottom: '16px'
                    }}>
                      <h5 style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af', marginBottom: '8px' }}>
                        Password Requirements:
                      </h5>
                      <ul style={{ fontSize: '12px', color: '#1e40af', margin: 0, paddingLeft: '16px' }}>
                        <li>At least 6 characters long</li>
                        <li>Different from current password</li>
                        <li>Confirm password must match</li>
                      </ul>
                    </div>

                    <button 
                      type="submit"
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
                      Update Password
                    </button>
                  </form>
                  </div>
                </div>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>Notification Preferences</h4>
                  <div style={{ space: '12px 0' }}>
                    {[
                      { label: 'Email Notifications', checked: true },
                      { label: 'Document Updates', checked: true },
                      { label: 'Request Updates', checked: true },
                      { label: 'System Announcements', checked: false }
                    ].map((pref, index) => (
                      <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                        <input type="checkbox" defaultChecked={pref.checked} style={{ marginRight: '8px' }} />
                        <label style={{ fontSize: '14px' }}>{pref.label}</label>
                      </div>
                    ))}
                    <button style={{ 
                      padding: '8px 16px', 
                      background: '#0D47A1', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '6px', 
                      fontSize: '14px', 
                      cursor: 'pointer',
                      marginTop: '12px'
                    }}>
                      Save Preferences
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Document Viewer Modal */}
      {showDocumentModal && selectedDocument && (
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
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Document Viewer</h3>
              <button 
                onClick={() => setShowDocumentModal(false)}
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

            {/* Document Header */}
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
                  background: '#0D47A1',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '16px'
                }}>
                  <span style={{ fontSize: '24px', color: 'white' }}>📄</span>
                </div>
                <div>
                  <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px', color: '#1f2937' }}>
                    {selectedDocument.title}
                  </h4>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>
                    {selectedDocument.category} • {selectedDocument.file_size}
                  </p>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
                <div>
                  <span style={{ fontWeight: '500', color: '#374151' }}>Employee: </span>
                  <span style={{ color: '#6b7280' }}>{selectedDocument.employee_name}</span>
                </div>
                <div>
                  <span style={{ fontWeight: '500', color: '#374151' }}>Upload Date: </span>
                  <span style={{ color: '#6b7280' }}>{new Date(selectedDocument.uploaded_at).toLocaleDateString()}</span>
                </div>
                <div>
                  <span style={{ fontWeight: '500', color: '#374151' }}>Category: </span>
                  <span style={{ color: '#6b7280' }}>{selectedDocument.category}</span>
                </div>
                <div>
                  <span style={{ fontWeight: '500', color: '#374151' }}>File Size: </span>
                  <span style={{ color: '#6b7280' }}>{selectedDocument.file_size}</span>
                </div>
              </div>
            </div>

            {/* Document Content Preview */}
            <div style={{ 
              padding: '20px', 
              background: '#ffffff', 
              border: '2px solid #e5e7eb', 
              borderRadius: '8px',
              marginBottom: '20px',
              minHeight: '300px'
            }}>
              <h5 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>
                Document Preview
              </h5>
              <div style={{ 
                fontSize: '14px', 
                lineHeight: '1.6', 
                color: '#374151',
                whiteSpace: 'pre-line'
              }}>
                {`Document: ${selectedDocument.title}
Category: ${selectedDocument.category}
Employee: ${selectedDocument.employee_name}
Upload Date: ${new Date(selectedDocument.uploaded_at).toLocaleDateString()}

--- DOCUMENT CONTENT ---

This is a preview of your ${selectedDocument.category} document.

Document Details:
• Title: ${selectedDocument.title}
• Type: ${selectedDocument.category}
• Created for: ${selectedDocument.employee_name}
• Upload Date: ${new Date(selectedDocument.uploaded_at).toLocaleDateString()}
• File Size: ${selectedDocument.file_size}

This document contains important information related to your employment.
For any questions about this document, please contact the HR department.

Note: This is a mock document preview for demonstration purposes.
In a real system, this would show the actual document content or a PDF viewer.

--- END OF PREVIEW ---`}
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => handleDownloadDocument(selectedDocument)}
                style={{ 
                  flex: 1,
                  padding: '12px 16px', 
                  background: '#0D47A1', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '6px', 
                  fontSize: '14px', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                📥 Download Document
              </button>
              <button 
                onClick={() => setShowDocumentModal(false)}
                style={{ 
                  flex: 1,
                  padding: '12px 16px', 
                  background: '#6b7280', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '6px', 
                  fontSize: '14px', 
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WorkingEmployeeDashboard