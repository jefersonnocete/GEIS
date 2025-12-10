<?php
include_once '../../config/cors.php';
include_once '../../config/database.php';
include_once '../../config/jwt.php';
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

// Only admin and HR can access audit logs
if (!in_array($decoded['role'], ['admin', 'hr'])) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Insufficient permissions']);
    exit();
}

$database = new Database();
$db = $database->getConnection();
$auditLog = new AuditLog($db);

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['user_id'])) {
            // Get logs by user
            $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
            $stmt = $auditLog->readByUser($_GET['user_id'], $limit);
            $logs = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $logs[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $logs]);
        } elseif (isset($_GET['action'])) {
            // Get logs by action
            $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
            $stmt = $auditLog->readByAction($_GET['action'], $limit);
            $logs = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $logs[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $logs]);
        } elseif (isset($_GET['stats'])) {
            // Get audit statistics
            $stats = $auditLog->getStatistics();
            echo json_encode(['success' => true, 'data' => $stats]);
        } else {
            // Get all logs
            $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 100;
            $stmt = $auditLog->read($limit);
            $logs = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $logs[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $logs]);
        }
        break;

    case 'POST':
        // Manual log entry (admin only)
        if ($decoded['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Admin access required']);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->action)) {
            $success = AuditLog::log(
                $db,
                $decoded['user_id'],
                $data->action,
                $data->table_name ?? 'manual',
                $data->record_id ?? null,
                $data->old_values ?? null,
                $data->new_values ?? null
            );
            
            if ($success) {
                echo json_encode(['success' => true, 'message' => 'Audit log created successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to create audit log']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Action is required']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
?>