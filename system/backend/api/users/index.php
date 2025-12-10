<?php
include_once '../../config/cors.php';
include_once '../../config/database.php';
include_once '../../config/jwt.php';
include_once '../../models/User.php';
include_once '../../models/AuditLog.php';

// Get JWT token from header
$headers = getallheaders();
$token = isset($headers['Authorization']) ? $headers['Authorization'] : '';
$decoded = JWT::validateToken($token);

if (!$decoded) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

// Only admin can manage users
if ($decoded['role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Admin access required']);
    exit();
}

$database = new Database();
$db = $database->getConnection();
$user = new User($db);

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single user
            $user->id = $_GET['id'];
            if ($user->readOne()) {
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'id' => $user->id,
                        'email' => $user->email,
                        'role' => $user->role,
                        'status' => $user->status,
                        'created_at' => $user->created_at
                    ]
                ]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'User not found']);
            }
        } else {
            // Get all users
            $stmt = $user->read();
            $users = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $users[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $users]);
        }
        break;

    case 'POST':
        // Create new user
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->email) && !empty($data->password) && !empty($data->role)) {
            $user->email = $data->email;
            $user->password_hash = $data->password; // Will be hashed in the model
            $user->role = $data->role;
            $user->status = $data->status ?? 'active';

            if ($user->create()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'CREATE_USER', 'users', $user->id, null, [
                    'email' => $data->email,
                    'role' => $data->role
                ]);
                
                http_response_code(201);
                echo json_encode([
                    'success' => true,
                    'message' => 'User created successfully',
                    'id' => $user->id
                ]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to create user']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Email, password, and role are required']);
        }
        break;

    case 'PUT':
        // Update user
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            $user->id = $data->id;
            
            // Get old values for audit log
            $user->readOne();
            $old_values = [
                'email' => $user->email,
                'role' => $user->role,
                'status' => $user->status
            ];
            
            // Update with new values
            $user->email = $data->email ?? $user->email;
            $user->role = $data->role ?? $user->role;
            $user->status = $data->status ?? $user->status;

            if ($user->update()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'UPDATE_USER', 'users', $user->id, $old_values, $data);
                
                echo json_encode(['success' => true, 'message' => 'User updated successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to update user']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'User ID is required']);
        }
        break;

    case 'DELETE':
        // Delete user
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            // Prevent admin from deleting themselves
            if ($data->id == $decoded['user_id']) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Cannot delete your own account']);
                exit();
            }
            
            $user->id = $data->id;
            
            if ($user->delete()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'DELETE_USER', 'users', $data->id);
                
                echo json_encode(['success' => true, 'message' => 'User deleted successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to delete user']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'User ID is required']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
?>