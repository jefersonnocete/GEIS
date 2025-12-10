// Mock Data Service for GEIS
// This simulates a backend database with full CRUD operations

class MockDataService {
  constructor() {
    this.initializeData()
  }

  initializeData() {
    // Initialize with sample data if not exists
    if (!localStorage.getItem('geis_employees')) {
      const employees = [
        {
          id: 1,
          employee_id: 'EMP001',
          name: 'System Administrator',
          email: 'admin@gov.ph',
          phone: '+63 912 345 6789',
          position: 'System Admin',
          department_id: 1,
          department: 'IT Department',
          salary: 80000,
          hire_date: '2020-01-15',
          status: 'active',
          address: '123 Government St, Manila',
          emergency_contact: 'Jane Admin - +63 912 345 6790',
          created_at: '2020-01-15T08:00:00Z',
          updated_at: '2024-10-24T08:00:00Z'
        },
        {
          id: 2,
          employee_id: 'EMP002',
          name: 'HR Manager',
          email: 'hr@gov.ph',
          phone: '+63 912 345 6791',
          position: 'HR Manager',
          department_id: 2,
          department: 'Human Resources',
          salary: 75000,
          hire_date: '2020-03-01',
          status: 'active',
          address: '456 HR Ave, Manila',
          emergency_contact: 'John HR - +63 912 345 6792',
          created_at: '2020-03-01T08:00:00Z',
          updated_at: '2024-10-24T08:00:00Z'
        },
        {
          id: 3,
          employee_id: 'EMP003',
          name: 'John Doe',
          email: 'employee@gov.ph',
          phone: '+63 912 345 6793',
          position: 'Accountant',
          department_id: 3,
          department: 'Finance Department',
          salary: 60000,
          hire_date: '2021-06-15',
          status: 'active',
          address: '789 Finance Rd, Manila',
          emergency_contact: 'Jane Doe - +63 912 345 6794',
          created_at: '2021-06-15T08:00:00Z',
          updated_at: '2024-10-24T08:00:00Z'
        },
        {
          id: 4,
          employee_id: 'EMP004',
          name: 'Maria Santos',
          email: 'maria.santos@gov.ph',
          phone: '+63 912 345 6795',
          position: 'Budget Analyst',
          department_id: 3,
          department: 'Finance Department',
          salary: 55000,
          hire_date: '2022-01-10',
          status: 'active',
          address: '321 Budget St, Manila',
          emergency_contact: 'Pedro Santos - +63 912 345 6796',
          created_at: '2022-01-10T08:00:00Z',
          updated_at: '2024-10-24T08:00:00Z'
        },
        {
          id: 5,
          employee_id: 'EMP005',
          name: 'Robert Cruz',
          email: 'robert.cruz@gov.ph',
          phone: '+63 912 345 6797',
          position: 'IT Support',
          department_id: 1,
          department: 'IT Department',
          salary: 45000,
          hire_date: '2023-03-20',
          status: 'active',
          address: '654 Tech Ave, Manila',
          emergency_contact: 'Lisa Cruz - +63 912 345 6798',
          created_at: '2023-03-20T08:00:00Z',
          updated_at: '2024-10-24T08:00:00Z'
        }
      ]
      localStorage.setItem('geis_employees', JSON.stringify(employees))
    }

    if (!localStorage.getItem('geis_departments')) {
      const departments = [
        {
          id: 1,
          name: 'IT Department',
          description: 'Information Technology and Systems',
          head: 'System Administrator',
          employee_count: 2,
          budget: 2000000,
          created_at: '2020-01-01T08:00:00Z'
        },
        {
          id: 2,
          name: 'Human Resources',
          description: 'Human Resource Management',
          head: 'HR Manager',
          employee_count: 1,
          budget: 1500000,
          created_at: '2020-01-01T08:00:00Z'
        },
        {
          id: 3,
          name: 'Finance Department',
          description: 'Financial Management and Accounting',
          head: 'John Doe',
          employee_count: 2,
          budget: 3000000,
          created_at: '2020-01-01T08:00:00Z'
        },
        {
          id: 4,
          name: 'Legal Department',
          description: 'Legal Affairs and Compliance',
          head: 'TBD',
          employee_count: 0,
          budget: 1000000,
          created_at: '2020-01-01T08:00:00Z'
        }
      ]
      localStorage.setItem('geis_departments', JSON.stringify(departments))
    }

    if (!localStorage.getItem('geis_requests')) {
      const requests = [
        {
          id: 1,
          employee_id: 3,
          employee_name: 'John Doe',
          type: 'leave',
          reason: 'vacation',
          description: 'Requesting 5 days annual leave for family vacation',
          start_date: '2024-11-15',
          end_date: '2024-11-19',
          status: 'pending',
          priority: 'normal',
          created_at: '2024-10-20T08:00:00Z',
          updated_at: '2024-10-20T08:00:00Z'
        },
        {
          id: 2,
          employee_id: 4,
          employee_name: 'Maria Santos',
          type: 'overtime',
          purpose: 'report_preparation',
          description: 'Need to work overtime for quarterly budget review',
          start_date: '2024-10-25',
          end_date: '4',
          status: 'approved',
          priority: 'high',
          created_at: '2024-10-18T08:00:00Z',
          updated_at: '2024-10-19T08:00:00Z'
        },
        {
          id: 3,
          employee_id: 5,
          employee_name: 'Robert Cruz',
          type: 'equipment',
          equipment_type: 'laptop',
          justification: 'Current laptop is outdated and cannot run required development tools efficiently',
          description: 'Need new laptop for development work with minimum 16GB RAM and SSD storage',
          start_date: '2024-10-24',
          end_date: null,
          status: 'pending',
          priority: 'normal',
          created_at: '2024-10-22T08:00:00Z',
          updated_at: '2024-10-22T08:00:00Z'
        }
      ]
      localStorage.setItem('geis_requests', JSON.stringify(requests))
    }

    if (!localStorage.getItem('geis_documents')) {
      const documents = [
        {
          id: 1,
          employee_id: 3,
          employee_name: 'John Doe',
          title: 'Employment Contract',
          category: 'contract',
          file_name: 'john_doe_contract.pdf',
          file_size: '245 KB',
          uploaded_at: '2021-06-15T08:00:00Z',
          status: 'active'
        },
        {
          id: 2,
          employee_id: 4,
          employee_name: 'Maria Santos',
          title: 'Performance Review 2024',
          category: 'evaluation',
          file_name: 'maria_santos_review_2024.pdf',
          file_size: '180 KB',
          uploaded_at: '2024-01-15T08:00:00Z',
          status: 'active'
        },
        {
          id: 3,
          employee_id: 5,
          employee_name: 'Robert Cruz',
          title: 'Training Certificate - Cybersecurity',
          category: 'training',
          file_name: 'robert_cruz_cybersec_cert.pdf',
          file_size: '320 KB',
          uploaded_at: '2024-09-10T08:00:00Z',
          status: 'active'
        }
      ]
      localStorage.setItem('geis_documents', JSON.stringify(documents))
    }
  }

  // Helper method to generate unique IDs
  generateId(items) {
    return items.length > 0 ? Math.max(...items.map(item => item.id)) + 1 : 1
  }

  // Helper method to validate and repair employee data
  validateAndRepairEmployees() {
    const employees = JSON.parse(localStorage.getItem('geis_employees') || '[]')
    let needsRepair = false

    // Ensure all employees have numeric IDs
    employees.forEach((emp, index) => {
      if (typeof emp.id !== 'number') {
        emp.id = parseInt(emp.id) || (index + 1)
        needsRepair = true
      }

      // Ensure required fields exist
      if (!emp.name && (emp.first_name || emp.last_name)) {
        emp.name = `${emp.first_name || ''} ${emp.last_name || ''}`.trim()
        needsRepair = true
      }

      if (!emp.employee_id) {
        emp.employee_id = `EMP${String(emp.id).padStart(3, '0')}`
        needsRepair = true
      }
    })

    // Remove duplicates based on ID
    const uniqueEmployees = employees.filter((emp, index, self) =>
      index === self.findIndex(e => e.id === emp.id)
    )

    if (uniqueEmployees.length !== employees.length) {
      needsRepair = true
    }

    if (needsRepair) {
      console.log('Repairing employee data...')
      localStorage.setItem('geis_employees', JSON.stringify(uniqueEmployees))
      return uniqueEmployees
    }

    return employees
  }

  // Employee methods
  async getEmployees() {
    await this.delay()
    const employees = this.validateAndRepairEmployees()
    return { success: true, data: employees }
  }

  async getEmployee(id) {
    await this.delay()
    const employees = JSON.parse(localStorage.getItem('geis_employees') || '[]')
    const employee = employees.find(emp => emp.id === parseInt(id))
    return employee ? { success: true, data: employee } : { success: false, message: 'Employee not found' }
  }

  async createEmployee(employeeData) {
    await this.delay()
    const employees = JSON.parse(localStorage.getItem('geis_employees') || '[]')
    const departments = JSON.parse(localStorage.getItem('geis_departments') || '[]')

    const department = departments.find(dept => dept.id === parseInt(employeeData.department_id))
    const newId = this.generateId(employees)

    const newEmployee = {
      id: newId,
      employee_id: `EMP${String(newId).padStart(3, '0')}`,
      name: employeeData.name || `${employeeData.first_name || ''} ${employeeData.last_name || ''}`.trim(),
      first_name: employeeData.first_name || employeeData.name?.split(' ')[0] || '',
      last_name: employeeData.last_name || employeeData.name?.split(' ').slice(1).join(' ') || '',
      email: employeeData.email || '',
      phone: employeeData.phone || '',
      position: employeeData.position || '',
      department_id: parseInt(employeeData.department_id) || null,
      department: department ? department.name : 'Unknown Department',
      salary: parseFloat(employeeData.salary) || 0,
      hire_date: employeeData.hire_date || new Date().toISOString().split('T')[0],
      address: employeeData.address || '',
      emergency_contact: employeeData.emergency_contact || '',
      status: employeeData.status || 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    employees.push(newEmployee)
    localStorage.setItem('geis_employees', JSON.stringify(employees))

    // Store password for authentication
    if (employeeData.generated_password) {
      const passwords = JSON.parse(localStorage.getItem('geis_passwords') || '{}')
      passwords[employeeData.email] = employeeData.generated_password
      localStorage.setItem('geis_passwords', JSON.stringify(passwords))
    }

    // Update department employee count
    if (department) {
      department.employee_count += 1
      localStorage.setItem('geis_departments', JSON.stringify(departments))
    }

    return { success: true, data: newEmployee, message: 'Employee created successfully' }
  }

  async updateEmployee(employeeData) {
    await this.delay()
    const employees = JSON.parse(localStorage.getItem('geis_employees') || '[]')
    const index = employees.findIndex(emp => emp.id === parseInt(employeeData.id))

    if (index === -1) {
      return { success: false, message: 'Employee not found' }
    }

    const departments = JSON.parse(localStorage.getItem('geis_departments') || '[]')
    const department = departments.find(dept => dept.id === parseInt(employeeData.department_id))

    // Update employee with proper data structure
    const updatedEmployee = {
      ...employees[index],
      ...employeeData,
      name: employeeData.name || `${employeeData.first_name || ''} ${employeeData.last_name || ''}`.trim() || employees[index].name,
      first_name: employeeData.first_name || employeeData.name?.split(' ')[0] || employees[index].first_name,
      last_name: employeeData.last_name || employeeData.name?.split(' ').slice(1).join(' ') || employees[index].last_name,
      department: department ? department.name : employees[index].department,
      salary: parseFloat(employeeData.salary) || employees[index].salary,
      updated_at: new Date().toISOString()
    }

    employees[index] = updatedEmployee
    localStorage.setItem('geis_employees', JSON.stringify(employees))

    return { success: true, data: updatedEmployee, message: 'Employee updated successfully' }
  }

  async deleteEmployee(id) {
    await this.delay()

    // Ensure we have fresh and validated data
    const employees = this.validateAndRepairEmployees()

    console.log('Attempting to delete employee with ID:', id, 'Type:', typeof id)
    console.log('Available employees:', employees.map(emp => ({ id: emp.id, name: emp.name, type: typeof emp.id })))

    // Try both string and number comparison to be safe
    const numericId = parseInt(id)
    const index = employees.findIndex(emp => emp.id === numericId || emp.id === id)

    if (index === -1) {
      console.log('Employee not found with ID:', id)
      console.log('Searched for numeric ID:', numericId)
      console.log('All employee IDs:', employees.map(emp => emp.id))
      return { success: false, message: `Employee not found with ID: ${id}. Available IDs: ${employees.map(emp => emp.id).join(', ')}` }
    }

    const deletedEmployee = employees[index]
    console.log('Found employee to delete:', deletedEmployee)

    // Remove the employee
    employees.splice(index, 1)

    // Save back to localStorage
    localStorage.setItem('geis_employees', JSON.stringify(employees))

    console.log('Successfully deleted employee:', deletedEmployee.name)
    console.log('Remaining employees:', employees.length)

    return { success: true, message: 'Employee deleted successfully' }
  }

  // Password management methods
  async changePassword(passwordData) {
    await this.delay()
    
    const { email, currentPassword, newPassword } = passwordData
    
    // Get all passwords
    const dynamicPasswords = JSON.parse(localStorage.getItem('geis_passwords') || '{}')
    const mockPasswords = {
      'admin@gov.ph': 'admin123',
      'hr@gov.ph': 'hr123',
      'employee@gov.ph': 'emp123'
    }
    const allPasswords = { ...mockPasswords, ...dynamicPasswords }
    
    // Verify current password
    if (allPasswords[email] !== currentPassword) {
      return { success: false, message: 'Current password is incorrect' }
    }
    
    // Update password
    const updatedPasswords = { ...dynamicPasswords }
    updatedPasswords[email] = newPassword
    localStorage.setItem('geis_passwords', JSON.stringify(updatedPasswords))
    
    return { success: true, message: 'Password updated successfully' }
  }

  // Department methods
  async getDepartments() {
    await this.delay()
    const departments = JSON.parse(localStorage.getItem('geis_departments') || '[]')
    return { success: true, data: departments }
  }

  async createDepartment(departmentData) {
    await this.delay()
    const departments = JSON.parse(localStorage.getItem('geis_departments') || '[]')

    const newDepartment = {
      id: this.generateId(departments),
      ...departmentData,
      employee_count: 0,
      created_at: new Date().toISOString()
    }

    departments.push(newDepartment)
    localStorage.setItem('geis_departments', JSON.stringify(departments))

    return { success: true, data: newDepartment, message: 'Department created successfully' }
  }

  // Request methods
  async getRequests() {
    await this.delay()
    const requests = JSON.parse(localStorage.getItem('geis_requests') || '[]')
    return { success: true, data: requests }
  }

  async createRequest(requestData) {
    await this.delay()
    const requests = JSON.parse(localStorage.getItem('geis_requests') || '[]')

    const newRequest = {
      id: this.generateId(requests),
      ...requestData,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    requests.push(newRequest)
    localStorage.setItem('geis_requests', JSON.stringify(requests))

    return { success: true, data: newRequest, message: 'Request submitted successfully' }
  }

  async updateRequest(requestData) {
    await this.delay()
    const requests = JSON.parse(localStorage.getItem('geis_requests') || '[]')
    const index = requests.findIndex(req => req.id === parseInt(requestData.id))

    if (index === -1) {
      return { success: false, message: 'Request not found' }
    }

    requests[index] = { ...requests[index], ...requestData, updated_at: new Date().toISOString() }
    localStorage.setItem('geis_requests', JSON.stringify(requests))

    return { success: true, data: requests[index], message: 'Request updated successfully' }
  }

  // Document methods
  async getDocuments() {
    await this.delay()
    const documents = JSON.parse(localStorage.getItem('geis_documents') || '[]')
    return { success: true, data: documents }
  }

  async uploadDocument(documentData) {
    await this.delay()
    const documents = JSON.parse(localStorage.getItem('geis_documents') || '[]')

    const newDocument = {
      id: this.generateId(documents),
      ...documentData,
      uploaded_at: new Date().toISOString(),
      status: 'active'
    }

    documents.push(newDocument)
    localStorage.setItem('geis_documents', JSON.stringify(documents))

    return { success: true, data: newDocument, message: 'Document uploaded successfully' }
  }

  async deleteDocument(id) {
    await this.delay()
    const documents = JSON.parse(localStorage.getItem('geis_documents') || '[]')
    const index = documents.findIndex(doc => doc.id === parseInt(id))

    if (index === -1) {
      return { success: false, message: 'Document not found' }
    }

    documents.splice(index, 1)
    localStorage.setItem('geis_documents', JSON.stringify(documents))

    return { success: true, message: 'Document deleted successfully' }
  }

  // Statistics methods
  async getDashboardStats() {
    await this.delay()
    const employees = JSON.parse(localStorage.getItem('geis_employees') || '[]')
    const departments = JSON.parse(localStorage.getItem('geis_departments') || '[]')
    const requests = JSON.parse(localStorage.getItem('geis_requests') || '[]')
    const documents = JSON.parse(localStorage.getItem('geis_documents') || '[]')

    return {
      success: true,
      data: {
        total_employees: employees.length,
        active_employees: employees.filter(emp => emp.status === 'active').length,
        total_departments: departments.length,
        pending_requests: requests.filter(req => req.status === 'pending').length,
        total_documents: documents.length,
        recent_hires: employees.filter(emp => {
          const hireDate = new Date(emp.hire_date)
          const thirtyDaysAgo = new Date()
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
          return hireDate >= thirtyDaysAgo
        }).length
      }
    }
  }

  // Simulate API delay
  async delay(ms = 300) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

// Create and export singleton instance
const mockDataService = new MockDataService()
export default mockDataService