<?php
include_once '../../config/cors.php';
include_once '../../config/database.php';
include_once '../../config/jwt.php';
include_once '../../models/Employee.php';
include_once '../../models/Department.php';
include_once '../../models/Request.php';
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

// Only admin and HR can generate reports
if (!in_array($decoded['role'], ['admin', 'hr'])) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Insufficient permissions']);
    exit();
}

$database = new Database();
$db = $database->getConnection();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        $report_type = $_GET['type'] ?? 'dashboard';
        
        switch ($report_type) {
            case 'dashboard':
                // Dashboard statistics
                $employee = new Employee($db);
                $request = new Request($db);
                $document = new Document($db);
                $auditLog = new AuditLog($db);
                
                $data = [
                    'employees' => $employee->getStatistics(),
                    'requests' => $request->getStatistics(),
                    'documents' => $document->getStatistics(),
                    'audit' => $auditLog->getStatistics()
                ];
                
                echo json_encode(['success' => true, 'data' => $data]);
                break;
                
            case 'employee-summary':
                // Employee summary report
                $employee = new Employee($db);
                $stmt = $employee->read();
                $employees = [];
                while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    $employees[] = $row;
                }
                
                $stats = $employee->getStatistics();
                
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'employees' => $employees,
                        'statistics' => $stats,
                        'generated_at' => date('Y-m-d H:i:s'),
                        'generated_by' => $decoded['email']
                    ]
                ]);
                break;
                
            case 'department-analysis':
                // Department analysis report
                $department = new Department($db);
                $stmt = $department->read();
                $departments = [];
                while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    $departments[] = $row;
                }
                
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'departments' => $departments,
                        'generated_at' => date('Y-m-d H:i:s'),
                        'generated_by' => $decoded['email']
                    ]
                ]);
                break;
                
            case 'attendance-report':
                // Mock attendance data for demo
                $attendance_data = [
                    'total_working_days' => 22,
                    'average_attendance' => 95.5,
                    'employees_on_leave' => 12,
                    'late_arrivals' => 8,
                    'early_departures' => 3
                ];
                
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'attendance' => $attendance_data,
                        'generated_at' => date('Y-m-d H:i:s'),
                        'generated_by' => $decoded['email']
                    ]
                ]);
                break;
                
            case 'hiring-trends':
                // Mock hiring trends data
                $hiring_data = [
                    'monthly_hires' => [
                        ['month' => 'Jan', 'hires' => 18],
                        ['month' => 'Feb', 'hires' => 22],
                        ['month' => 'Mar', 'hires' => 15],
                        ['month' => 'Apr', 'hires' => 28],
                        ['month' => 'May', 'hires' => 23],
                        ['month' => 'Jun', 'hires' => 31]
                    ],
                    'total_hires_ytd' => 137,
                    'average_time_to_hire' => 21, // days
                    'top_hiring_departments' => [
                        ['department' => 'IT', 'hires' => 45],
                        ['department' => 'Operations', 'hires' => 38],
                        ['department' => 'Finance', 'hires' => 28],
                        ['department' => 'HR', 'hires' => 15],
                        ['department' => 'Legal', 'hires' => 11]
                    ]
                ];
                
                echo json_encode([
                    'success' => true,
                    'data' => [
                        'hiring_trends' => $hiring_data,
                        'generated_at' => date('Y-m-d H:i:s'),
                        'generated_by' => $decoded['email']
                    ]
                ]);
                break;
                
            default:
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Invalid report type']);
                break;
        }
        break;
        
    case 'POST':
        // Generate custom report
        $data = json_decode(file_get_contents("php://input"));
        
        if (!empty($data->report_type)) {
            // Log report generation
            AuditLog::log($db, $decoded['user_id'], 'GENERATE_REPORT', 'reports', null, null, [
                'report_type' => $data->report_type,
                'filters' => $data->filters ?? null
            ]);
            
            // For demo, return success
            echo json_encode([
                'success' => true,
                'message' => 'Report generation initiated',
                'report_id' => uniqid('RPT_'),
                'estimated_completion' => date('Y-m-d H:i:s', strtotime('+5 minutes'))
            ]);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Report type is required']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
?>