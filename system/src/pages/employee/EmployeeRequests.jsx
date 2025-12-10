import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Clock, CheckCircle, XCircle, Calendar, FileText, User } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import toast from 'react-hot-toast'

const EmployeeRequests = () => {
  const [showNewRequestForm, setShowNewRequestForm] = useState(false)
  const [selectedRequestType, setSelectedRequestType] = useState('')
  const [formData, setFormData] = useState({
    type: '',
    subject: '',
    description: '',
    startDate: '',
    endDate: '',
    reason: ''
  })

  const requests = [
    {
      id: 1,
      type: 'Leave Request',
      subject: 'Annual Leave - Family Vacation',
      description: 'Requesting 5 days annual leave for family vacation',
      status: 'approved',
      submittedDate: '2024-01-15',
      responseDate: '2024-01-16',
      approvedBy: 'Maria Santos'
    },
    {
      id: 2,
      type: 'Profile Update',
      subject: 'Update Contact Information',
      description: 'Request to update phone number and address',
      status: 'pending',
      submittedDate: '2024-01-18',
      responseDate: null,
      approvedBy: null
    },
    {
      id: 3,
      type: 'Document Request',
      subject: 'Certificate of Employment',
      description: 'Need certificate of employment for bank loan application',
      status: 'rejected',
      submittedDate: '2024-01-10',
      responseDate: '2024-01-12',
      approvedBy: 'HR Department',
      rejectionReason: 'Incomplete requirements submitted'
    }
  ]

  const requestTypes = [
    { id: 'leave', name: 'Leave Request', icon: Calendar },
    { id: 'profile', name: 'Profile Update', icon: User },
    { id: 'document', name: 'Document Request', icon: FileText },
    { id: 'other', name: 'Other Request', icon: Plus }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return CheckCircle
      case 'pending':
        return Clock
      case 'rejected':
        return XCircle
      default:
        return Clock
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmitRequest = async (e) => {
    e.preventDefault()
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success('Request submitted successfully!')
      setShowNewRequestForm(false)
      setFormData({
        type: '',
        subject: '',
        description: '',
        startDate: '',
        endDate: '',
        reason: ''
      })
    } catch (error) {
      toast.error('Failed to submit request')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Requests</h2>
          <p className="text-gray-600">Submit and track your requests</p>
        </div>
        <Button onClick={() => setShowNewRequestForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Request
        </Button>
      </div>

      {/* New Request Form */}
      {showNewRequestForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Submit New Request</h3>
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Request Type
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select request type</option>
                  {requestTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>

              <Input
                label="Subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="Brief description of your request"
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Provide detailed information about your request"
                  required
                />
              </div>

              {formData.type === 'leave' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Start Date"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />
                  <Input
                    label="End Date"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <Button type="submit">
                  Submit Request
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowNewRequestForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      {/* Request Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{requests.length}</p>
            <p className="text-sm text-gray-600">Total Requests</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {requests.filter(r => r.status === 'approved').length}
            </p>
            <p className="text-sm text-gray-600">Approved</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">
              {requests.filter(r => r.status === 'pending').length}
            </p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">
              {requests.filter(r => r.status === 'rejected').length}
            </p>
            <p className="text-sm text-gray-600">Rejected</p>
          </div>
        </Card>
      </div>

      {/* Requests List */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Request History</h3>
        <div className="space-y-4">
          {requests.map((request, index) => {
            const StatusIcon = getStatusIcon(request.status)
            return (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium text-gray-900">{request.subject}</h4>
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {request.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{request.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Type: {request.type}</span>
                      <span>•</span>
                      <span>Submitted: {request.submittedDate}</span>
                      {request.responseDate && (
                        <>
                          <span>•</span>
                          <span>Responded: {request.responseDate}</span>
                        </>
                      )}
                      {request.approvedBy && (
                        <>
                          <span>•</span>
                          <span>By: {request.approvedBy}</span>
                        </>
                      )}
                    </div>
                    {request.rejectionReason && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                        <strong>Rejection Reason:</strong> {request.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

export default EmployeeRequests