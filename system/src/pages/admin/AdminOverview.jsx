import { motion } from 'framer-motion'
import { 
  Users, 
  UserCheck, 
  Building2, 
  TrendingUp,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react'
import Card from '../../components/ui/Card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'

const AdminOverview = () => {
  const stats = [
    {
      name: 'Total Employees',
      value: '1,234',
      change: '+12%',
      changeType: 'increase',
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      name: 'HR Staff',
      value: '23',
      change: '+2',
      changeType: 'increase',
      icon: UserCheck,
      color: 'bg-green-500'
    },
    {
      name: 'Departments',
      value: '18',
      change: '0',
      changeType: 'neutral',
      icon: Building2,
      color: 'bg-purple-500'
    },
    {
      name: 'Active Sessions',
      value: '89',
      change: '+5%',
      changeType: 'increase',
      icon: Activity,
      color: 'bg-orange-500'
    }
  ]

  const monthlyData = [
    { month: 'Jan', employees: 1180, newHires: 45 },
    { month: 'Feb', employees: 1195, newHires: 52 },
    { month: 'Mar', employees: 1210, newHires: 38 },
    { month: 'Apr', employees: 1225, newHires: 41 },
    { month: 'May', employees: 1234, newHires: 35 },
  ]

  const departmentData = [
    { name: 'IT', value: 156, color: '#0D47A1' },
    { name: 'HR', value: 89, color: '#1976D2' },
    { name: 'Finance', value: 234, color: '#42A5F5' },
    { name: 'Operations', value: 345, color: '#90CAF9' },
    { name: 'Legal', value: 123, color: '#E3F2FD' },
  ]

  const recentActivities = [
    {
      id: 1,
      type: 'user_created',
      message: 'New employee John Doe added to Finance Department',
      time: '2 minutes ago',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      id: 2,
      type: 'system_alert',
      message: 'System backup completed successfully',
      time: '15 minutes ago',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      id: 3,
      type: 'user_login',
      message: 'HR Manager Sarah Wilson logged in',
      time: '1 hour ago',
      icon: Activity,
      color: 'text-blue-600'
    },
    {
      id: 4,
      type: 'system_warning',
      message: 'Database storage at 85% capacity',
      time: '2 hours ago',
      icon: AlertCircle,
      color: 'text-orange-600'
    }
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
                </div>
                <div className={`text-sm font-medium ${
                  stat.changeType === 'increase' ? 'text-green-600' : 
                  stat.changeType === 'decrease' ? 'text-red-600' : 'text-gray-500'
                }`}>
                  {stat.change}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Employee Growth Chart */}
        <Card>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Employee Growth</h3>
            <p className="text-sm text-gray-600">Monthly employee count and new hires</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="employees" fill="#0D47A1" name="Total Employees" />
              <Bar dataKey="newHires" fill="#FFC107" name="New Hires" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Department Distribution */}
        <Card>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Department Distribution</h3>
            <p className="text-sm text-gray-600">Employee count by department</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={departmentData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {departmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card>
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
          <p className="text-sm text-gray-600">Latest system activities and user actions</p>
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
  )
}

export default AdminOverview