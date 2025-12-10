<?php
class Employee {
    private $conn;
    private $table_name = "employees";

    public $id;
    public $employee_id;
    public $user_id;
    public $first_name;
    public $middle_name;
    public $last_name;
    public $email;
    public $phone;
    public $date_of_birth;
    public $gender;
    public $civil_status;
    public $address;
    public $city;
    public $province;
    public $zip_code;
    public $department_id;
    public $position;
    public $employment_type;
    public $start_date;
    public $salary;
    public $supervisor_id;
    public $status;
    public $emergency_contact_name;
    public $emergency_contact_relation;
    public $emergency_contact_phone;
    public $created_at;
    public $updated_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . " 
                  SET employee_id=:employee_id, user_id=:user_id, first_name=:first_name, 
                      middle_name=:middle_name, last_name=:last_name, email=:email, 
                      phone=:phone, date_of_birth=:date_of_birth, gender=:gender, 
                      civil_status=:civil_status, address=:address, city=:city, 
                      province=:province, zip_code=:zip_code, department_id=:department_id, 
                      position=:position, employment_type=:employment_type, 
                      start_date=:start_date, salary=:salary, supervisor_id=:supervisor_id, 
                      status=:status, emergency_contact_name=:emergency_contact_name, 
                      emergency_contact_relation=:emergency_contact_relation, 
                      emergency_contact_phone=:emergency_contact_phone";

        $stmt = $this->conn->prepare($query);

        // Sanitize inputs
        $this->employee_id = htmlspecialchars(strip_tags($this->employee_id));
        $this->first_name = htmlspecialchars(strip_tags($this->first_name));
        $this->last_name = htmlspecialchars(strip_tags($this->last_name));
        $this->email = htmlspecialchars(strip_tags($this->email));

        // Bind values
        $stmt->bindParam(":employee_id", $this->employee_id);
        $stmt->bindParam(":user_id", $this->user_id);
        $stmt->bindParam(":first_name", $this->first_name);
        $stmt->bindParam(":middle_name", $this->middle_name);
        $stmt->bindParam(":last_name", $this->last_name);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":phone", $this->phone);
        $stmt->bindParam(":date_of_birth", $this->date_of_birth);
        $stmt->bindParam(":gender", $this->gender);
        $stmt->bindParam(":civil_status", $this->civil_status);
        $stmt->bindParam(":address", $this->address);
        $stmt->bindParam(":city", $this->city);
        $stmt->bindParam(":province", $this->province);
        $stmt->bindParam(":zip_code", $this->zip_code);
        $stmt->bindParam(":department_id", $this->department_id);
        $stmt->bindParam(":position", $this->position);
        $stmt->bindParam(":employment_type", $this->employment_type);
        $stmt->bindParam(":start_date", $this->start_date);
        $stmt->bindParam(":salary", $this->salary);
        $stmt->bindParam(":supervisor_id", $this->supervisor_id);
        $stmt->bindParam(":status", $this->status);
        $stmt->bindParam(":emergency_contact_name", $this->emergency_contact_name);
        $stmt->bindParam(":emergency_contact_relation", $this->emergency_contact_relation);
        $stmt->bindParam(":emergency_contact_phone", $this->emergency_contact_phone);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }

        return false;
    }

    public function read() {
        $query = "SELECT e.*, d.name as department_name, 
                         CONCAT(s.first_name, ' ', s.last_name) as supervisor_name
                  FROM " . $this->table_name . " e
                  LEFT JOIN departments d ON e.department_id = d.id
                  LEFT JOIN employees s ON e.supervisor_id = s.id
                  ORDER BY e.created_at DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt;
    }

    public function readOne() {
        $query = "SELECT e.*, d.name as department_name, 
                         CONCAT(s.first_name, ' ', s.last_name) as supervisor_name
                  FROM " . $this->table_name . " e
                  LEFT JOIN departments d ON e.department_id = d.id
                  LEFT JOIN employees s ON e.supervisor_id = s.id
                  WHERE e.id = ? LIMIT 0,1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->id);
        $stmt->execute();

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($row) {
            $this->employee_id = $row['employee_id'];
            $this->first_name = $row['first_name'];
            $this->last_name = $row['last_name'];
            $this->email = $row['email'];
            $this->position = $row['position'];
            $this->status = $row['status'];
            // Set other properties as needed
            return true;
        }

        return false;
    }

    public function update() {
        $query = "UPDATE " . $this->table_name . " 
                  SET first_name=:first_name, middle_name=:middle_name, last_name=:last_name, 
                      email=:email, phone=:phone, address=:address, city=:city, 
                      province=:province, zip_code=:zip_code, position=:position, 
                      employment_type=:employment_type, salary=:salary, status=:status,
                      emergency_contact_name=:emergency_contact_name, 
                      emergency_contact_relation=:emergency_contact_relation, 
                      emergency_contact_phone=:emergency_contact_phone
                  WHERE id=:id";

        $stmt = $this->conn->prepare($query);

        // Sanitize
        $this->first_name = htmlspecialchars(strip_tags($this->first_name));
        $this->last_name = htmlspecialchars(strip_tags($this->last_name));
        $this->email = htmlspecialchars(strip_tags($this->email));

        // Bind values
        $stmt->bindParam(':first_name', $this->first_name);
        $stmt->bindParam(':middle_name', $this->middle_name);
        $stmt->bindParam(':last_name', $this->last_name);
        $stmt->bindParam(':email', $this->email);
        $stmt->bindParam(':phone', $this->phone);
        $stmt->bindParam(':address', $this->address);
        $stmt->bindParam(':city', $this->city);
        $stmt->bindParam(':province', $this->province);
        $stmt->bindParam(':zip_code', $this->zip_code);
        $stmt->bindParam(':position', $this->position);
        $stmt->bindParam(':employment_type', $this->employment_type);
        $stmt->bindParam(':salary', $this->salary);
        $stmt->bindParam(':status', $this->status);
        $stmt->bindParam(':emergency_contact_name', $this->emergency_contact_name);
        $stmt->bindParam(':emergency_contact_relation', $this->emergency_contact_relation);
        $stmt->bindParam(':emergency_contact_phone', $this->emergency_contact_phone);
        $stmt->bindParam(':id', $this->id);

        return $stmt->execute();
    }

    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->id);

        return $stmt->execute();
    }

    public function search($searchTerm) {
        $query = "SELECT e.*, d.name as department_name 
                  FROM " . $this->table_name . " e
                  LEFT JOIN departments d ON e.department_id = d.id
                  WHERE e.first_name LIKE ? OR e.last_name LIKE ? OR e.employee_id LIKE ? OR e.email LIKE ?
                  ORDER BY e.first_name, e.last_name";

        $stmt = $this->conn->prepare($query);
        $searchTerm = "%{$searchTerm}%";
        $stmt->bindParam(1, $searchTerm);
        $stmt->bindParam(2, $searchTerm);
        $stmt->bindParam(3, $searchTerm);
        $stmt->bindParam(4, $searchTerm);
        $stmt->execute();

        return $stmt;
    }

    public function getByDepartment($department_id) {
        $query = "SELECT e.*, d.name as department_name 
                  FROM " . $this->table_name . " e
                  LEFT JOIN departments d ON e.department_id = d.id
                  WHERE e.department_id = ?
                  ORDER BY e.first_name, e.last_name";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $department_id);
        $stmt->execute();

        return $stmt;
    }

    public function getStatistics() {
        $stats = [];
        
        // Total employees
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name;
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['total'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

        // Active employees
        $query = "SELECT COUNT(*) as active FROM " . $this->table_name . " WHERE status = 'active'";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['active'] = $stmt->fetch(PDO::FETCH_ASSOC)['active'];

        // On leave
        $query = "SELECT COUNT(*) as on_leave FROM " . $this->table_name . " WHERE status = 'on_leave'";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['on_leave'] = $stmt->fetch(PDO::FETCH_ASSOC)['on_leave'];

        // By department
        $query = "SELECT d.name, COUNT(e.id) as count 
                  FROM departments d 
                  LEFT JOIN " . $this->table_name . " e ON d.id = e.department_id 
                  GROUP BY d.id, d.name";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['by_department'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return $stats;
    }
}
?>