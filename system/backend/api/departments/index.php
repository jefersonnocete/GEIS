<?php
include_once '../../config/cors.php';
include_once '../../config/database.php';
include_once '../../config/jwt.php';
include_once '../../models/Department.php';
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

$database = new Database();
$db = $database->getConnection();
$department = new Department($db);

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single department
            $department->id = $_GET['id'];
            if ($department->readOne()) {
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'id' => $department->id,
                        'name' => $department->name,
                        'description' => $department->description,
                        'head_id' => $department->head_id,
                        'created_at' => $department->created_at
                    ]
                ]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Department not found']);
            }
        } else {
            // Get all departments
            $stmt = $department->read();
            $departments = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $departments[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $departments]);
        }
        break;

    case 'POST':
        // Create new department (admin only)
        if ($decoded['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Admin access required']);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->name)) {
            $department->name = $data->name;
            $department->description = $data->description ?? '';
            $department->head_id = $data->head_id ?? null;

            if ($department->create()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'CREATE_DEPARTMENT', 'departments', $department->id, null, $data);
                
                http_response_code(201);
                echo json_encode([
                    'success' => true,
                    'message' => 'Department created successfully',
                    'id' => $department->id
                ]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to create department']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Department name is required']);
        }
        break;

    case 'PUT':
        // Update department (admin only)
        if ($decoded['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Admin access required']);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            $department->id = $data->id;
            
            // Get old values for audit log
            $department->readOne();
            $old_values = [
                'name' => $department->name,
                'description' => $department->description,
                'head_id' => $department->head_id
            ];
            
            // Update with new values
            $department->name = $data->name;
            $department->description = $data->description ?? '';
            $department->head_id = $data->head_id ?? null;

            if ($department->update()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'UPDATE_DEPARTMENT', 'departments', $department->id, $old_values, $data);
                
                echo json_encode(['success' => true, 'message' => 'Department updated successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to update department']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Department ID is required']);
        }
        break;

    case 'DELETE':
        // Delete department (admin only)
        if ($decoded['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Admin access required']);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            $department->id = $data->id;
            
            if ($department->delete()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'DELETE_DEPARTMENT', 'departments', $data->id);
                
                echo json_encode(['success' => true, 'message' => 'Department deleted successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to delete department']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Department ID is required']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
?>