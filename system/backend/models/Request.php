<?php
class Request {
    private $conn;
    private $table_name = "requests";

    public $id;
    public $employee_id;
    public $type;
    public $subject;
    public $description;
    public $start_date;
    public $end_date;
    public $status;
    public $submitted_at;
    public $reviewed_at;
    public $reviewed_by;
    public $rejection_reason;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . " 
                  SET employee_id=:employee_id, type=:type, subject=:subject, 
                      description=:description, start_date=:start_date, end_date=:end_date, 
                      status=:status";

        $stmt = $this->conn->prepare($query);

        $this->subject = htmlspecialchars(strip_tags($this->subject));
        $this->description = htmlspecialchars(strip_tags($this->description));

        $stmt->bindParam(":employee_id", $this->employee_id);
        $stmt->bindParam(":type", $this->type);
        $stmt->bindParam(":subject", $this->subject);
        $stmt->bindParam(":description", $this->description);
        $stmt->bindParam(":start_date", $this->start_date);
        $stmt->bindParam(":end_date", $this->end_date);
        $stmt->bindParam(":status", $this->status);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }

        return false;
    }

    public function read() {
        $query = "SELECT r.*, CONCAT(e.first_name, ' ', e.last_name) as employee_name,
                         e.employee_id, e.position, d.name as department_name,
                         CONCAT(rev.first_name, ' ', rev.last_name) as reviewed_by_name
                  FROM " . $this->table_name . " r
                  LEFT JOIN employees e ON r.employee_id = e.id
                  LEFT JOIN departments d ON e.department_id = d.id
                  LEFT JOIN users u ON r.reviewed_by = u.id
                  LEFT JOIN employees rev ON u.id = rev.user_id
                  ORDER BY r.submitted_at DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt;
    }

    public function readByEmployee($employee_id) {
        $query = "SELECT r.*, CONCAT(rev.first_name, ' ', rev.last_name) as reviewed_by_name
                  FROM " . $this->table_name . " r
                  LEFT JOIN users u ON r.reviewed_by = u.id
                  LEFT JOIN employees rev ON u.id = rev.user_id
                  WHERE r.employee_id = ?
                  ORDER BY r.submitted_at DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $employee_id);
        $stmt->execute();

        return $stmt;
    }

    public function readOne() {
        $query = "SELECT r.*, CONCAT(e.first_name, ' ', e.last_name) as employee_name,
                         e.employee_id, e.position, d.name as department_name
                  FROM " . $this->table_name . " r
                  LEFT JOIN employees e ON r.employee_id = e.id
                  LEFT JOIN departments d ON e.department_id = d.id
                  WHERE r.id = ? LIMIT 0,1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->id);
        $stmt->execute();

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($row) {
            $this->employee_id = $row['employee_id'];
            $this->type = $row['type'];
            $this->subject = $row['subject'];
            $this->description = $row['description'];
            $this->status = $row['status'];
            $this->submitted_at = $row['submitted_at'];
            return true;
        }

        return false;
    }

    public function update() {
        $query = "UPDATE " . $this->table_name . " 
                  SET status=:status, reviewed_at=NOW(), reviewed_by=:reviewed_by, 
                      rejection_reason=:rejection_reason
                  WHERE id=:id";

        $stmt = $this->conn->prepare($query);

        $this->rejection_reason = htmlspecialchars(strip_tags($this->rejection_reason));

        $stmt->bindParam(':status', $this->status);
        $stmt->bindParam(':reviewed_by', $this->reviewed_by);
        $stmt->bindParam(':rejection_reason', $this->rejection_reason);
        $stmt->bindParam(':id', $this->id);

        return $stmt->execute();
    }

    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->id);

        return $stmt->execute();
    }

    public function getStatistics() {
        $stats = [];
        
        // Total requests
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name;
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['total'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

        // By status
        $query = "SELECT status, COUNT(*) as count FROM " . $this->table_name . " GROUP BY status";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['by_status'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // By type
        $query = "SELECT type, COUNT(*) as count FROM " . $this->table_name . " GROUP BY type";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['by_type'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return $stats;
    }
}
?>