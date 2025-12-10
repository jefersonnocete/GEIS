<?php
include_once '../config/cors.php';

http_response_code(200);
echo json_encode([
    'success' => true,
    'message' => 'API is working',
    'timestamp' => date('Y-m-d H:i:s')
]);
?>