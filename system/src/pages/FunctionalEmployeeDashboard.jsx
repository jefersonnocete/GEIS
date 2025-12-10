import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import apiService from '../services/api'
import toast from 'react-hot-toast'

const FunctionalEmployeeDashboard = () => {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [data, setData] = useState({
    profile: {},
    documents: [],
    requests: []
  })

  // Form states
  const [requestForm, setRequestForm] = useState({
    type: 'leave',
    subject: '',
    description: '',
    start_date: '',
    end_date: '',
    // Dynamic fields based on request type
    reason: '', // For leave requests
    purpose: '', // For overtime requests
    equipment_type: '', // For equipment requests
    justification: '' // Additional field for equipment requests
  })

  const [profileForm, setProfileForm] = useState({
    phone: '',
    address: '',
    emergency_contact: ''
  })

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'profile', name: 'My Profile', icon: '👤' },
    { id: 'documents', name: 'My Documents', icon: '📄' },
    { id: 'requests', name: 'Requests', icon: '📝' },
    { id: 'settings', name: 'Settings', icon: '⚙️' }
  ]

  // Load data based on active tab
  useEffect(() => {
    loadData()
  }, [activeTab])

  const loadData = async () => {
    setLoading(true)
    try {
      switch (activeTab) {
        case 'documents':
          const docsData = await apiService.getDocumentsByEmployee(user?.id)
          setData(prev => ({ ...prev, documents: docsData.data || [] }))
          break
        case 'requests':
          const reqData = await apiService.getRequestsByEmployee(user?.id)
          setData(prev => ({ ...prev, requests: reqData.data || [] }))
          break
      }
    } catch (error) {
      toast.error('Failed to load data: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Request management functions
  const handleCreateRequest = async (e) => {
    e.preventDefault()
    if (!requestForm.type || !requestForm.subject) {
      toast.error('Request type and subject are required')
      return
    }

    try {
      await apiService.createRequest(requestForm)
      toast.success('Request submitted successfully')
      setRequestForm({
        type: '',
        subject: '',
        description: '',
        start_date: '',
        end_date: ''
      })
      loadData()
    } catch (error) {
      toast.error('Failed to submit request: ' + error.message)
    }
  }

  const handleUpdateProfile = async () => {
    try {
      const updatedData = {
        id: user?.id,
        ...profileForm
      }

      const result = await apiService.updateEmployee(updatedData)
      if (result.success) {
        toast.success('Profile updated successfully!')
        setIsEditingProfile(false)
        // Update local data
        setData(prev => ({
          ...prev,
          profile: { ...prev.profile, ...profileForm }
        }))
      } else {
        toast.error(result.message || 'Failed to update profile')
      }
    } catch (error) {
      toast.error('Failed to update profile: ' + error.message)
    }
  }

  const handleCancelEdit = () => {
    // Reset form to original data
    setProfileForm({
      phone: data.profile?.phone || '',
      address: data.profile?.address || '',
      emergency_contact: data.profile?.emergency_contact || ''
    })
    setIsEditingProfile(false)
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
            Employee Portal {loading && '(Loading...)'}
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
                {[
                  { name: 'Days Worked', value: '22', subtitle: 'This month', icon: '📅', color: '#0D47A1' },
                  { name: 'Leave Balance', value: '15', subtitle: 'Days remaining', icon: '🏖️', color: '#059669' },
                  { name: 'Documents', value: data.documents?.length || '8', subtitle: 'Available', icon: '📄', color: '#7c3aed' },
                  { name: 'Requests', value: data.requests?.length || '2', subtitle: 'Pending', icon: '📝', color: '#ea580c' }
                ].map((stat) => (
                  <div
                    key={stat.name}
                    style={{
                      background: 'white',
                      padding: '24px',
                      borderRadius: '12px',
                      border: '1px solid #e5e7eb'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: stat.color,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '16px'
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
            </div>
          )}

          {activeTab === 'profile' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>My Profile</h3>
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
                  <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>{user?.name}</h4>
                  <p style={{ color: '#6b7280', marginBottom: '8px' }}>{user?.position}</p>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>{user?.department}</p>
                  <div style={{
                    marginTop: '16px',
                    padding: '8px 12px',
                    background: '#dcfce7',
                    color: '#166534',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    Active
                  </div>
                </div>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Personal Information</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Full Name</label>
                      <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }}
                        value={user?.name} readOnly />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Email</label>
                      <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }}
                        value={user?.email} readOnly />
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
                        value={isEditingProfile ? profileForm.phone : (data.profile?.phone || '+63 912 345 6793')}
                        onChange={(e) => isEditingProfile && setProfileForm({ ...profileForm, phone: e.target.value })}
                        readOnly={!isEditingProfile}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Employee ID</label>
                      <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }}
                        value={user?.employee_id || 'EMP003'} readOnly />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Department</label>
                      <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }}
                        value={user?.department} readOnly />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Position</label>
                      <input style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f9fafb' }}
                        value={user?.position} readOnly />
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
                      value={isEditingProfile ? profileForm.address : (data.profile?.address || '789 Finance Rd, Manila')}
                      onChange={(e) => isEditingProfile && setProfileForm({ ...profileForm, address: e.target.value })}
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
                      value={isEditingProfile ? profileForm.emergency_contact : (data.profile?.emergency_contact || 'Jane Doe - +63 912 345 6794')}
                      onChange={(e) => isEditingProfile && setProfileForm({ ...profileForm, emergency_contact: e.target.value })}
                      readOnly={!isEditingProfile}
                    />
                  </div>
                  <div style={{ marginTop: '24px' }}>
                    {!isEditingProfile ? (
                      <button
                        onClick={() => {
                          setProfileForm({
                            phone: data.profile?.phone || '+63 912 345 6793',
                            address: data.profile?.address || '789 Finance Rd, Manila',
                            emergency_contact: data.profile?.emergency_contact || 'Jane Doe - +63 912 345 6794'
                          })
                          setIsEditingProfile(true)
                        }}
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
            </div>
          )}

          {activeTab === 'documents' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>My Documents</h3>
              {data.documents.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                  {data.documents.map((doc, index) => (
                    <div key={doc.id || index} style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '24px', marginRight: '12px' }}>📄</span>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>{doc.name}</h4>
                          <p style={{ fontSize: '12px', color: '#6b7280' }}>{doc.category}</p>
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '12px' }}>
                        <span>{doc.file_size} bytes • {doc.uploaded_at}</span>
                      </div>
                      <button style={{
                        width: '100%',
                        padding: '8px 12px',
                        background: '#0D47A1',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}>
                        📥 Download
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📄</div>
                  <p>No documents available</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>My Requests</h3>
              </div>

              {/* New Request Form */}
              <form onSubmit={handleCreateRequest} style={{ marginBottom: '32px', padding: '20px', background: '#f9fafb', borderRadius: '8px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Submit New Request</h4>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Request Type</label>
                  <select
                    value={requestForm.type}
                    onChange={(e) => {
                      // Reset form when type changes
                      setRequestForm({
                        ...requestForm,
                        type: e.target.value,
                        subject: '',
                        description: '',
                        reason: '',
                        purpose: '',
                        equipment_type: '',
                        justification: ''
                      })
                    }}
                    style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                    required
                  >
                    <option value="leave">🏖️ Leave Request</option>
                    <option value="overtime">⏰ Overtime Request</option>
                    <option value="equipment">💻 Equipment Request</option>
                  </select>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Subject</label>
                  <input
                    type="text"
                    value={requestForm.subject}
                    onChange={(e) => setRequestForm({ ...requestForm, subject: e.target.value })}
                    style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                    placeholder={
                      requestForm.type === 'leave' ? 'e.g., Annual Leave - Family Vacation' :
                      requestForm.type === 'overtime' ? 'e.g., Overtime for Project Deadline' :
                      'e.g., Request for New Laptop'
                    }
                    required
                  />
                </div>

                {/* Dynamic Fields Based on Request Type */}
                {requestForm.type === 'leave' && (
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                      Reason for Leave *
                    </label>
                    <select
                      value={requestForm.reason}
                      onChange={(e) => setRequestForm({ ...requestForm, reason: e.target.value })}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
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
                      value={requestForm.purpose}
                      onChange={(e) => setRequestForm({ ...requestForm, purpose: e.target.value })}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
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
                        value={requestForm.equipment_type}
                        onChange={(e) => setRequestForm({ ...requestForm, equipment_type: e.target.value })}
                        style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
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
                        value={requestForm.justification}
                        onChange={(e) => setRequestForm({ ...requestForm, justification: e.target.value })}
                        style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                        rows="3"
                        placeholder="Explain why this equipment is needed for your work"
                        required
                      />
                    </div>
                  </>
                )}

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Additional Details</label>
                  <textarea
                    value={requestForm.description}
                    onChange={(e) => setRequestForm({ ...requestForm, description: e.target.value })}
                    style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                    rows="3"
                    placeholder={
                      requestForm.type === 'leave' ? 'Any additional information about your leave request' :
                      requestForm.type === 'overtime' ? 'Detailed description of overtime work to be performed' :
                      'Any additional specifications or requirements'
                    }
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
                        value={requestForm.start_date}
                        onChange={(e) => setRequestForm({ ...requestForm, start_date: e.target.value })}
                        style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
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
                          value={requestForm.end_date}
                          onChange={(e) => setRequestForm({ ...requestForm, end_date: e.target.value })}
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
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
                          value={requestForm.end_date}
                          onChange={(e) => setRequestForm({ ...requestForm, end_date: e.target.value })}
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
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
                      value={requestForm.start_date}
                      onChange={(e) => setRequestForm({ ...requestForm, start_date: e.target.value })}
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                    />
                  </div>
                )}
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
                  Submit Request
                </button>
              </form>

              {/* Request History */}
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Request History</h4>
                {data.requests.length > 0 ? (
                  <div style={{ space: '16px 0' }}>
                    {data.requests.map((request, index) => (
                      <div key={request.id || index} style={{
                        padding: '16px',
                        marginBottom: '12px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                          <div>
                            <h4 style={{ fontWeight: '500', marginBottom: '4px' }}>{request.subject}</h4>
                            <p style={{ fontSize: '14px', color: '#6b7280' }}>{request.type}</p>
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
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          Submitted: {request.submitted_at}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
                    <p>No requests submitted yet</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div style={{
              background: 'white',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '48px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚙️</div>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '8px' }}>
                Account Settings
              </h3>
              <p style={{ color: '#6b7280' }}>
                Settings functionality connects to the backend API.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default FunctionalEmployeeDashboard