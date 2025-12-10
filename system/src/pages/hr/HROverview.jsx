import { motion } from 'framer-motion'
import { 
  Users, 
  UserPlus, 
  UserCheck, 
  Calendar,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

const HROverview = () => {
  const stats = [
    {
      name: 'Total Employees',
      value: '1,234',
      change: '+12 this month',
      changeType: 'increase',
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      name: 'New Hires',
      value: '23',
      change: '+5 this week',
      changeType: 'increase',
      icon: UserPlus,
      color: 'bg-green-500'
    },
    {
      name: 'Active Employees',
      value: '1,189',
      change: '96.4% active',
      changeType: 'neutral',
      icon: UserCheck,
      color: 'bg-purple-500'
    },
    {
      name: 'On Leave Today',
      value: '32',
      change: '2.6% of workforce',
      changeType: 'neutral',
      icon: Calendar,
      color: 'bg-orange-500'
    }
  ]

  const monthlyHires = [
    { month: 'Aug', hires: 18 },
    { month: 'Sep', hires: 22 },
    { month: 'Oct', hires: 15 },
    { month: 'Nov', hires: 28 },
    { month: 'Dec', hires: 23 },
    { month: 'Jan', hires: 31 }
  ]

  const departmentStats = [
    { department: 'IT', employees: 156, openings: 5 },
    { department: 'Finance', employees: 234, openings: 2 },
    { department: 'Operations', employees: 345, openings: 8 },
    { department: 'Legal', employees: 123, openings: 1 },
    { department: 'HR', employees: 89, openings: 3 }
  ]

  const recentActivities = [
    {
      id: 1,
      type: 'new_hire',
      message: 'John Doe completed onboarding process',
      time: '10 minutes ago',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      id: 2,
      type: 'document_upload',
      message: 'Sarah Wilson uploaded employment contract',
      time: '25 minutes ago',
      icon: CheckCircle,
      color: 'text-blue-600'
    },
    {
      id: 3,
      type: 'leave_request',
      message: 'Michael Chen submitted leave request',
      time: '1 hour ago',
      icon: Clock,
      color: 'text-orange-600'
    },
    {
      id: 4,
      type: 'alert',
      message: 'Probation period ending for 3 employees',
      time: '2 hours ago',
      icon: AlertCircle,
      color: 'text-red-600'
    }
  ]

  const pendingTasks = [
    { id: 1, task: 'Review 5 job applications', priority: 'high', dueDate: 'Today' },
    { id: 2, task: 'Conduct interview with Jane Smith', priority: 'medium', dueDate: 'Tomorrow' },
    { id: 3, task: 'Update employee handbook', priority: 'low', dueDate: 'This week' },
    { id: 4, task: 'Process salary adjustments', priority: 'high', dueDate: 'Friday' }
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card hover className="relative overflow-hidden">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.change}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts and Tasks Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Hires Chart */}
        <div className="lg:col-span-2">
          <Card>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Monthly Hiring Trends</h3>
              <p className="text-sm text-gray-600">New employee hires over the last 6 months</p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyHires}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="hires" stroke="#0D47A1" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Pending Tasks */}
        <Card>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Pending Tasks</h3>
            <p className="text-sm text-gray-600">Your upcoming HR tasks</p>
          </div>
          <div className="space-y-3">
            {pendingTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
              >
                <div className={`w-3 h-3 rounded-full ${
                  task.priority === 'high' ? 'bg-red-500' :
                  task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{task.task}</p>
                  <p className="text-xs text-gray-500">{task.dueDate}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <Button variant="outline" className="w-full mt-4" size="small">
            View All Tasks
          </Button>
        </Card>
      </div>

      {/* Department Stats and Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Statistics */}
        <Card>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Department Overview</h3>
            <p className="text-sm text-gray-600">Employee count and open positions by department</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={departmentStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="employees" fill="#0D47A1" name="Employees" />
              <Bar dataKey="openings" fill="#FFC107" name="Open Positions" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Recent Activities */}
        <Card>
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            <p className="text-sm text-gray-600">Latest HR activities and updates</p>
          </div>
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
    </div>
  )
}

export default HROverview