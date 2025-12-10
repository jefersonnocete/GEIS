<?php
include_once 'config/cors.php';

// API Information
$api_info = [
    'name' => 'Government Employee Information System API',
    'version' => '1.0.0',
    'description' => 'RESTful API for managing government employee information',
    'endpoints' => [
        'Authentication' => [
            'POST /api/auth/login.php' => 'User login',
            'POST /api/auth/logout.php' => 'User logout',
            'POST /api/auth/verify.php' => 'Verify JWT token'
        ],
        'Users' => [
            'GET /api/users/' => 'Get all users (admin only)',
            'GET /api/users/?id={id}' => 'Get user by ID',
            'POST /api/users/' => 'Create new user (admin only)',
            'PUT /api/users/' => 'Update user (admin only)',
            'DELETE /api/users/' => 'Delete user (admin only)'
        ],
        'Employees' => [
            'GET /api/employees/' => 'Get all employees',
            'GET /api/employees/?id={id}' => 'Get employee by ID',
            'GET /api/employees/?search={term}' => 'Search employees',
            'GET /api/employees/?department={id}' => 'Get employees by department',
            'GET /api/employees/?stats=true' => 'Get employee statistics',
            'POST /api/employees/' => 'Create new employee (admin/hr)',
            'PUT /api/employees/' => 'Update employee (admin/hr)',
            'DELETE /api/employees/' => 'Delete employee (admin only)'
        ],
        'Departments' => [
            'GET /api/departments/' => 'Get all departments',
            'GET /api/departments/?id={id}' => 'Get department by ID',
            'POST /api/departments/' => 'Create new department (admin only)',
            'PUT /api/departments/' => 'Update department (admin only)',
            'DELETE /api/departments/' => 'Delete department (admin only)'
        ],
        'Requests' => [
            'GET /api/requests/' => 'Get requests (all for admin/hr, own for employees)',
            'GET /api/requests/?id={id}' => 'Get request by ID',
            'GET /api/requests/?employee_id={id}' => 'Get requests by employee',
            'GET /api/requests/?stats=true' => 'Get request statistics',
            'POST /api/requests/' => 'Create new request',
            'PUT /api/requests/' => 'Update request (approve/reject - admin/hr)',
            'DELETE /api/requests/' => 'Delete request'
        ],
        'Documents' => [
            'GET /api/documents/' => 'Get documents (all for admin/hr, own for employees)',
            'GET /api/documents/?id={id}' => 'Get document by ID',
            'GET /api/documents/?employee_id={id}' => 'Get documents by employee',
            'GET /api/documents/?category={cat}' => 'Get documents by category',
            'GET /api/documents/?stats=true' => 'Get document statistics',
            'POST /api/documents/' => 'Upload new document (admin/hr)',
            'PUT /api/documents/' => 'Update document metadata (admin/hr)',
            'DELETE /api/documents/' => 'Delete document (admin only)'
        ],
        'Audit Logs' => [
            'GET /api/audit/' => 'Get audit logs (admin/hr)',
            'GET /api/audit/?user_id={id}' => 'Get logs by user',
            'GET /api/audit/?action={action}' => 'Get logs by action',
            'GET /api/audit/?stats=true' => 'Get audit statistics',
            'POST /api/audit/' => 'Create manual audit log (admin only)'
        ],
        'Reports' => [
            'GET /api/reports/?type=dashboard' => 'Get dashboard statistics',
            'GET /api/reports/?type=employee-summary' => 'Get employee summary report',
            'GET /api/reports/?type=department-analysis' => 'Get department analysis',
            'GET /api/reports/?type=attendance-report' => 'Get attendance report',
            'GET /api/reports/?type=hiring-trends' => 'Get hiring trends report',
            'POST /api/reports/' => 'Generate custom report'
        ]
    ],
    'authentication' => [
        'type' => 'JWT Bearer Token',
        'header' => 'Authorization: Bearer {token}',
        'expiry' => '24 hours'
    ],
    'roles' => [
        'admin' => 'Full system access',
        'hr' => 'Employee and HR management',
        'employee' => 'Personal data access only'
    ],
    'demo_accounts' => [
        [
            'email' => 'admin@gov.ph',
            'password' => 'admin123',
            'role' => 'admin'
        ],
        [
            'email' => 'hr@gov.ph',
            'password' => 'hr123',
            'role' => 'hr'
        ],
        [
            'email' => 'employee@gov.ph',
            'password' => 'emp123',
            'role' => 'employee'
        ]
    ]
];

// Return API information
http_response_code(200);
echo json_encode($api_info, JSON_PRETTY_PRINT);
?>