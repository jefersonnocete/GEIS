import { motion } from 'framer-motion'
import { 
  User, 
  Calendar, 
  FileText, 
  Clock,
  CheckCircle,
  AlertCircle,
  Download,
  Edit
} from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { useAuth } from '../../contexts/AuthContext'

const EmployeeOverview = () => {
  const { user } = useAuth()

  const quickStats = [
    {
      name: 'Days Worked',
      value: '22',
      subtitle: 'This month',
      icon: Calendar,
      color: 'bg-blue-500'
    },
    {
      name: 'Leave Balance',
      value: '15',
      subtitle: 'Days remaining',
      icon: Clock,
      color: 'bg-green-500'
    },
    {
      name: 'Documents',
      value: '8',
      subtitle: 'Available',
      icon: FileText,
      color: 'bg-purple-500'
    },
    {
      name: 'Requests',
      value: '2',
      subtitle: 'Pending',
      icon: Edit,
      color: 'bg-orange-500'
    }
  ]

  const recentActivities = [
    {
      id: 1,
      type: 'document',
      message: 'Payslip for January 2024 is now available',
      time: '2 hours ago',
      icon: FileText,
      color: 'text-blue-600'
    },
    {
      id: 2,
      type: 'request',
      message: 'Leave request approved by supervisor',
      time: '1 day ago',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      id: 3,
      type: 'update',
      message: 'Profile information updated successfully',
      time: '3 days ago',
      icon: User,
      color: 'text-purple-600'
    },
    {
      id: 4,
      type: 'reminder',
      message: 'Annual performance review due next week',
      time: '5 days ago',
      icon: AlertCircle,
      color: 'text-orange-600'
    }
  ]

  const quickActions = [
    { name: 'Update Profile', icon: User, href: '/employee/profile' },
    { name: 'View Documents', icon: FileText, href: '/employee/documents' },
    { name: 'Submit Request', icon: Edit, href: '/employee/requests' },
    { name: 'Download Payslip', icon: Download, action: 'download' }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Welcome back, {user?.name}!</h2>
              <p className="text-blue-100">{user?.position} • {user?.department}</p>
              <p className="text-sm text-blue-200 mt-1">
                Have a productive day at work!
              </p>
            </div>
          </div>
        </Card>
      </motion.div>  
    {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card hover>
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-xs text-gray-500">{stat.subtitle}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions and Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, index) => (
              <motion.button
                key={action.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <action.icon className="w-8 h-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">{action.name}</span>
              </motion.button>
            ))}
          </div>
        </Card>

        {/* Recent Activities */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h3>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
              >
                <activity.icon className={`w-5 h-5 ${activity.color}`} />
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{activity.message}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>

      {/* Employment Information */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Employment Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Personal Details</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Employee ID:</span>
                <span className="text-gray-900">EMP003</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Department:</span>
                <span className="text-gray-900">{user?.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Position:</span>
                <span className="text-gray-900">{user?.position}</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Employment Status</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="text-green-600 font-medium">Active</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Start Date:</span>
                <span className="text-gray-900">March 15, 2021</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Years of Service:</span>
                <span className="text-gray-900">2.8 years</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Leave Information</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Annual Leave:</span>
                <span className="text-gray-900">15 days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Sick Leave:</span>
                <span className="text-gray-900">8 days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Used This Year:</span>
                <span className="text-gray-900">7 days</span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default EmployeeOverview