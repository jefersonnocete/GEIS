<?php
include_once '../../config/cors.php';
include_once '../../config/database.php';
include_once '../../config/jwt.php';
include_once '../../models/Request.php';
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
$request = new Request($db);

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single request
            $request->id = $_GET['id'];
            if ($request->readOne()) {
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'id' => $request->id,
                        'employee_id' => $request->employee_id,
                        'type' => $request->type,
                        'subject' => $request->subject,
                        'description' => $request->description,
                        'status' => $request->status,
                        'submitted_at' => $request->submitted_at
                    ]
                ]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Request not found']);
            }
        } elseif (isset($_GET['employee_id'])) {
            // Get requests by employee
            $stmt = $request->readByEmployee($_GET['employee_id']);
            $requests = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $requests[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $requests]);
        } elseif (isset($_GET['stats'])) {
            // Get request statistics
            $stats = $request->getStatistics();
            echo json_encode(['success' => true, 'data' => $stats]);
        } else {
            // Get all requests (admin/hr can see all, employees see only their own)
            if (in_array($decoded['role'], ['admin', 'hr'])) {
                $stmt = $request->read();
            } else {
                // For employees, get their employee_id first (simplified for demo)
                $employee_id = $decoded['user_id']; // This should be mapped properly
                $stmt = $request->readByEmployee($employee_id);
            }
            
            $requests = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $requests[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $requests]);
        }
        break;

    case 'POST':
        // Create new request
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->type) && !empty($data->subject)) {
            // For demo, use user_id as employee_id (should be mapped properly)
            $request->employee_id = $decoded['user_id'];
            $request->type = $data->type;
            $request->subject = $data->subject;
            $request->description = $data->description ?? '';
            $request->start_date = $data->start_date ?? null;
            $request->end_date = $data->end_date ?? null;
            $request->status = 'pending';

            if ($request->create()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'CREATE_REQUEST', 'requests', $request->id, null, $data);
                
                http_response_code(201);
                echo json_encode([
                    'success' => true,
                    'message' => 'Request submitted successfully',
                    'id' => $request->id
                ]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to submit request']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Type and subject are required']);
        }
        break;

    case 'PUT':
        // Update request (approve/reject - admin/hr only)
        if (!in_array($decoded['role'], ['admin', 'hr'])) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Insufficient permissions']);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id) && !empty($data->status)) {
            $request->id = $data->id;
            
            // Get old values for audit log
            $request->readOne();
            $old_values = [
                'status' => $request->status
            ];
            
            // Update with new values
            $request->status = $data->status;
            $request->reviewed_by = $decoded['user_id'];
            $request->rejection_reason = $data->rejection_reason ?? '';

            if ($request->update()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'UPDATE_REQUEST', 'requests', $request->id, $old_values, $data);
                
                echo json_encode(['success' => true, 'message' => 'Request updated successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to update request']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Request ID and status are required']);
        }
        break;

    case 'DELETE':
        // Delete request (admin only or own requests)
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            $request->id = $data->id;
            $request->readOne();
            
            // Check permissions
            if ($decoded['role'] !== 'admin' && $request->employee_id != $decoded['user_id']) {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Insufficient permissions']);
                exit();
            }
            
            if ($request->delete()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'DELETE_REQUEST', 'requests', $data->id);
                
                echo json_encode(['success' => true, 'message' => 'Request deleted successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to delete request']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Request ID is required']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
?>