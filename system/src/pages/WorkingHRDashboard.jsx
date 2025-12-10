import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import apiService from '../services/api'
import toast from 'react-hot-toast'

const WorkingHRDashboard = () => {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredEmployees, setFilteredEmployees] = useState([])
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [documents, setDocuments] = useState([])
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadForm, setUploadForm] = useState({
    title: '',
    category: 'policy',
    employee_id: '',
    employee_name: '',
    file: null
  })

  // Request management state
  const [requests, setRequests] = useState([])
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [requestFilter, setRequestFilter] = useState('all')
  const [requestSearchTerm, setRequestSearchTerm] = useState('')
  const [filteredRequests, setFilteredRequests] = useState([])
  const [rejectionReason, setRejectionReason] = useState('')

  // Form state for adding/editing employees
  const [employeeForm, setEmployeeForm] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    position: '',
    department_id: '',
    salary: '',
    hire_date: new Date().toISOString().split('T')[0],
    address: '',
    emergency_contact: '',
    generated_password: ''
  })

  // Position options based on department
  const getPositionsByDepartment = (departmentId) => {
    const positionMap = {
      '1': [ // IT Department
        'System Administrator',
        'IT Support Specialist',
        'Network Administrator',
        'Database Administrator',
        'Software Developer',
        'IT Manager',
        'Cybersecurity Analyst'
      ],
      '2': [ // Human Resources
        'HR Manager',
        'HR Specialist',
        'HR Assistant',
        'HR Coordinator',
        'Recruitment Specialist',
        'Training Coordinator'
      ],
      '3': [ // Finance Department
        'Finance Manager',
        'Accountant',
        'Budget Analyst',
        'Financial Analyst',
        'Bookkeeper',
        'Payroll Specialist',
        'Auditor'
      ],
      '4': [ // Operations
        'Operations Manager',
        'Operations Coordinator',
        'Administrative Assistant',
        'Office Manager',
        'Project Coordinator'
      ]
    }
    return positionMap[departmentId] || []
  }

  // Generate random password
  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let password = ''
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return password
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    // Filter employees based on search term
    if (searchTerm) {
      const filtered = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredEmployees(filtered)
    } else {
      setFilteredEmployees(employees)
    }
  }, [searchTerm, employees])

  useEffect(() => {
    // Filter requests based on search term and status filter
    let filtered = requests

    if (requestFilter !== 'all') {
      filtered = filtered.filter(req => req.status === requestFilter)
    }

    if (requestSearchTerm) {
      filtered = filtered.filter(req => 
        req.subject.toLowerCase().includes(requestSearchTerm.toLowerCase()) ||
        req.employee_name.toLowerCase().includes(requestSearchTerm.toLowerCase()) ||
        req.type.toLowerCase().includes(requestSearchTerm.toLowerCase())
      )
    }

    setFilteredRequests(filtered)
  }, [requestSearchTerm, requestFilter, requests])

  const loadData = async () => {
    try {
      setLoading(true)
      const [empResult, deptResult, statsResult, docsResult, reqResult] = await Promise.all([
        apiService.getEmployees(),
        apiService.getDepartments(),
        apiService.getDashboardStats(),
        apiService.getDocuments(),
        apiService.getRequests()
      ])

      if (empResult.success) setEmployees(empResult.data)
      if (deptResult.success) setDepartments(deptResult.data)
      if (statsResult.success) setStats(statsResult.data)
      if (docsResult.success) setDocuments(docsResult.data)
      if (reqResult.success) setRequests(reqResult.data)
    } catch (error) {
      toast.error('Failed to load data')
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddEmployee = async (e) => {
    e.preventDefault()
    
    // Basic validation
    if (!employeeForm.name || !employeeForm.email || !employeeForm.department_id || !employeeForm.position) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      // Generate password for new employee
      const generatedPassword = generatePassword()
      
      const employeeData = {
        ...employeeForm,
        generated_password: generatedPassword
      }

      const result = await apiService.createEmployee(employeeData)
      if (result.success) {
        // Show success message with password
        toast.success('Employee added successfully!')
        
        // Show password to HR staff
        alert(`Employee Created Successfully!\n\nEmployee: ${employeeForm.name}\nEmail: ${employeeForm.email}\nTemporary Password: ${generatedPassword}\n\nPlease provide this password to the employee securely. They should change it on first login.`)
        
        resetForm()
        loadData() // Reload data
        setActiveTab('employees') // Switch to employee list
      } else {
        toast.error(result.message || 'Failed to add employee')
      }
    } catch (error) {
      toast.error('Failed to add employee')
      console.error('Error adding employee:', error)
    }
  }

  const handleDeleteEmployee = async (id) => {
    console.log('Attempting to delete employee with ID:', id, typeof id)
    
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        const result = await apiService.deleteEmployee(id)
        console.log('Delete result:', result)
        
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

  const handleViewEmployee = (employee) => {
    setSelectedEmployee(employee)
    setActiveTab('view-employee')
  }

  const handleEditEmployee = (employee) => {
    console.log('Editing employee:', employee)
    
    setSelectedEmployee(employee)
    setEmployeeForm({
      id: employee.id,
      name: employee.name,
      email: employee.email,
      phone: employee.phone || '',
      position: employee.position || '',
      department_id: employee.department_id || '',
      salary: employee.salary || '',
      hire_date: employee.hire_date || new Date().toISOString().split('T')[0],
      address: employee.address || '',
      emergency_contact: employee.emergency_contact || ''
    })
    setActiveTab('edit-employee')
  }

  const handleUpdateEmployee = async (e) => {
    e.preventDefault()
    
    console.log('Updating employee with form data:', employeeForm)
    
    try {
      const result = await apiService.updateEmployee(employeeForm)
      console.log('Update result:', result)
      
      if (result.success) {
        toast.success('Employee updated successfully!')
        setSelectedEmployee(null)
        loadData()
        setActiveTab('employees')
      } else {
        toast.error(result.message || 'Failed to update employee')
      }
    } catch (error) {
      toast.error('Failed to update employee')
      console.error('Error updating employee:', error)
    }
  }

  const resetForm = () => {
    setEmployeeForm({
      id: '',
      name: '',
      email: '',
      phone: '',
      position: '',
      department_id: '',
      salary: '',
      hire_date: new Date().toISOString().split('T')[0],
      address: '',
      emergency_contact: '',
      generated_password: ''
    })
    setSelectedEmployee(null)
  }

  const handleFileUpload = async (e) => {
    e.preventDefault()
    
    if (!uploadForm.file || !uploadForm.title) {
      toast.error('Please select a file and enter a title')
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', uploadForm.file)
      formData.append('title', uploadForm.title)
      formData.append('category', uploadForm.category)
      formData.append('employee_id', uploadForm.employee_id || '1')
      formData.append('employee_name', uploadForm.employee_name || 'HR Department')

      const result = await apiService.uploadDocument(formData)
      if (result.success) {
        toast.success('Document uploaded successfully!')
        setShowUploadModal(false)
        setUploadForm({
          title: '',
          category: 'policy',
          employee_id: '',
          employee_name: '',
          file: null
        })
        loadData() // Reload documents
      } else {
        toast.error(result.message || 'Failed to upload document')
      }
    } catch (error) {
      toast.error('Failed to upload document')
      console.error('Error uploading document:', error)
    }
  }

  const handleDeleteDocument = async (id) => {
    if (window.confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
      try {
        const result = await apiService.deleteDocument(id)
        if (result.success) {
          toast.success('Document deleted successfully!')
          // Reload documents to update the UI
          const docsResult = await apiService.getDocuments()
          if (docsResult.success) {
            setDocuments(docsResult.data)
          }
        } else {
          toast.error(result.message || 'Failed to delete document')
        }
      } catch (error) {
        toast.error('Failed to delete document')
        console.error('Error deleting document:', error)
      }
    }
  }

  const handleDownloadDocument = (doc) => {
    try {
      // Create a mock file content for demonstration
      const fileContent = `Document: ${doc.title}\nCategory: ${doc.category}\nEmployee: ${doc.employee_name}\nUploaded: ${new Date(doc.uploaded_at).toLocaleDateString()}\n\nThis is a mock document file for demonstration purposes.`
      
      // Create a blob with the content
      const blob = new Blob([fileContent], { type: 'text/plain' })
      
      // Create a download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = doc.file_name || `${doc.title}.txt`
      
      // Trigger the download
      document.body.appendChild(link)
      link.click()
      
      // Clean up
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      toast.success(`Downloaded ${doc.title}`)
    } catch (error) {
      toast.error('Failed to download document')
      console.error('Download error:', error)
    }
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'contract': return '📄'
      case 'evaluation': return '📊'
      case 'training': return '🎓'
      case 'policy': return '📋'
      default: return '📁'
    }
  }

  const getCategoryColor = (category) => {
    switch (category) {
      case 'contract': return '#0D47A1'
      case 'evaluation': return '#059669'
      case 'training': return '#7c3aed'
      case 'policy': return '#ea580c'
      default: return '#6b7280'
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
        setShowRequestModal(false)
      } else {
        toast.error(result.message || 'Failed to approve request')
      }
    } catch (error) {
      toast.error('Failed to approve request')
      console.error('Error approving request:', error)
    }
  }

  const handleRejectRequest = async (requestId) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }

    try {
      const result = await apiService.updateRequest(requestId, { 
        status: 'rejected',
        rejection_reason: rejectionReason
      })
      
      if (result.success) {
        toast.success('Request rejected successfully!')
        loadData() // Reload requests
        setShowRequestModal(false)
        setRejectionReason('')
      } else {
        toast.error(result.message || 'Failed to reject request')
      }
    } catch (error) {
      toast.error('Failed to reject request')
      console.error('Error rejecting request:', error)
    }
  }

  const handleViewRequest = (request) => {
    setSelectedRequest(request)
    setShowRequestModal(true)
    setRejectionReason('')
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

  const handleGenerateReport = async (reportType) => {
    try {
      let result
      switch (reportType) {
        case 'employee-summary':
          result = await apiService.getEmployeeSummaryReport()
          break
        case 'department-analysis':
          result = await apiService.getDepartmentAnalysis()
          break
        case 'hiring-trends':
          result = await apiService.getHiringTrends()
          break
        case 'attendance-report':
          result = await apiService.getAttendanceReport()
          break
        default:
          toast.error('Unknown report type')
          return
      }

      if (result.success) {
        generateHRReport(reportType, result.data)
        toast.success('HR report generated successfully!')
      } else {
        toast.error('Failed to generate report')
      }
    } catch (error) {
      toast.error('Error generating report')
      console.error('Report generation error:', error)
    }
  }

  const generateHRReport = (reportType, data) => {
    const reportWindow = window.open('', '_blank', 'width=800,height=600')
    
    let reportTitle = ''
    let reportContent = ''
    
    switch (reportType) {
      case 'employee-summary':
        reportTitle = 'Employee Summary Report'
        reportContent = generateEmployeeSummaryReport(data)
        break
      case 'department-analysis':
        reportTitle = 'Department Analysis Report'
        reportContent = generateDepartmentAnalysisReport(data)
        break
      case 'hiring-trends':
        reportTitle = 'Hiring Trends Report'
        reportContent = generateHiringTrendsReport(data)
        break
      case 'attendance-report':
        reportTitle = 'Attendance Report'
        reportContent = generateAttendanceReport(data)
        break
    }

    const reportHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${reportTitle} - GEIS HR</title>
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
            border-bottom: 3px solid #059669;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #059669;
            margin-bottom: 10px;
          }
          .agency-name {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .department-name {
            font-size: 16px;
            color: #059669;
            font-weight: bold;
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
            color: #059669;
            border-bottom: 1px solid #059669;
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
            grid-template-columns: 1fr 1fr 1fr;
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
            color: #059669;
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
          <div class="department-name">HUMAN RESOURCES DEPARTMENT</div>
          <div style="font-size: 14px; margin-top: 10px;">
            Official HR Report
          </div>
        </div>

        <div class="report-title">${reportTitle}</div>

        <div class="report-info">
          <div>
            <strong>Report ID:</strong> HR-${Date.now()}<br>
            <strong>Generated By:</strong> ${user?.name || 'HR Manager'}<br>
            <strong>Position:</strong> ${user?.position || 'HR Manager'}
          </div>
          <div>
            <strong>Date Generated:</strong> ${new Date().toLocaleDateString('en-PH', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}<br>
            <strong>Time:</strong> ${new Date().toLocaleTimeString('en-PH')}<br>
            <strong>Classification:</strong> CONFIDENTIAL
          </div>
        </div>

        ${reportContent}

        <div class="signature-section">
          <div class="signature-box">
            <div class="signature-line">
              <strong>Prepared By:</strong><br>
              ${user?.name || 'HR Manager'}<br>
              Human Resources Department
            </div>
          </div>
          <div class="signature-box">
            <div class="signature-line">
              <strong>Approved By:</strong><br>
              HR Director<br>
              Human Resources Department
            </div>
          </div>
        </div>

        <div class="footer">
          <p><strong>CONFIDENTIAL HR DOCUMENT</strong></p>
          <p>This report contains sensitive employee information and is intended for authorized HR personnel only.</p>
          <p>Generated by Government Employee Information System (GEIS) - HR Module v1.0</p>
          <p>Page 1 of 1 | Report ID: HR-${Date.now()}</p>
        </div>

        <div class="no-print" style="margin-top: 30px; text-align: center;">
          <button onclick="window.print()" style="padding: 10px 20px; background: #059669; color: white; border: none; border-radius: 5px; margin-right: 10px; cursor: pointer;">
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

  const generateEmployeeSummaryReport = (data) => {
    return `
      <div class="section">
        <div class="section-title">EXECUTIVE SUMMARY</div>
        <p>This report provides a comprehensive summary of all employees under the Human Resources Department's 
        management as of ${new Date().toLocaleDateString('en-PH')}.</p>
      </div>

      <div class="section">
        <div class="section-title">EMPLOYEE STATISTICS</div>
        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-number">${employees.length}</div>
            <div>Total Employees</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">${employees.filter(e => e.status === 'active').length}</div>
            <div>Active Employees</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">${departments.length}</div>
            <div>Departments</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">EMPLOYEE DIRECTORY</div>
        <table>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Full Name</th>
              <th>Position</th>
              <th>Department</th>
              <th>Hire Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${employees.map(emp => `
              <tr>
                <td>${emp.employee_id}</td>
                <td>${emp.name}</td>
                <td>${emp.position}</td>
                <td>${emp.department}</td>
                <td>${emp.hire_date ? new Date(emp.hire_date).toLocaleDateString() : 'N/A'}</td>
                <td>${emp.status}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `
  }

  const generateDepartmentAnalysisReport = (data) => {
    return `
      <div class="section">
        <div class="section-title">DEPARTMENT ANALYSIS</div>
        <p>Detailed analysis of employee distribution across all departments.</p>
      </div>

      <div class="section">
        <div class="section-title">DEPARTMENTAL BREAKDOWN</div>
        <table>
          <thead>
            <tr>
              <th>Department</th>
              <th>Total Employees</th>
              <th>Active Employees</th>
              <th>Percentage of Total</th>
            </tr>
          </thead>
          <tbody>
            ${departments.map(dept => {
              const deptEmployees = employees.filter(emp => emp.department_id === dept.id)
              const activeEmployees = deptEmployees.filter(emp => emp.status === 'active')
              const percentage = ((deptEmployees.length / employees.length) * 100).toFixed(1)
              return `
                <tr>
                  <td>${dept.name}</td>
                  <td>${deptEmployees.length}</td>
                  <td>${activeEmployees.length}</td>
                  <td>${percentage}%</td>
                </tr>
              `
            }).join('')}
          </tbody>
        </table>
      </div>
    `
  }

  const generateHiringTrendsReport = (data) => {
    return `
      <div class="section">
        <div class="section-title">HIRING TRENDS ANALYSIS</div>
        <p>Analysis of hiring patterns and workforce growth trends.</p>
      </div>

      <div class="section">
        <div class="section-title">RECENT HIRES (LAST 12 MONTHS)</div>
        <table>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Full Name</th>
              <th>Position</th>
              <th>Department</th>
              <th>Hire Date</th>
            </tr>
          </thead>
          <tbody>
            ${employees.filter(emp => {
              const hireDate = new Date(emp.hire_date)
              const oneYearAgo = new Date()
              oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
              return hireDate >= oneYearAgo
            }).map(emp => `
              <tr>
                <td>${emp.employee_id}</td>
                <td>${emp.name}</td>
                <td>${emp.position}</td>
                <td>${emp.department}</td>
                <td>${new Date(emp.hire_date).toLocaleDateString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `
  }

  const generateAttendanceReport = (data) => {
    return `
      <div class="section">
        <div class="section-title">ATTENDANCE SUMMARY</div>
        <p>Employee attendance and leave summary report.</p>
      </div>

      <div class="section">
        <div class="section-title">ATTENDANCE STATISTICS</div>
        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-number">98.5%</div>
            <div>Average Attendance</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">${requests.filter(r => r.type === 'leave' && r.status === 'approved').length}</div>
            <div>Approved Leaves</div>
          </div>
          <div class="stat-box">
            <div class="stat-number">${requests.filter(r => r.status === 'pending').length}</div>
            <div>Pending Requests</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">LEAVE REQUESTS SUMMARY</div>
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Request Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${requests.slice(0, 10).map(req => `
              <tr>
                <td>${req.employee_name}</td>
                <td>${req.type}</td>
                <td>${req.start_date ? new Date(req.start_date).toLocaleDateString() : 'N/A'}</td>
                <td>${req.end_date ? new Date(req.end_date).toLocaleDateString() : 'N/A'}</td>
                <td>${req.status}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `
  }

  const displayStats = [
    { name: 'Total Employees', value: stats.total_employees || 0, change: `${stats.active_employees || 0} active`, color: '#0D47A1' },
    { name: 'New Hires', value: stats.recent_hires || 0, change: 'Last 30 days', color: '#059669' },
    { name: 'Departments', value: stats.total_departments || 0, change: 'Active departments', color: '#7c3aed' },
    { name: 'Pending Requests', value: stats.pending_requests || 0, change: 'Awaiting approval', color: '#ea580c' }
  ]

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'employees', name: 'Employee Management', icon: '👥' },
    { id: 'requests', name: 'Requests', icon: '📝' },
    { id: 'add-employee', name: 'Add Employee', icon: '➕' },
    { id: 'search', name: 'Search Employees', icon: '🔍' },
    { id: 'documents', name: 'Documents', icon: '📁' },
    { id: 'reports', name: 'Reports', icon: '📈' }
  ]

  const pendingTasks = [
    { id: 1, task: 'Review 5 job applications', priority: 'high', dueDate: 'Today' },
    { id: 2, task: 'Conduct interview with Jane Smith', priority: 'medium', dueDate: 'Tomorrow' },
    { id: 3, task: 'Update employee handbook', priority: 'low', dueDate: 'This week' },
    { id: 4, task: 'Process salary adjustments', priority: 'high', dueDate: 'Friday' }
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
            HR Dashboard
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
              {/* Stats Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '24px',
                marginBottom: '32px'
              }}>
                {displayStats.map((stat) => (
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
                        <span style={{ color: 'white', fontSize: '20px' }}>👥</span>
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
                          color: '#6b7280',
                          fontWeight: '500',
                          lineHeight: '1.2'
                        }}>
                          {stat.change}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pending Tasks */}
              <div style={{
                background: 'white',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>Pending Tasks</h3>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>Your upcoming HR tasks</p>
                </div>
                <div style={{ padding: '16px' }}>
                  {pendingTasks.map((task) => (
                    <div
                      key={task.id}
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
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: task.priority === 'high' ? '#ef4444' : 
                                   task.priority === 'medium' ? '#f59e0b' : '#10b981',
                        marginRight: '12px'
                      }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>{task.task}</p>
                        <p style={{ fontSize: '12px', color: '#6b7280' }}>{task.dueDate}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'employees' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Employee Management</h3>
                <button 
                  onClick={() => setActiveTab('add-employee')}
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
                  Add Employee
                </button>
              </div>
              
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
                              onClick={() => handleEditEmployee(emp)}
                              style={{ 
                                padding: '4px 8px', 
                                background: '#0D47A1', 
                                color: 'white', 
                                border: 'none', 
                                borderRadius: '4px', 
                                fontSize: '12px', 
                                cursor: 'pointer',
                                marginRight: '4px'
                              }}
                            >
                              Edit
                            </button>
                            <button 
                              onClick={() => handleViewEmployee(emp)}
                              style={{ 
                                padding: '4px 8px', 
                                background: '#059669', 
                                color: 'white', 
                                border: 'none', 
                                borderRadius: '4px', 
                                fontSize: '12px', 
                                cursor: 'pointer',
                                marginRight: '4px'
                              }}
                            >
                              View
                            </button>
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
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>👥</div>
                      <p>No employees found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'add-employee' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Add New Employee</h3>
              <form onSubmit={handleAddEmployee}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Full Name *</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter full name"
                      value={employeeForm.name}
                      onChange={(e) => setEmployeeForm({...employeeForm, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Email *</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter email address" 
                      type="email"
                      value={employeeForm.email}
                      onChange={(e) => setEmployeeForm({...employeeForm, email: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Phone</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter phone number"
                      value={employeeForm.phone}
                      onChange={(e) => setEmployeeForm({...employeeForm, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Department *</label>
                    <select 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                      value={employeeForm.department_id}
                      onChange={(e) => {
                        setEmployeeForm({
                          ...employeeForm, 
                          department_id: e.target.value,
                          position: '' // Reset position when department changes
                        })
                      }}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Position *</label>
                    <select 
                      style={{ 
                        width: '100%', 
                        padding: '8px', 
                        border: '1px solid #d1d5db', 
                        borderRadius: '4px',
                        background: employeeForm.department_id ? 'white' : '#f9fafb',
                        color: employeeForm.department_id ? '#000' : '#6b7280'
                      }}
                      value={employeeForm.position}
                      onChange={(e) => setEmployeeForm({...employeeForm, position: e.target.value})}
                      required
                      disabled={!employeeForm.department_id}
                    >
                      <option value="">
                        {employeeForm.department_id ? 'Select Position' : 'Select Department First'}
                      </option>
                      {employeeForm.department_id && getPositionsByDepartment(employeeForm.department_id).map(position => (
                        <option key={position} value={position}>{position}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Salary</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter salary"
                      type="number"
                      value={employeeForm.salary}
                      onChange={(e) => setEmployeeForm({...employeeForm, salary: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Hire Date</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      type="date"
                      value={employeeForm.hire_date}
                      onChange={(e) => setEmployeeForm({...employeeForm, hire_date: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Address</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter address"
                      value={employeeForm.address}
                      onChange={(e) => setEmployeeForm({...employeeForm, address: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Emergency Contact</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Name - Phone"
                      value={employeeForm.emergency_contact}
                      onChange={(e) => setEmployeeForm({...employeeForm, emergency_contact: e.target.value})}
                    />
                  </div>
                </div>
                <div style={{ marginTop: '24px' }}>
                  <button 
                    type="submit"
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
                    Add Employee
                  </button>
                  <button 
                    type="button"
                    onClick={() => setActiveTab('employees')}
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
                </div>
              </form>
            </div>
          )}

          {activeTab === 'search' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Search Employees</h3>
              <div style={{ marginBottom: '24px' }}>
                <input 
                  style={{ 
                    width: '100%', 
                    padding: '12px', 
                    border: '1px solid #d1d5db', 
                    borderRadius: '8px', 
                    fontSize: '16px' 
                  }} 
                  placeholder="Search by name, employee ID, email, or department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              {searchTerm ? (
                <div>
                  <p style={{ marginBottom: '16px', color: '#6b7280' }}>
                    Found {filteredEmployees.length} employee(s) matching "{searchTerm}"
                  </p>
                  
                  {filteredEmployees.length > 0 ? (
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
                          {filteredEmployees.map((emp) => (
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
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
                      <p>No employees found matching your search</p>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                  <p>Enter search terms above to find employees</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Document Management</h3>
                <button 
                  onClick={() => setShowUploadModal(true)}
                  style={{ 
                    padding: '8px 16px', 
                    background: '#0D47A1', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '6px', 
                    fontSize: '14px', 
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  📤 Upload Document
                </button>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  Loading documents...
                </div>
              ) : (
                <div>
                  {/* Document Categories */}
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', name: 'All Documents', count: documents.length },
                      { id: 'contract', name: 'Contracts', count: documents.filter(doc => doc.category === 'contract').length },
                      { id: 'evaluation', name: 'Evaluations', count: documents.filter(doc => doc.category === 'evaluation').length },
                      { id: 'training', name: 'Training', count: documents.filter(doc => doc.category === 'training').length },
                      { id: 'policy', name: 'Policies', count: documents.filter(doc => doc.category === 'policy').length }
                    ].map((cat) => (
                      <div key={cat.id} style={{ 
                        padding: '8px 16px', 
                        background: '#f3f4f6', 
                        borderRadius: '20px',
                        fontSize: '14px',
                        color: '#374151'
                      }}>
                        {cat.name} ({cat.count})
                      </div>
                    ))}
                  </div>

                  {/* Documents Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
                    {documents.map((doc) => (
                      <div key={doc.id} style={{ 
                        padding: '16px', 
                        border: '1px solid #e5e7eb', 
                        borderRadius: '8px',
                        transition: 'all 0.2s ease'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '12px' }}>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            background: getCategoryColor(doc.category),
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '12px',
                            flexShrink: 0
                          }}>
                            <span style={{ fontSize: '20px' }}>{getCategoryIcon(doc.category)}</span>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <h4 style={{ 
                              fontSize: '16px', 
                              fontWeight: '600', 
                              marginBottom: '4px',
                              color: '#1f2937',
                              lineHeight: '1.2'
                            }}>
                              {doc.title}
                            </h4>
                            <p style={{ 
                              fontSize: '12px', 
                              color: '#6b7280',
                              marginBottom: '2px'
                            }}>
                              {doc.category.charAt(0).toUpperCase() + doc.category.slice(1)} • {doc.file_size}
                            </p>
                            <p style={{ 
                              fontSize: '12px', 
                              color: '#6b7280'
                            }}>
                              {doc.employee_name}
                            </p>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}>
                            {new Date(doc.uploaded_at).toLocaleDateString()}
                          </span>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button 
                              onClick={() => handleDownloadDocument(doc)}
                              style={{ 
                                padding: '4px 8px', 
                                background: '#059669', 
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
                              onClick={() => handleDeleteDocument(doc.id)}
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
                              🗑️ Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {documents.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
                      <p>No documents found</p>
                      <p style={{ fontSize: '14px', marginTop: '8px' }}>Upload your first document to get started</p>
                    </div>
                  )}
                </div>
              )}

              {/* Upload Modal */}
              {showUploadModal && (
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
                      <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>Upload Document</h3>
                      <button 
                        onClick={() => setShowUploadModal(false)}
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

                    <form onSubmit={handleFileUpload}>
                      <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                          Document Title *
                        </label>
                        <input 
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                          placeholder="Enter document title"
                          value={uploadForm.title}
                          onChange={(e) => setUploadForm({...uploadForm, title: e.target.value})}
                          required
                        />
                      </div>

                      <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                          Category
                        </label>
                        <select 
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                          value={uploadForm.category}
                          onChange={(e) => setUploadForm({...uploadForm, category: e.target.value})}
                        >
                          <option value="policy">Policy</option>
                          <option value="contract">Contract</option>
                          <option value="evaluation">Evaluation</option>
                          <option value="training">Training</option>
                        </select>
                      </div>

                      <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                          Related Employee (Optional)
                        </label>
                        <select 
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                          value={uploadForm.employee_id}
                          onChange={(e) => {
                            const selectedEmp = employees.find(emp => emp.id === parseInt(e.target.value))
                            setUploadForm({
                              ...uploadForm, 
                              employee_id: e.target.value,
                              employee_name: selectedEmp ? selectedEmp.name : 'HR Department'
                            })
                          }}
                        >
                          <option value="">HR Department</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>{emp.name}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
                          File *
                        </label>
                        <input 
                          type="file"
                          style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                          onChange={(e) => setUploadForm({...uploadForm, file: e.target.files[0]})}
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                          required
                        />
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                          Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                        </p>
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
                          Upload Document
                        </button>
                        <button 
                          type="button"
                          onClick={() => setShowUploadModal(false)}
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

          {activeTab === 'requests' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Request Management</h3>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <select
                    value={requestFilter}
                    onChange={(e) => setRequestFilter(e.target.value)}
                    style={{
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="all">All Requests</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search requests..."
                    value={requestSearchTerm}
                    onChange={(e) => setRequestSearchTerm(e.target.value)}
                    style={{
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      width: '200px'
                    }}
                  />
                </div>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                  Loading requests...
                </div>
              ) : filteredRequests.length > 0 ? (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {filteredRequests.map((request) => (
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
                          <button
                            onClick={() => handleViewRequest(request)}
                            style={{
                              padding: '6px 12px',
                              background: '#0D47A1',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                      
                      <p style={{ fontSize: '14px', color: '#374151', marginBottom: '12px' }}>
                        {request.description}
                      </p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
                        <span>Submitted: {new Date(request.submitted_at || request.created_at).toLocaleDateString()}</span>
                        {request.start_date && request.end_date && (
                          <span>Period: {new Date(request.start_date).toLocaleDateString()} - {new Date(request.end_date).toLocaleDateString()}</span>
                        )}
                        <span>Priority: {request.priority || 'Normal'}</span>
                      </div>
                      
                      {request.status === 'pending' && (
                        <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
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
                            onClick={() => handleViewRequest(request)}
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
                    {requestFilter === 'all' ? 'No requests have been submitted yet' : `No ${requestFilter} requests found`}
                  </p>
                </div>
              )}

              {/* Request Details Modal */}
              {showRequestModal && selectedRequest && (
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
                      <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Request Details</h3>
                      <button
                        onClick={() => setShowRequestModal(false)}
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

                    {/* Request Header */}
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
                          background: getRequestStatusColor(selectedRequest.status),
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: '16px'
                        }}>
                          <span style={{ fontSize: '24px' }}>{getRequestTypeIcon(selectedRequest.type)}</span>
                        </div>
                        <div>
                          <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px', color: '#1f2937' }}>
                            {selectedRequest.subject || selectedRequest.title}
                          </h4>
                          <p style={{ fontSize: '14px', color: '#6b7280' }}>
                            {selectedRequest.type.replace('_', ' ')} • {selectedRequest.employee_name}
                          </p>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
                        <div>
                          <span style={{ fontWeight: '500', color: '#374151' }}>Status: </span>
                          <span style={{ color: getRequestStatusColor(selectedRequest.status) }}>
                            {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                          </span>
                        </div>
                        <div>
                          <span style={{ fontWeight: '500', color: '#374151' }}>Priority: </span>
                          <span style={{ color: '#6b7280' }}>{selectedRequest.priority || 'Normal'}</span>
                        </div>
                        <div>
                          <span style={{ fontWeight: '500', color: '#374151' }}>Submitted: </span>
                          <span style={{ color: '#6b7280' }}>
                            {new Date(selectedRequest.submitted_at || selectedRequest.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {selectedRequest.start_date && (
                          <div>
                            <span style={{ fontWeight: '500', color: '#374151' }}>Period: </span>
                            <span style={{ color: '#6b7280' }}>
                              {new Date(selectedRequest.start_date).toLocaleDateString()} - {new Date(selectedRequest.end_date).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Request Description */}
                    <div style={{ marginBottom: '20px' }}>
                      <h5 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#1f2937' }}>
                        Description
                      </h5>
                      <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#374151' }}>
                        {selectedRequest.description || 'No description provided.'}
                      </p>
                    </div>

                    {/* Rejection Reason (if rejected) */}
                    {selectedRequest.status === 'rejected' && selectedRequest.rejection_reason && (
                      <div style={{
                        marginBottom: '20px',
                        padding: '16px',
                        background: '#fee2e2',
                        border: '1px solid #fecaca',
                        borderRadius: '8px'
                      }}>
                        <h5 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#dc2626' }}>
                          Rejection Reason
                        </h5>
                        <p style={{ fontSize: '14px', color: '#991b1b' }}>
                          {selectedRequest.rejection_reason}
                        </p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '12px' }}>
                      {selectedRequest.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveRequest(selectedRequest.id)}
                            style={{
                              flex: 1,
                              padding: '12px 16px',
                              background: '#059669',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '14px',
                              cursor: 'pointer'
                            }}
                          >
                            ✅ Approve Request
                          </button>
                          <div style={{ flex: 1 }}>
                            <textarea
                              placeholder="Reason for rejection (required)"
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '8px',
                                border: '1px solid #d1d5db',
                                borderRadius: '4px',
                                fontSize: '14px',
                                marginBottom: '8px'
                              }}
                              rows="2"
                            />
                            <button
                              onClick={() => handleRejectRequest(selectedRequest.id)}
                              style={{
                                width: '100%',
                                padding: '12px 16px',
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '14px',
                                cursor: 'pointer'
                              }}
                            >
                              ❌ Reject Request
                            </button>
                          </div>
                        </>
                      )}
                      {selectedRequest.status !== 'pending' && (
                        <button
                          onClick={() => setShowRequestModal(false)}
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
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reports' && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>HR Reports</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                {[
                  { id: 'employee-summary', name: 'Employee Summary', description: 'Complete employee overview', icon: '👥' },
                  { id: 'department-analysis', name: 'Department Analysis', description: 'Department statistics', icon: '🏢' },
                  { id: 'hiring-trends', name: 'Hiring Trends', description: 'Monthly hiring data', icon: '📈' },
                  { id: 'attendance-report', name: 'Attendance Report', description: 'Employee attendance', icon: '📅' }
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
              
              <div style={{ marginTop: '24px', padding: '16px', background: '#f9fafb', borderRadius: '8px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#1f2937' }}>Quick Stats</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0D47A1' }}>{stats.total_employees || 0}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Employees</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#059669' }}>{stats.active_employees || 0}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Active Employees</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#7c3aed' }}>{stats.total_departments || 0}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Departments</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ea580c' }}>{stats.recent_hires || 0}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Recent Hires</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'view-employee' && selectedEmployee && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Employee Details</h3>
                <div>
                  <button 
                    onClick={() => handleEditEmployee(selectedEmployee)}
                    style={{ 
                      padding: '8px 16px', 
                      background: '#0D47A1', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '6px', 
                      fontSize: '14px', 
                      cursor: 'pointer',
                      marginRight: '8px'
                    }}
                  >
                    Edit Employee
                  </button>
                  <button 
                    onClick={() => setActiveTab('employees')}
                    style={{ 
                      padding: '8px 16px', 
                      background: '#6b7280', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '6px', 
                      fontSize: '14px', 
                      cursor: 'pointer'
                    }}
                  >
                    Back to List
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <div style={{ padding: '20px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>Personal Information</h4>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Employee ID</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{selectedEmployee.employee_id}</p>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Full Name</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{selectedEmployee.name}</p>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Email</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{selectedEmployee.email}</p>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Phone</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{selectedEmployee.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Address</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{selectedEmployee.address || 'Not provided'}</p>
                  </div>
                </div>

                <div style={{ padding: '20px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>Employment Information</h4>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Department</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{selectedEmployee.department}</p>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Position</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{selectedEmployee.position}</p>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Salary</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>₱{selectedEmployee.salary?.toLocaleString()}</p>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Hire Date</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{new Date(selectedEmployee.hire_date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Status</label>
                    <p style={{ fontSize: '14px', marginTop: '4px' }}>
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '12px', 
                        fontSize: '12px', 
                        background: selectedEmployee.status === 'active' ? '#dcfce7' : '#fef3c7',
                        color: selectedEmployee.status === 'active' ? '#166534' : '#92400e'
                      }}>
                        {selectedEmployee.status}
                      </span>
                    </p>
                  </div>
                </div>

                <div style={{ padding: '20px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>Emergency Contact</h4>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Emergency Contact</label>
                    <p style={{ fontSize: '14px', color: '#1f2937', marginTop: '4px' }}>{selectedEmployee.emergency_contact || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'edit-employee' && selectedEmployee && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Edit Employee</h3>
                <button 
                  onClick={() => setActiveTab('employees')}
                  style={{ 
                    padding: '8px 16px', 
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

              <form onSubmit={handleUpdateEmployee}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Full Name *</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter full name"
                      value={employeeForm.name}
                      onChange={(e) => setEmployeeForm({...employeeForm, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Email *</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter email address" 
                      type="email"
                      value={employeeForm.email}
                      onChange={(e) => setEmployeeForm({...employeeForm, email: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Phone</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter phone number"
                      value={employeeForm.phone}
                      onChange={(e) => setEmployeeForm({...employeeForm, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Position</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter position"
                      value={employeeForm.position}
                      onChange={(e) => setEmployeeForm({...employeeForm, position: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Department *</label>
                    <select 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
                      value={employeeForm.department_id}
                      onChange={(e) => setEmployeeForm({...employeeForm, department_id: e.target.value})}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Salary</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter salary"
                      type="number"
                      value={employeeForm.salary}
                      onChange={(e) => setEmployeeForm({...employeeForm, salary: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Hire Date</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      type="date"
                      value={employeeForm.hire_date}
                      onChange={(e) => setEmployeeForm({...employeeForm, hire_date: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Address</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Enter address"
                      value={employeeForm.address}
                      onChange={(e) => setEmployeeForm({...employeeForm, address: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>Emergency Contact</label>
                    <input 
                      style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                      placeholder="Name - Phone"
                      value={employeeForm.emergency_contact}
                      onChange={(e) => setEmployeeForm({...employeeForm, emergency_contact: e.target.value})}
                    />
                  </div>
                </div>
                <div style={{ marginTop: '24px' }}>
                  <button 
                    type="submit"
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
                    Update Employee
                  </button>
                  <button 
                    type="button"
                    onClick={() => setActiveTab('employees')}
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
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default WorkingHRDashboard