import { createContext, useContext, useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simple initialization - just check for stored user
    const storedUser = localStorage.getItem('geis_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (credentials) => {
    try {
      setIsLoading(true)
      
      // Simple mock authentication - no API calls
      const mockUsers = {
        'admin@gov.ph': { 
          id: 1, 
          email: 'admin@gov.ph', 
          role: 'admin', 
          name: 'System Administrator', 
          department: 'IT Department',
          position: 'System Admin',
          employee_id: 'EMP001'
        },
        'hr@gov.ph': { 
          id: 2, 
          email: 'hr@gov.ph', 
          role: 'hr', 
          name: 'HR Manager', 
          department: 'Human Resources',
          position: 'HR Manager',
          employee_id: 'EMP002'
        },
        'employee@gov.ph': { 
          id: 3, 
          email: 'employee@gov.ph', 
          role: 'employee', 
          name: 'John Doe', 
          department: 'Finance Department',
          position: 'Accountant',
          employee_id: 'EMP003'
        }
      }
      
      const mockPasswords = {
        'admin@gov.ph': 'admin123',
        'hr@gov.ph': 'hr123',
        'employee@gov.ph': 'emp123'
      }

      // Get dynamically generated passwords
      const dynamicPasswords = JSON.parse(localStorage.getItem('geis_passwords') || '{}')
      const allPasswords = { ...mockPasswords, ...dynamicPasswords }
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Check if user exists and password matches
      if (mockUsers[credentials.email] && allPasswords[credentials.email] === credentials.password) {
        const user = mockUsers[credentials.email]
        setUser(user)
        localStorage.setItem('geis_user', JSON.stringify(user))
        toast.success(`Welcome back, ${user.name}!`)
        return user
      } else {
        // Check if it's a dynamically created employee
        const employees = JSON.parse(localStorage.getItem('geis_employees') || '[]')
        const employee = employees.find(emp => emp.email === credentials.email)
        
        if (employee && allPasswords[credentials.email] === credentials.password) {
          const user = {
            id: employee.id,
            email: employee.email,
            role: 'employee',
            name: employee.name,
            position: employee.position,
            department: employee.department,
            employee_id: employee.employee_id
          }
          setUser(user)
          localStorage.setItem('geis_user', JSON.stringify(user))
          toast.success(`Welcome back, ${user.name}!`)
          return user
        } else {
          throw new Error('Invalid email or password')
        }
      }
    } catch (error) {
      toast.error(error.message || 'Login failed')
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await apiService.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      localStorage.removeItem('geis_user')
      localStorage.removeItem('geis_token')
      toast.success('Logged out successfully')
    }
  }

  const value = {
    user,
    login,
    logout,
    isLoading,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}