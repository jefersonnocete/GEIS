<?php
include_once '../../config/cors.php';
include_once '../../config/jwt.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $headers = getallheaders();
    $token = isset($headers['Authorization']) ? $headers['Authorization'] : '';
    
    $decoded = JWT::validateToken($token);
    
    if ($decoded) {
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Token is valid',
            'user' => [
                'id' => $decoded['user_id'],
                'email' => $decoded['email'],
                'role' => $decoded['role']
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid or expired token'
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