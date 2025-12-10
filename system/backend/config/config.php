<?php
/**
 * GEIS Configuration File
 * Update these settings according to your environment
 */

// Database Configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'database');
define('DB_USER', 'root');
define('DB_PASS', '');

// JWT Configuration
define('JWT_SECRET', 'GEIS_SECRET_KEY_2024_GOVERNMENT_SYSTEM');
define('JWT_EXPIRY', 24 * 60 * 60); // 24 hours in seconds

// File Upload Configuration
define('UPLOAD_MAX_SIZE', 10 * 1024 * 1024); // 10MB
define('UPLOAD_ALLOWED_TYPES', ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png']);
define('UPLOAD_PATH', __DIR__ . '/../uploads/');

// API Configuration
define('API_VERSION', '1.0.0');
define('API_BASE_URL', 'http://localhost/geis/backend/api/');

// Frontend Configuration
define('FRONTEND_URL', 'http://localhost:5173');

// Security Configuration
define('ENABLE_RATE_LIMITING', false);
define('MAX_REQUESTS_PER_MINUTE', 60);

// Logging Configuration
define('ENABLE_LOGGING', true);
define('LOG_LEVEL', 'INFO'); // DEBUG, INFO, WARNING, ERROR
define('LOG_PATH', __DIR__ . '/../logs/');

// Email Configuration (for notifications)
define('SMTP_HOST', 'localhost');
define('SMTP_PORT', 587);
define('SMTP_USERNAME', '');
define('SMTP_PASSWORD', '');
define('SMTP_FROM_EMAIL', 'noreply@gov.ph');
define('SMTP_FROM_NAME', 'GEIS System');

// System Configuration
define('SYSTEM_NAME', 'Government Employee Information System');
define('SYSTEM_VERSION', '1.0.0');
define('SYSTEM_TIMEZONE', 'Asia/Manila');

// Pagination Configuration
define('DEFAULT_PAGE_SIZE', 20);
define('MAX_PAGE_SIZE', 100);

// Cache Configuration
define('ENABLE_CACHE', false);
define('CACHE_TTL', 3600); // 1 hour

// Development Configuration
define('DEBUG_MODE', true);
define('SHOW_ERRORS', true);

// Set timezone
date_default_timezone_set(SYSTEM_TIMEZONE);

// Error reporting
if (DEBUG_MODE) {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
} else {
    error_reporting(0);
    ini_set('display_errors', 0);
}

// Create necessary directories
$directories = [
    UPLOAD_PATH,
    UPLOAD_PATH . 'documents/',
    UPLOAD_PATH . 'profiles/',
    LOG_PATH
];

foreach ($directories as $dir) {
    if (!file_exists($dir)) {
        mkdir($dir, 0755, true);
    }
}
?>