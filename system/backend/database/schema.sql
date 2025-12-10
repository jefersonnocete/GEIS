-- Government Employee Information System Database Schema


-- Users table (for authentication)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'hr', 'employee') NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Employees table
CREATE TABLE employees (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    user_id INT,
    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('male', 'female'),
    civil_status ENUM('single', 'married', 'divorced', 'widowed'),
    address TEXT,
    city VARCHAR(100),
    province VARCHAR(100),
    zip_code VARCHAR(10),
    department_id INT,
    position VARCHAR(100),
    employment_type ENUM('regular', 'contractual', 'probationary', 'part-time'),
    start_date DATE,
    salary DECIMAL(10,2),
    supervisor_id INT,
    status ENUM('active', 'on_leave', 'inactive') DEFAULT 'active',
    emergency_contact_name VARCHAR(100),
    emergency_contact_relation VARCHAR(50),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (supervisor_id) REFERENCES employees(id)
);

-- Departments table
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    head_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (head_id) REFERENCES employees(id)
);

-- Add foreign key for department_id in employees table
ALTER TABLE employees ADD FOREIGN KEY (department_id) REFERENCES departments(id);

-- Documents table
CREATE TABLE documents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50),
    category ENUM('contracts', 'payroll', 'certificates', 'evaluations', 'forms'),
    file_path VARCHAR(500),
    file_size INT,
    uploaded_by INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- Requests table
CREATE TABLE requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT NOT NULL,
    type ENUM('leave', 'profile', 'document', 'other') NOT NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    reviewed_by INT,
    rejection_reason TEXT,
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
);

-- Audit logs table
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(50),
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Insert sample departments
INSERT INTO departments (name, description) VALUES
('Information Technology', 'IT Department responsible for system management'),
('Human Resources', 'HR Department managing employee relations'),
('Finance', 'Finance Department handling financial operations'),
('Operations', 'Operations Department managing daily operations'),
('Legal', 'Legal Department handling legal matters'),
('Administration', 'Administration Department for general admin tasks');

-- Insert sample users
INSERT INTO users (email, password_hash, role) VALUES
('admin@gov.ph', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('hr@gov.ph', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'hr'),
('employee@gov.ph', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee');

-- Insert sample employees
INSERT INTO employees (
    employee_id, user_id, first_name, last_name, email, phone, 
    department_id, position, employment_type, start_date, salary, status
) VALUES
('EMP001', 1, 'System', 'Administrator', 'admin@gov.ph', '+63 912 345 6789', 1, 'System Admin', 'regular', '2020-01-01', 60000.00, 'active'),
('EMP002', 2, 'HR', 'Manager', 'hr@gov.ph', '+63 917 234 5678', 2, 'HR Manager', 'regular', '2020-06-01', 55000.00, 'active'),
('EMP003', 3, 'John', 'Doe', 'employee@gov.ph', '+63 918 345 6789', 3, 'Accountant', 'regular', '2021-03-15', 45000.00, 'active');