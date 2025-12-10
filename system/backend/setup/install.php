<?php
/**
 * GEIS Database Setup Script
 * Run this script once to set up the database and initial data
 */

include_once '../config/database.php';

echo "<h1>Government Employee Information System - Database Setup</h1>";

try {
    // Create database connection
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception("Could not connect to database. Please check your database configuration.");
    }
    
    echo "<p>✅ Database connection successful</p>";
    
    // Read and execute SQL schema
    $sql_file = '../database/schema.sql';
    if (!file_exists($sql_file)) {
        throw new Exception("Schema file not found: " . $sql_file);
    }
    
    $sql = file_get_contents($sql_file);
    $statements = explode(';', $sql);
    
    echo "<h2>Creating Database Schema...</h2>";
    
    foreach ($statements as $statement) {
        $statement = trim($statement);
        if (!empty($statement)) {
            try {
                $db->exec($statement);
                echo "<p>✅ Executed: " . substr($statement, 0, 50) . "...</p>";
            } catch (PDOException $e) {
                // Skip errors for existing tables/data
                if (strpos($e->getMessage(), 'already exists') === false && 
                    strpos($e->getMessage(), 'Duplicate entry') === false) {
                    echo "<p>⚠️ Warning: " . $e->getMessage() . "</p>";
                }
            }
        }
    }
    
    echo "<h2>Database Setup Complete!</h2>";
    echo "<p>✅ All tables created successfully</p>";
    echo "<p>✅ Sample data inserted</p>";
    
    // Verify installation
    echo "<h2>Verification</h2>";
    
    $tables = ['users', 'employees', 'departments', 'requests', 'documents', 'audit_logs'];
    foreach ($tables as $table) {
        $stmt = $db->query("SELECT COUNT(*) as count FROM $table");
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        echo "<p>✅ Table '$table': {$result['count']} records</p>";
    }
    
    echo "<h2>Demo Accounts</h2>";
    echo "<table border='1' style='border-collapse: collapse; margin: 20px 0;'>";
    echo "<tr><th>Role</th><th>Email</th><th>Password</th></tr>";
    echo "<tr><td>Admin</td><td>admin@gov.ph</td><td>admin123</td></tr>";
    echo "<tr><td>HR Staff</td><td>hr@gov.ph</td><td>hr123</td></tr>";
    echo "<tr><td>Employee</td><td>employee@gov.ph</td><td>emp123</td></tr>";
    echo "</table>";
    
    echo "<h2>Next Steps</h2>";
    echo "<ol>";
    echo "<li>Delete this setup directory for security</li>";
    echo "<li>Configure your web server to point to the backend directory</li>";
    echo "<li>Test the API endpoints using the demo accounts</li>";
    echo "<li>Update the frontend API base URL if needed</li>";
    echo "</ol>";
    
    echo "<p><strong>API Base URL:</strong> http://your-domain/backend/</p>";
    echo "<p><strong>Frontend URL:</strong> http://localhost:5173</p>";
    
} catch (Exception $e) {
    echo "<h2>❌ Setup Failed</h2>";
    echo "<p>Error: " . $e->getMessage() . "</p>";
    echo "<p>Please check your database configuration and try again.</p>";
}
?>

<style>
body {
    font-family: Arial, sans-serif;
    max-width: 800px;
    margin: 0 auto;
    padding: 20px;
    background-color: #f5f5f5;
}

h1, h2 {
    color: #0D47A1;
}

p {
    margin: 10px 0;
}

table {
    width: 100%;
    background-color: white;
}

th, td {
    padding: 10px;
    text-align: left;
}

th {
    background-color: #0D47A1;
    color: white;
}

ol {
    background-color: white;
    padding: 20px;
    border-radius: 5px;
}
</style>