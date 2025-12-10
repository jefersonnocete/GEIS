import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Calendar, BarChart3, Users, TrendingUp, FileText } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'

const HRReports = () => {
  const [selectedReport, setSelectedReport] = useState('employee-summary')
  const [dateRange, setDateRange] = useState('current-month')

  const reportTypes = [
    {
      id: 'employee-summary',
      name: 'Employee Summary Report',
      description: 'Complete overview of all employees by department',
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      id: 'attendance-report',
      name: 'Attendance Report',
      description: 'Employee attendance and leave records',
      icon: Calendar,
      color: 'bg-green-500'
    },
    {
      id: 'hiring-trends',
      name: 'Hiring Trends Report',
      description: 'Monthly hiring statistics and trends',
      icon: TrendingUp,
      color: 'bg-purple-500'
    },
    {
      id: 'department-analysis',
      name: 'Department Analysis',
      description: 'Department-wise employee distribution and metrics',
      icon: BarChart3,
      color: 'bg-orange-500'
    }
  ]

  const recentReports = [
    {
      id: 1,
      name: 'Employee Summary - January 2024',
      type: 'Employee Summary',
      generatedDate: '2024-01-20',
      size: '2.4 MB',
      format: 'PDF'
    },
    {
      id: 2,
      name: 'Attendance Report - December 2023',
      type: 'Attendance Report',
      generatedDate: '2024-01-15',
      size: '1.8 MB',
      format: 'Excel'
    },
    {
      id: 3,
      name: 'Hiring Trends Q4 2023',
      type: 'Hiring Trends',
      generatedDate: '2024-01-10',
      size: '1.2 MB',
      format: 'PDF'
    }
  ]

  const quickStats = [
    { label: 'Total Reports Generated', value: '156', change: '+12 this month' },
    { label: 'Most Popular Report', value: 'Employee Summary', change: '45% of all reports' },
    { label: 'Average Generation Time', value: '2.3 sec', change: '15% faster' },
    { label: 'Storage Used', value: '1.2 GB', change: '8% of quota' }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">HR Reports</h2>
          <p className="text-gray-600">Generate and download HR reports and analytics</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Generator */}
        <div className="lg:col-span-2">
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Generate New Report</h3>
            
            {/* Report Type Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {reportTypes.map((report, index) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedReport === report.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedReport(report.id)}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${report.color}`}>
                      <report.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{report.name}</h4>
                      <p className="text-sm text-gray-500">{report.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Report Options */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Range
                </label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="current-month">Current Month</option>
                  <option value="last-month">Last Month</option>
                  <option value="last-3-months">Last 3 Months</option>
                  <option value="last-6-months">Last 6 Months</option>
                  <option value="current-year">Current Year</option>
                  <option value="custom">Custom Range</option>
                </select>
              </div>

              {/* Department Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department Filter
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="all">All Departments</option>
                  <option value="finance">Finance</option>
                  <option value="it">IT</option>
                  <option value="operations">Operations</option>
                  <option value="legal">Legal</option>
                  <option value="hr">HR</option>
                </select>
              </div>

              {/* Generate Buttons */}
              <div className="flex space-x-3 pt-4">
                <Button className="flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  Generate PDF
                </Button>
                <Button variant="outline" className="flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  Generate Excel
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Reports */}
        <div>
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reports</h3>
            <div className="space-y-3">
              {recentReports.map((report, index) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{report.name}</h4>
                        <p className="text-xs text-gray-500">{report.generatedDate} • {report.size}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="small">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4" size="small">
              View All Reports
            </Button>
          </Card>

          {/* Report Templates */}
          <Card className="mt-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Templates</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                <span className="text-sm text-gray-700">Monthly Summary Template</span>
                <Button variant="ghost" size="small">
                  <Download className="w-3 h-3" />
                </Button>
              </div>
              <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                <span className="text-sm text-gray-700">Attendance Template</span>
                <Button variant="ghost" size="small">
                  <Download className="w-3 h-3" />
                </Button>
              </div>
              <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                <span className="text-sm text-gray-700">Performance Template</span>
                <Button variant="ghost" size="small">
                  <Download className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default HRReports