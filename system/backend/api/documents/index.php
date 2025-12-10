<?php
include_once '../../config/cors.php';
include_once '../../config/database.php';
include_once '../../config/jwt.php';
include_once '../../models/Document.php';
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
$document = new Document($db);

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single document
            $document->id = $_GET['id'];
            if ($document->readOne()) {
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'id' => $document->id,
                        'employee_id' => $document->employee_id,
                        'name' => $document->name,
                        'type' => $document->type,
                        'category' => $document->category,
                        'file_path' => $document->file_path,
                        'file_size' => $document->file_size,
                        'uploaded_at' => $document->uploaded_at
                    ]
                ]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Document not found']);
            }
        } elseif (isset($_GET['employee_id'])) {
            // Get documents by employee
            $stmt = $document->readByEmployee($_GET['employee_id']);
            $documents = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $documents[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $documents]);
        } elseif (isset($_GET['category'])) {
            // Get documents by category
            $stmt = $document->readByCategory($_GET['category']);
            $documents = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $documents[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $documents]);
        } elseif (isset($_GET['stats'])) {
            // Get document statistics
            $stats = $document->getStatistics();
            echo json_encode(['success' => true, 'data' => $stats]);
        } else {
            // Get all documents (admin/hr can see all, employees see only their own)
            if (in_array($decoded['role'], ['admin', 'hr'])) {
                $stmt = $document->read();
            } else {
                // For employees, get their documents only
                $employee_id = $decoded['user_id']; // This should be mapped properly
                $stmt = $document->readByEmployee($employee_id);
            }
            
            $documents = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $documents[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $documents]);
        }
        break;

    case 'POST':
        // Upload new document (admin/hr only for now)
        if (!in_array($decoded['role'], ['admin', 'hr'])) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Insufficient permissions']);
            exit();
        }
        
        // Handle file upload
        if (isset($_FILES['file']) && isset($_POST['employee_id']) && isset($_POST['category'])) {
            $upload_dir = '../../uploads/documents/';
            
            // Create directory if it doesn't exist
            if (!file_exists($upload_dir)) {
                mkdir($upload_dir, 0777, true);
            }
            
            $file = $_FILES['file'];
            $file_name = time() . '_' . basename($file['name']);
            $file_path = $upload_dir . $file_name;
            
            if (move_uploaded_file($file['tmp_name'], $file_path)) {
                $document->employee_id = $_POST['employee_id'];
                $document->name = $_POST['name'] ?? $file['name'];
                $document->type = pathinfo($file['name'], PATHINFO_EXTENSION);
                $document->category = $_POST['category'];
                $document->file_path = $file_path;
                $document->file_size = $file['size'];
                $document->uploaded_by = $decoded['user_id'];

                if ($document->create()) {
                    // Log the action
                    AuditLog::log($db, $decoded['user_id'], 'UPLOAD_DOCUMENT', 'documents', $document->id, null, [
                        'name' => $document->name,
                        'category' => $document->category,
                        'employee_id' => $document->employee_id
                    ]);
                    
                    http_response_code(201);
                    echo json_encode([
                        'success' => true,
                        'message' => 'Document uploaded successfully',
                        'id' => $document->id
                    ]);
                } else {
                    // Delete uploaded file if database insert failed
                    unlink($file_path);
                    http_response_code(500);
                    echo json_encode(['success' => false, 'message' => 'Failed to save document record']);
                }
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to upload file']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'File, employee_id, and category are required']);
        }
        break;

    case 'PUT':
        // Update document metadata (admin/hr only)
        if (!in_array($decoded['role'], ['admin', 'hr'])) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Insufficient permissions']);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            $document->id = $data->id;
            
            // Get old values for audit log
            $document->readOne();
            $old_values = [
                'name' => $document->name,
                'category' => $document->category
            ];
            
            // Update with new values
            $document->name = $data->name ?? $document->name;
            $document->category = $data->category ?? $document->category;

            if ($document->update()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'UPDATE_DOCUMENT', 'documents', $document->id, $old_values, $data);
                
                echo json_encode(['success' => true, 'message' => 'Document updated successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to update document']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Document ID is required']);
        }
        break;

    case 'DELETE':
        // Delete document (admin only)
        if ($decoded['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Admin access required']);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            $document->id = $data->id;
            $document->readOne();
            $file_path = $document->file_path;
            
            if ($document->delete()) {
                // Delete physical file
                if (file_exists($file_path)) {
                    unlink($file_path);
                }
                
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'DELETE_DOCUMENT', 'documents', $data->id);
                
                echo json_encode(['success' => true, 'message' => 'Document deleted successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to delete document']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Document ID is required']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
?>