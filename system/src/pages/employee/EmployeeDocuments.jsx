import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Eye, FileText, Calendar, Search } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const EmployeeDocuments = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const documents = [
    {
      id: 1,
      name: 'Employment Contract',
      category: 'contracts',
      type: 'PDF',
      size: '1.2 MB',
      date: '2021-03-15',
      description: 'Official employment contract document'
    },
    {
      id: 2,
      name: 'Payslip - January 2024',
      category: 'payroll',
      type: 'PDF',
      size: '245 KB',
      date: '2024-01-31',
      description: 'Monthly salary statement'
    },
    {
      id: 3,
      name: 'Certificate of Employment',
      category: 'certificates',
      type: 'PDF',
      size: '890 KB',
      date: '2023-12-15',
      description: 'Official certificate of employment'
    },
    {
      id: 4,
      name: 'Performance Evaluation 2023',
      category: 'evaluations',
      type: 'PDF',
      size: '1.5 MB',
      date: '2023-12-31',
      description: 'Annual performance review document'
    },
    {
      id: 5,
      name: 'Leave Application Form',
      category: 'forms',
      type: 'PDF',
      size: '156 KB',
      date: '2024-01-10',
      description: 'Approved leave application'
    },
    {
      id: 6,
      name: 'Training Certificate - IT Security',
      category: 'certificates',
      type: 'PDF',
      size: '678 KB',
      date: '2023-11-20',
      description: 'IT Security training completion certificate'
    }
  ]

  const categories = [
    { id: 'all', name: 'All Documents', count: documents.length },
    { id: 'contracts', name: 'Contracts', count: documents.filter(d => d.category === 'contracts').length },
    { id: 'payroll', name: 'Payroll', count: documents.filter(d => d.category === 'payroll').length },
    { id: 'certificates', name: 'Certificates', count: documents.filter(d => d.category === 'certificates').length },
    { id: 'evaluations', name: 'Evaluations', count: documents.filter(d => d.category === 'evaluations').length },
    { id: 'forms', name: 'Forms', count: documents.filter(d => d.category === 'forms').length }
  ]

  const filteredDocuments = documents.filter(doc => {
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleDownload = (document) => {
    // Simulate download
    console.log('Downloading:', document.name)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">My Documents</h2>
        <p className="text-gray-600">Access and download your employment documents</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">Document Categories</h3>
            <nav className="space-y-1">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span>{category.name}</span>
                  <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                    {category.count}
                  </span>
                </button>
              ))}
            </nav>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-4">
            <h3 className="font-semibold text-gray-900 mb-4">Document Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Documents</span>
                <span className="font-medium">{documents.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">This Month</span>
                <span className="font-medium">2</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Size</span>
                <span className="font-medium">4.7 MB</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Documents List */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search */}
          <Card>
            <Input
              placeholder="Search documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </Card>

          {/* Documents Grid */}
          <div className="space-y-4">
            {filteredDocuments.map((document, index) => (
              <motion.div
                key={document.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card hover className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{document.name}</h4>
                        <p className="text-sm text-gray-500">{document.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-400 mt-1">
                          <span>{document.type}</span>
                          <span>•</span>
                          <span>{document.size}</span>
                          <span>•</span>
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />
                            <span>{document.date}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="small" className="text-blue-600">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="small" 
                        className="text-green-600"
                        onClick={() => handleDownload(document)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* No Documents */}
          {filteredDocuments.length === 0 && (
            <Card>
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
                <p className="text-gray-500">
                  {searchTerm 
                    ? 'Try searching with different keywords' 
                    : 'No documents available in this category'
                  }
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default EmployeeDocuments