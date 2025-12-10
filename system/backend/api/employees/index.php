<?php
include_once '../../config/cors.php';
include_once '../../config/database.php';
include_once '../../config/jwt.php';
include_once '../../models/Employee.php';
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

// Check if user has permission (admin or hr)
if (!in_array($decoded['role'], ['admin', 'hr'])) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Insufficient permissions']);
    exit();
}

$database = new Database();
$db = $database->getConnection();
$employee = new Employee($db);

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single employee
            $employee->id = $_GET['id'];
            if ($employee->readOne()) {
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'id' => $employee->id,
                        'employee_id' => $employee->employee_id,
                        'first_name' => $employee->first_name,
                        'last_name' => $employee->last_name,
                        'email' => $employee->email,
                        'position' => $employee->position,
                        'status' => $employee->status
                    ]
                ]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Employee not found']);
            }
        } elseif (isset($_GET['search'])) {
            // Search employees
            $stmt = $employee->search($_GET['search']);
            $employees = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $employees[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $employees]);
        } elseif (isset($_GET['department'])) {
            // Get employees by department
            $stmt = $employee->getByDepartment($_GET['department']);
            $employees = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $employees[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $employees]);
        } elseif (isset($_GET['stats'])) {
            // Get employee statistics
            $stats = $employee->getStatistics();
            echo json_encode(['success' => true, 'data' => $stats]);
        } else {
            // Get all employees
            $stmt = $employee->read();
            $employees = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $employees[] = $row;
            }
            echo json_encode(['success' => true, 'data' => $employees]);
        }
        break;

    case 'POST':
        // Create new employee
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->first_name) && !empty($data->last_name) && !empty($data->email)) {
            $employee->employee_id = $data->employee_id;
            $employee->first_name = $data->first_name;
            $employee->middle_name = $data->middle_name ?? '';
            $employee->last_name = $data->last_name;
            $employee->email = $data->email;
            $employee->phone = $data->phone ?? '';
            $employee->date_of_birth = $data->date_of_birth ?? null;
            $employee->gender = $data->gender ?? '';
            $employee->civil_status = $data->civil_status ?? '';
            $employee->address = $data->address ?? '';
            $employee->city = $data->city ?? '';
            $employee->province = $data->province ?? '';
            $employee->zip_code = $data->zip_code ?? '';
            $employee->department_id = $data->department_id ?? null;
            $employee->position = $data->position ?? '';
            $employee->employment_type = $data->employment_type ?? 'regular';
            $employee->start_date = $data->start_date ?? date('Y-m-d');
            $employee->salary = $data->salary ?? 0;
            $employee->supervisor_id = $data->supervisor_id ?? null;
            $employee->status = $data->status ?? 'active';
            $employee->emergency_contact_name = $data->emergency_contact_name ?? '';
            $employee->emergency_contact_relation = $data->emergency_contact_relation ?? '';
            $employee->emergency_contact_phone = $data->emergency_contact_phone ?? '';

            if ($employee->create()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'CREATE_EMPLOYEE', 'employees', $employee->id, null, $data);
                
                http_response_code(201);
                echo json_encode([
                    'success' => true,
                    'message' => 'Employee created successfully',
                    'id' => $employee->id
                ]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to create employee']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Missing required fields']);
        }
        break;

    case 'PUT':
        // Update employee
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            $employee->id = $data->id;
            
            // Get old values for audit log
            $employee->readOne();
            $old_values = [
                'first_name' => $employee->first_name,
                'last_name' => $employee->last_name,
                'email' => $employee->email,
                'position' => $employee->position,
                'status' => $employee->status
            ];
            
            // Update with new values
            $employee->first_name = $data->first_name;
            $employee->middle_name = $data->middle_name ?? '';
            $employee->last_name = $data->last_name;
            $employee->email = $data->email;
            $employee->phone = $data->phone ?? '';
            $employee->address = $data->address ?? '';
            $employee->city = $data->city ?? '';
            $employee->province = $data->province ?? '';
            $employee->zip_code = $data->zip_code ?? '';
            $employee->position = $data->position ?? '';
            $employee->employment_type = $data->employment_type ?? 'regular';
            $employee->salary = $data->salary ?? 0;
            $employee->status = $data->status ?? 'active';
            $employee->emergency_contact_name = $data->emergency_contact_name ?? '';
            $employee->emergency_contact_relation = $data->emergency_contact_relation ?? '';
            $employee->emergency_contact_phone = $data->emergency_contact_phone ?? '';

            if ($employee->update()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'UPDATE_EMPLOYEE', 'employees', $employee->id, $old_values, $data);
                
                echo json_encode(['success' => true, 'message' => 'Employee updated successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to update employee']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Employee ID is required']);
        }
        break;

    case 'DELETE':
        // Delete employee (admin only)
        if ($decoded['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Admin access required']);
            exit();
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->id)) {
            $employee->id = $data->id;
            
            if ($employee->delete()) {
                // Log the action
                AuditLog::log($db, $decoded['user_id'], 'DELETE_EMPLOYEE', 'employees', $data->id);
                
                echo json_encode(['success' => true, 'message' => 'Employee deleted successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to delete employee']);
            }
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Employee ID is required']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
?>