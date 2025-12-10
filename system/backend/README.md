# Government Employee Information System - Backend API

A comprehensive PHP REST API for managing government employee information with role-based access control, audit logging, and document management.

## 🚀 Features

### 🔐 Authentication & Authorization
- **JWT-based authentication** with secure token management
- **Role-based access control** (Admin, HR, Employee)
- **Session management** with configurable expiry
- **Audit logging** for all user activities

### 👥 User Management
- **Multi-role user system** (Admin, HR Staff, Employee)
- **User CRUD operations** with proper permissions
- **Account status management** (Active/Inactive)
- **Password security** with hashing

### 👨‍💼 Employee Management
- **Complete employee profiles** with personal and professional data
- **Department assignment** and hierarchy management
- **Employment status tracking** (Active, On Leave, Inactive)
- **Advanced search and filtering** capabilities
- **Employee statistics** and reporting

### 🏢 Department Management
- **Department CRUD operations**
- **Department head assignment**
- **Employee count tracking**
- **Hierarchical organization structure**

### 📝 Request Management
- **Leave requests** with approval workflow
- **Profile update requests**
- **Document requests**
- **Custom request types**
- **Status tracking** (Pending, Approved, Rejected)

### 📁 Document Management
- **File upload and storage**
- **Document categorization** (Contracts, Payroll, Certificates, etc.)
- **Access control** based on user roles
- **File type validation** and size limits
- **Document metadata** management

### 📊 Reporting & Analytics
- **Dashboard statistics**
- **Employee summary reports**
- **Department analysis**
- **Attendance reports**
- **Hiring trends analysis**
- **Custom report generation**

### 🔍 Audit & Security
- **Comprehensive audit logging**
- **User activity tracking**
- **IP address logging**
- **Action history**
- **Security event monitoring**

## 📋 Requirements

- **PHP 7.4+** with PDO extension
- **MySQL 5.7+** or **MariaDB 10.2+**
- **Apache/Nginx** web server
- **mod_rewrite** enabled (for Apache)

## 🛠️ Installation

### 1. Clone and Setup
```bash
# Clone the repository
git clone <repository-url>
cd system/backend

# Set proper permissions
chmod 755 -R .
chmod 777 -R uploads/
chmod 777 -R logs/
```

### 2. Database Configuration
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE database;
exit

# Update database credentials in config/config.php
```

### 3. Install Database Schema
```bash
# Run the setup script
http://localhost/geis/backend/setup/install.php

# Or manually import the schema
mysql -u root -p database < database/schema.sql
```

### 4. Web Server Configuration

#### Apache (.htaccess included)
```apache
# Ensure mod_rewrite is enabled
a2enmod rewrite
systemctl restart apache2
```

#### Nginx
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/geis/backend;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php7.4-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }

    # CORS headers
    add_header Access-Control-Allow-Origin "*" always;
    add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
    add_header Access-Control-Allow-Headers "Content-Type, Authorization, X-Requested-With" always;
}
```

## 🔧 Configuration

### Environment Configuration
Edit `config/config.php` to match your environment:

```php
// Database
define('DB_HOST', 'localhost');
define('DB_NAME', 'database');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');

// JWT Secret (change this!)
define('JWT_SECRET', 'your-secret-key-here');

// File Upload
define('UPLOAD_MAX_SIZE', 10 * 1024 * 1024); // 10MB
define('UPLOAD_PATH', __DIR__ . '/../uploads/');

// Frontend URL
define('FRONTEND_URL', 'http://localhost:5173');
```

## 📡 API Endpoints

### Authentication
```http
POST /api/auth/login.php          # User login
POST /api/auth/logout.php         # User logout  
POST /api/auth/verify.php         # Verify JWT token
```

### Users (Admin Only)
```http
GET    /api/users/                # Get all users
GET    /api/users/?id={id}        # Get user by ID
POST   /api/users/                # Create user
PUT    /api/users/                # Update user
DELETE /api/users/                # Delete user
```

### Employees
```http
GET    /api/employees/            # Get all employees
GET    /api/employees/?id={id}    # Get employee by ID
GET    /api/employees/?search={term}  # Search employees
GET    /api/employees/?department={id} # Get by department
GET    /api/employees/?stats=true # Get statistics
POST   /api/employees/            # Create employee (Admin/HR)
PUT    /api/employees/            # Update employee (Admin/HR)
DELETE /api/employees/            # Delete employee (Admin)
```

### Departments
```http
GET    /api/departments/          # Get all departments
GET    /api/departments/?id={id}  # Get department by ID
POST   /api/departments/          # Create department (Admin)
PUT    /api/departments/          # Update department (Admin)
DELETE /api/departments/          # Delete department (Admin)
```

### Requests
```http
GET    /api/requests/             # Get requests
GET    /api/requests/?id={id}     # Get request by ID
GET    /api/requests/?employee_id={id} # Get by employee
GET    /api/requests/?stats=true  # Get statistics
POST   /api/requests/             # Create request
PUT    /api/requests/             # Update request (Admin/HR)
DELETE /api/requests/             # Delete request
```

### Documents
```http
GET    /api/documents/            # Get documents
GET    /api/documents/?id={id}    # Get document by ID
GET    /api/documents/?employee_id={id} # Get by employee
GET    /api/documents/?category={cat}   # Get by category
GET    /api/documents/?stats=true # Get statistics
POST   /api/documents/            # Upload document (Admin/HR)
PUT    /api/documents/            # Update document (Admin/HR)
DELETE /api/documents/            # Delete document (Admin)
```

### Audit Logs
```http
GET    /api/audit/               # Get audit logs (Admin/HR)
GET    /api/audit/?user_id={id}  # Get logs by user
GET    /api/audit/?action={action} # Get logs by action
GET    /api/audit/?stats=true    # Get statistics
POST   /api/audit/               # Create manual log (Admin)
```

### Reports
```http
GET    /api/reports/?type=dashboard        # Dashboard stats
GET    /api/reports/?type=employee-summary # Employee summary
GET    /api/reports/?type=department-analysis # Department analysis
GET    /api/reports/?type=attendance-report  # Attendance report
GET    /api/reports/?type=hiring-trends     # Hiring trends
POST   /api/reports/                       # Generate custom report
```

## 🔐 Authentication

### Login Request
```http
POST /api/auth/login.php
Content-Type: application/json

{
  "email": "admin@gov.ph",
  "password": "admin123"
}
```

### Login Response
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "admin@gov.ph",
    "role": "admin",
    "name": "System Administrator"
  },
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### Using JWT Token
```http
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
```

## 👥 Demo Accounts

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| **Admin** | admin@gov.ph | admin123 | Full system access |
| **HR Staff** | hr@gov.ph | hr123 | Employee management |
| **Employee** | employee@gov.ph | emp123 | Personal data only |

## 🔒 Security Features

### JWT Authentication
- **Secure token generation** with configurable expiry
- **Token validation** on all protected endpoints
- **Role-based access control** enforcement

### Data Protection
- **SQL injection prevention** with prepared statements
- **XSS protection** with input sanitization
- **CSRF protection** with token validation
- **File upload security** with type and size validation

### Audit Logging
- **Complete activity tracking** for all user actions
- **IP address logging** for security monitoring
- **Failed login attempt tracking**
- **Data change history** with before/after values

### Access Control
- **Role-based permissions** (Admin > HR > Employee)
- **Resource-level access control**
- **User isolation** (employees can only access their own data)

## 📊 Database Schema

### Core Tables
- **users** - Authentication and user accounts
- **employees** - Employee personal and professional data
- **departments** - Organizational structure
- **requests** - Employee requests and approvals
- **documents** - File storage and metadata
- **audit_logs** - System activity tracking

### Relationships
- Users → Employees (1:1)
- Departments → Employees (1:N)
- Employees → Requests (1:N)
- Employees → Documents (1:N)
- Users → Audit Logs (1:N)

## 🚀 Performance

### Optimization Features
- **Database indexing** on frequently queried columns
- **Prepared statements** for query optimization
- **Pagination support** for large datasets
- **Efficient joins** for related data retrieval

### Caching (Optional)
- **Query result caching** for static data
- **File-based caching** for reports
- **Configurable TTL** settings

## 🔧 Development

### Adding New Endpoints
1. Create new PHP file in `/api/{module}/`
2. Include required dependencies
3. Implement JWT validation
4. Add role-based access control
5. Include audit logging
6. Update API documentation

### Custom Models
```php
<?php
class CustomModel {
    private $conn;
    private $table_name = "custom_table";
    
    public function __construct($db) {
        $this->conn = $db;
    }
    
    // Implement CRUD methods
}
?>
```

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Failed
```bash
# Check MySQL service
systemctl status mysql

# Verify credentials in config/config.php
# Check database exists and user has permissions
```

#### CORS Errors
```bash
# Ensure .htaccess is working (Apache)
# Check CORS headers in browser developer tools
# Verify frontend URL in config
```

#### File Upload Issues
```bash
# Check upload directory permissions
chmod 777 uploads/

# Verify PHP upload settings
upload_max_filesize = 10M
post_max_size = 10M
```

#### JWT Token Issues
```bash
# Check token expiry
# Verify JWT secret key
# Ensure proper Authorization header format
```

## 📝 Logging

### Log Levels
- **DEBUG** - Detailed debugging information
- **INFO** - General information messages
- **WARNING** - Warning messages
- **ERROR** - Error messages

### Log Files
- `logs/api.log` - API request/response logs
- `logs/error.log` - Error messages
- `logs/audit.log` - Security audit logs

## 🔄 Backup & Maintenance

### Database Backup
```bash
# Create backup
mysqldump -u root -p database > backup_$(date +%Y%m%d).sql

# Restore backup
mysql -u root -p database < backup_20240120.sql
```

### File Cleanup
```bash
# Clean old logs (older than 30 days)
find logs/ -name "*.log" -mtime +30 -delete

# Clean temporary files
find uploads/temp/ -mtime +1 -delete
```

## 📞 Support

For technical support:
1. Check the troubleshooting section
2. Review log files for errors
3. Verify configuration settings
4. Test with demo accounts

---

**Government Employee Information System Backend API**  
*Secure • Scalable • Professional*