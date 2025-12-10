<?php
include_once '../../config/cors.php';
include_once '../../config/jwt.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!empty($data->email) && !empty($data->password)) {
        
        // Mock authentication for demo - replace with actual database authentication
        $mockUsers = [
            [
                'id' => 1,
                'email' => 'admin@gov.ph',
                'password' => 'admin123',
                'role' => 'admin',
                'name' => 'System Administrator',
                'department' => 'IT Department',
                'position' => 'System Admin',
                'employee_id' => 'EMP001'
            ],
            [
                'id' => 2,
                'email' => 'hr@gov.ph',
                'password' => 'hr123',
                'role' => 'hr',
                'name' => 'HR Manager',
                'department' => 'Human Resources',
                'position' => 'HR Manager',
                'employee_id' => 'EMP002'
            ],
            [
                'id' => 3,
                'email' => 'employee@gov.ph',
                'password' => 'emp123',
                'role' => 'employee',
                'name' => 'John Doe',
                'department' => 'Finance Department',
                'position' => 'Accountant',
                'employee_id' => 'EMP003'
            ]
        ];
        
        $authenticatedUser = null;
        foreach ($mockUsers as $mockUser) {
            if ($mockUser['email'] === $data->email && $mockUser['password'] === $data->password) {
                $authenticatedUser = $mockUser;
                break;
            }
        }
        
        if ($authenticatedUser) {
            // Create JWT token
            $payload = [
                'iss' => 'geis-system',
                'aud' => 'geis-users',
                'iat' => time(),
                'exp' => time() + (24 * 60 * 60), // 24 hours
                'user_id' => $authenticatedUser['id'],
                'email' => $authenticatedUser['email'],
                'role' => $authenticatedUser['role']
            ];
            
            $jwt = JWT::encode($payload);
            
            // Log the login (commented out for demo without database)
            // AuditLog::log($db, $authenticatedUser['id'], 'LOGIN', 'users', $authenticatedUser['id']);
            
            unset($authenticatedUser['password']);
            
            http_response_code(200);
            echo json_encode([
                'success' => true,
                'message' => 'Login successful',
                'user' => $authenticatedUser,
                'token' => $jwt
            ]);
        } else {
            // Log failed login attempt (commented out for demo without database)
            // AuditLog::log($db, null, 'LOGIN_FAILED', 'users', null, null, ['email' => $data->email]);
            
            http_response_code(401);
            echo json_encode([
                'success' => false,
                'message' => 'Invalid credentials'
            ]);
        }
    } else {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Email and password are required'
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);
}
?>