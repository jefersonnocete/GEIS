// API Service for Government Employee Information System
import mockDataService from './mockData'

class ApiService {
  constructor() {
    this.token = localStorage.getItem('geis_token')
    this.useMockData = true // Set to false to use real API
  }

  // Set authentication token
  setToken(token) {
    this.token = token
    if (token) {
      localStorage.setItem('geis_token', token)
    } else {
      localStorage.removeItem('geis_token')
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.token
  }

  // Authentication methods (handled by AuthContext now)
  async login(credentials) {
    // This is now handled by AuthContext with mock data
    throw new Error('Login should be handled by AuthContext')
  }

  async logout() {
    this.setToken(null)
    return { success: true }
  }

  async verifyToken() {
    return { success: !!this.token }
  }

  // User management methods (using employees as users)
  async getUsers() {
    return mockDataService.getEmployees()
  }

  async getUser(id) {
    return mockDataService.getEmployee(id)
  }

  async createUser(userData) {
    return mockDataService.createEmployee(userData)
  }

  async updateUser(userData) {
    return mockDataService.updateEmployee(userData)
  }

  async deleteUser(id) {
    return mockDataService.deleteEmployee(id)
  }

  // Employee management methods
  async getEmployees() {
    return mockDataService.getEmployees()
  }

  async getEmployee(id) {
    return mockDataService.getEmployee(id)
  }

  async searchEmployees(searchTerm) {
    const result = await mockDataService.getEmployees()
    if (result.success) {
      const filtered = result.data.filter(emp => 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase())
      )
      return { success: true, data: filtered }
    }
    return result
  }

  async getEmployeesByDepartment(departmentId) {
    const result = await mockDataService.getEmployees()
    if (result.success) {
      const filtered = result.data.filter(emp => emp.department_id === parseInt(departmentId))
      return { success: true, data: filtered }
    }
    return result
  }

  async getEmployeeStats() {
    return mockDataService.getDashboardStats()
  }

  async createEmployee(employeeData) {
    return mockDataService.createEmployee(employeeData)
  }

  async updateEmployee(employeeData) {
    return mockDataService.updateEmployee(employeeData)
  }

  async deleteEmployee(id) {
    return mockDataService.deleteEmployee(id)
  }

  // Department management methods
  async getDepartments() {
    return mockDataService.getDepartments()
  }

  async getDepartment(id) {
    const result = await mockDataService.getDepartments()
    if (result.success) {
      const department = result.data.find(dept => dept.id === parseInt(id))
      return department ? { success: true, data: department } : { success: false, message: 'Department not found' }
    }
    return result
  }

  async createDepartment(departmentData) {
    return mockDataService.createDepartment(departmentData)
  }

  async updateDepartment(departmentData) {
    // Mock update for departments
    return { success: true, data: departmentData, message: 'Department updated successfully' }
  }

  async deleteDepartment(id) {
    // Mock delete for departments
    return { success: true, message: 'Department deleted successfully' }
  }

  // Request management methods
  async getRequests() {
    return mockDataService.getRequests()
  }

  async getRequest(id) {
    const result = await mockDataService.getRequests()
    if (result.success) {
      const request = result.data.find(req => req.id === parseInt(id))
      return request ? { success: true, data: request } : { success: false, message: 'Request not found' }
    }
    return result
  }

  async getRequestsByEmployee(employeeId) {
    const result = await mockDataService.getRequests()
    if (result.success) {
      const filtered = result.data.filter(req => req.employee_id === parseInt(employeeId))
      return { success: true, data: filtered }
    }
    return result
  }

  async getRequestStats() {
    const result = await mockDataService.getRequests()
    if (result.success) {
      const requests = result.data
      return {
        success: true,
        data: {
          total: requests.length,
          pending: requests.filter(req => req.status === 'pending').length,
          approved: requests.filter(req => req.status === 'approved').length,
          rejected: requests.filter(req => req.status === 'rejected').length
        }
      }
    }
    return result
  }

  async createRequest(requestData) {
    return mockDataService.createRequest(requestData)
  }

  async updateRequest(id, updateData) {
    return mockDataService.updateRequest({ id, ...updateData })
  }

  async deleteRequest(id) {
    // Mock delete for requests
    return { success: true, message: 'Request deleted successfully' }
  }

  // Password management methods
  async changePassword(passwordData) {
    return mockDataService.changePassword(passwordData)
  }

  // Document management methods
  async getDocuments() {
    return mockDataService.getDocuments()
  }

  async getDocument(id) {
    const result = await mockDataService.getDocuments()
    if (result.success) {
      const document = result.data.find(doc => doc.id === parseInt(id))
      return document ? { success: true, data: document } : { success: false, message: 'Document not found' }
    }
    return result
  }

  async getDocumentsByEmployee(employeeId) {
    const result = await mockDataService.getDocuments()
    if (result.success) {
      const filtered = result.data.filter(doc => doc.employee_id === parseInt(employeeId))
      return { success: true, data: filtered }
    }
    return result
  }

  async getDocumentsByCategory(category) {
    const result = await mockDataService.getDocuments()
    if (result.success) {
      const filtered = result.data.filter(doc => doc.category === category)
      return { success: true, data: filtered }
    }
    return result
  }

  async getDocumentStats() {
    const result = await mockDataService.getDocuments()
    if (result.success) {
      const documents = result.data
      return {
        success: true,
        data: {
          total: documents.length,
          by_category: {
            contract: documents.filter(doc => doc.category === 'contract').length,
            evaluation: documents.filter(doc => doc.category === 'evaluation').length,
            training: documents.filter(doc => doc.category === 'training').length,
            other: documents.filter(doc => !['contract', 'evaluation', 'training'].includes(doc.category)).length
          }
        }
      }
    }
    return result
  }

  async uploadDocument(formData) {
    // Mock file upload
    const file = formData.get('file')
    const documentData = {
      title: formData.get('title') || file.name,
      category: formData.get('category') || 'other',
      employee_id: parseInt(formData.get('employee_id')) || 1,
      employee_name: formData.get('employee_name') || 'Unknown',
      file_name: file.name,
      file_size: `${Math.round(file.size / 1024)} KB`
    }
    
    return mockDataService.uploadDocument(documentData)
  }

  async updateDocument(documentData) {
    // Mock update for documents
    return { success: true, data: documentData, message: 'Document updated successfully' }
  }

  async deleteDocument(id) {
    return mockDataService.deleteDocument(id)
  }

  // Audit log methods
  async getAuditLogs(limit = 100) {
    // Mock audit logs
    const logs = [
      {
        id: 1,
        user_id: 1,
        user_name: 'System Administrator',
        action: 'LOGIN',
        resource: 'auth',
        details: 'User logged in successfully',
        ip_address: '192.168.1.100',
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        user_id: 2,
        user_name: 'HR Manager',
        action: 'CREATE_EMPLOYEE',
        resource: 'employees',
        details: 'Created new employee: Maria Santos',
        ip_address: '192.168.1.101',
        created_at: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 3,
        user_id: 1,
        user_name: 'System Administrator',
        action: 'UPDATE_SETTINGS',
        resource: 'system',
        details: 'Updated system configuration',
        ip_address: '192.168.1.100',
        created_at: new Date(Date.now() - 7200000).toISOString()
      }
    ]
    
    return { success: true, data: logs.slice(0, limit) }
  }

  async getAuditLogsByUser(userId, limit = 50) {
    const result = await this.getAuditLogs(100)
    if (result.success) {
      const filtered = result.data.filter(log => log.user_id === parseInt(userId)).slice(0, limit)
      return { success: true, data: filtered }
    }
    return result
  }

  async getAuditLogsByAction(action, limit = 50) {
    const result = await this.getAuditLogs(100)
    if (result.success) {
      const filtered = result.data.filter(log => log.action === action).slice(0, limit)
      return { success: true, data: filtered }
    }
    return result
  }

  async getAuditStats() {
    const result = await this.getAuditLogs(100)
    if (result.success) {
      const logs = result.data
      return {
        success: true,
        data: {
          total_logs: logs.length,
          today_logs: logs.filter(log => {
            const logDate = new Date(log.created_at)
            const today = new Date()
            return logDate.toDateString() === today.toDateString()
          }).length,
          by_action: {
            login: logs.filter(log => log.action === 'LOGIN').length,
            create: logs.filter(log => log.action.includes('CREATE')).length,
            update: logs.filter(log => log.action.includes('UPDATE')).length,
            delete: logs.filter(log => log.action.includes('DELETE')).length
          }
        }
      }
    }
    return result
  }

  // Report methods
  async getDashboardStats() {
    return mockDataService.getDashboardStats()
  }

  async getEmployeeSummaryReport() {
    const employees = await mockDataService.getEmployees()
    const departments = await mockDataService.getDepartments()
    
    if (employees.success && departments.success) {
      return {
        success: true,
        data: {
          total_employees: employees.data.length,
          by_department: departments.data.map(dept => ({
            department: dept.name,
            count: employees.data.filter(emp => emp.department_id === dept.id).length
          })),
          by_status: {
            active: employees.data.filter(emp => emp.status === 'active').length,
            inactive: employees.data.filter(emp => emp.status === 'inactive').length
          }
        }
      }
    }
    return { success: false, message: 'Failed to generate report' }
  }

  async getDepartmentAnalysis() {
    return mockDataService.getDepartments()
  }

  async getAttendanceReport() {
    // Mock attendance data
    return {
      success: true,
      data: {
        present_today: 4,
        absent_today: 1,
        late_today: 0,
        attendance_rate: 80
      }
    }
  }

  async getHiringTrends() {
    const employees = await mockDataService.getEmployees()
    if (employees.success) {
      const currentYear = new Date().getFullYear()
      const monthlyHires = Array.from({ length: 12 }, (_, i) => {
        const month = i + 1
        const hires = employees.data.filter(emp => {
          const hireDate = new Date(emp.hire_date)
          return hireDate.getFullYear() === currentYear && hireDate.getMonth() + 1 === month
        }).length
        return { month: month, hires: hires }
      })
      
      return {
        success: true,
        data: {
          yearly_total: employees.data.filter(emp => new Date(emp.hire_date).getFullYear() === currentYear).length,
          monthly_breakdown: monthlyHires
        }
      }
    }
    return { success: false, message: 'Failed to generate hiring trends' }
  }

  async generateCustomReport(reportData) {
    // Mock custom report generation
    return {
      success: true,
      data: {
        report_id: Date.now(),
        type: reportData.type,
        generated_at: new Date().toISOString(),
        status: 'completed'
      },
      message: 'Custom report generated successfully'
    }
  }
}

// Create and export a singleton instance
const apiService = new ApiService()
export default apiService