import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, Download, Eye, Trash2, FileText, Image, File } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const DocumentManagement = () => {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const documents = [
    {
      id: 1,
      name: 'Employee Handbook 2024.pdf',
      category: 'policies',
      type: 'pdf',
      size: '2.4 MB',
      uploadedBy: 'HR Manager',
      uploadDate: '2024-01-15',
      downloads: 156
    },
    {
      id: 2,
      name: 'John Doe - Employment Contract.pdf',
      category: 'contracts',
      type: 'pdf',
      size: '1.2 MB',
      uploadedBy: 'Sarah Wilson',
      uploadDate: '2024-01-10',
      downloads: 3
    },
    {
      id: 3,
      name: 'Payroll Template.xlsx',
      category: 'templates',
      type: 'excel',
      size: '856 KB',
      uploadedBy: 'HR Specialist',
      uploadDate: '2024-01-08',
      downloads: 45
    },
    {
      id: 4,
      name: 'Office Safety Guidelines.pdf',
      category: 'policies',
      type: 'pdf',
      size: '3.1 MB',
      uploadedBy: 'Admin',
      uploadDate: '2024-01-05',
      downloads: 89
    }
  ]

  const categories = [
    { id: 'all', name: 'All Documents', count: documents.length },
    { id: 'policies', name: 'Policies', count: documents.filter(d => d.category === 'policies').length },
    { id: 'contracts', name: 'Contracts', count: documents.filter(d => d.category === 'contracts').length },
    { id: 'templates', name: 'Templates', count: documents.filter(d => d.category === 'templates').length },
    { id: 'forms', name: 'Forms', count: 0 }
  ]

  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf':
        return FileText
      case 'excel':
        return File
      case 'image':
        return Image
      default:
        return File
    }
  }

  const filteredDocuments = documents.filter(doc => {
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Document Management</h2>
          <p className="text-gray-600">Manage HR documents, policies, and templates</p>
        </div>
        <Button>
          <Upload className="w-4 h-4 mr-2" />
          Upload Document
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">Categories</h3>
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

          {/* Storage Info */}
          <Card className="mt-4">
            <h3 className="font-semibold text-gray-900 mb-4">Storage Usage</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Used</span>
                <span className="font-medium">2.4 GB</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '24%' }}></div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Available</span>
                <span className="font-medium">7.6 GB</span>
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
          <div className="grid grid-cols-1 gap-4">
            {filteredDocuments.map((document, index) => {
              const FileIcon = getFileIcon(document.type)
              return (
                <motion.div
                  key={document.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card hover className="p-4">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <FileIcon className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">{document.name}</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                          <span>{document.size}</span>
                          <span>•</span>
                          <span>Uploaded by {document.uploadedBy}</span>
                          <span>•</span>
                          <span>{document.uploadDate}</span>
                          <span>•</span>
                          <span>{document.downloads} downloads</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="small" className="text-blue-600">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="small" className="text-green-600">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="small" className="text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          {/* No Documents */}
          {filteredDocuments.length === 0 && (
            <Card>
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm 
                    ? 'Try searching with different keywords' 
                    : 'Upload your first document to get started'
                  }
                </p>
                <Button>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Document
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default DocumentManagement