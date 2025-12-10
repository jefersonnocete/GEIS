import { useState, useEffect } from 'react'
import apiService from '../services/api'

const TestDataPage = () => {
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [empResult, deptResult, reqResult] = await Promise.all([
          apiService.getEmployees(),
          apiService.getDepartments(),
          apiService.getRequests()
        ])

        if (empResult.success) setEmployees(empResult.data)
        if (deptResult.success) setDepartments(deptResult.data)
        if (reqResult.success) setRequests(reqResult.data)
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const testAddEmployee = async () => {
    try {
      const newEmployee = {
        name: 'Test Employee',
        email: 'test@gov.ph',
        phone: '+63 912 345 6799',
        position: 'Test Position',
        department_id: 1,
        salary: 50000,
        hire_date: new Date().toISOString().split('T')[0],
        address: 'Test Address',
        emergency_contact: 'Test Contact - +63 912 345 6800'
      }

      const result = await apiService.createEmployee(newEmployee)
      if (result.success) {
        console.log('Employee created:', result.data)
        // Reload employees
        const empResult = await apiService.getEmployees()
        if (empResult.success) setEmployees(empResult.data)
      }
    } catch (error) {
      console.error('Error creating employee:', error)
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Data Service Test</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Employees ({employees.length})</h2>
          <div className="space-y-2">
            {employees.slice(0, 3).map(emp => (
              <div key={emp.id} className="text-sm">
                <div className="font-medium">{emp.name}</div>
                <div className="text-gray-600">{emp.position} - {emp.department}</div>
              </div>
            ))}
          </div>
          <button 
            onClick={testAddEmployee}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Add Test Employee
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Departments ({departments.length})</h2>
          <div className="space-y-2">
            {departments.map(dept => (
              <div key={dept.id} className="text-sm">
                <div className="font-medium">{dept.name}</div>
                <div className="text-gray-600">{dept.employee_count} employees</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Requests ({requests.length})</h2>
          <div className="space-y-2">
            {requests.slice(0, 3).map(req => (
              <div key={req.id} className="text-sm">
                <div className="font-medium">{req.title}</div>
                <div className="text-gray-600">{req.employee_name} - {req.status}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">All Employees</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Position</th>
                <th className="px-4 py-2 text-left">Department</th>
                <th className="px-4 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp.id} className="border-t">
                  <td className="px-4 py-2">{emp.employee_id}</td>
                  <td className="px-4 py-2">{emp.name}</td>
                  <td className="px-4 py-2">{emp.email}</td>
                  <td className="px-4 py-2">{emp.position}</td>
                  <td className="px-4 py-2">{emp.department}</td>
                  <td className="px-4 py-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      emp.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default TestDataPage