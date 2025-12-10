<?php
class Document {
    private $conn;
    private $table_name = "documents";

    public $id;
    public $employee_id;
    public $name;
    public $type;
    public $category;
    public $file_path;
    public $file_size;
    public $uploaded_by;
    public $uploaded_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . " 
                  SET employee_id=:employee_id, name=:name, type=:type, 
                      category=:category, file_path=:file_path, file_size=:file_size, 
                      uploaded_by=:uploaded_by";

        $stmt = $this->conn->prepare($query);

        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->file_path = htmlspecialchars(strip_tags($this->file_path));

        $stmt->bindParam(":employee_id", $this->employee_id);
        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":type", $this->type);
        $stmt->bindParam(":category", $this->category);
        $stmt->bindParam(":file_path", $this->file_path);
        $stmt->bindParam(":file_size", $this->file_size);
        $stmt->bindParam(":uploaded_by", $this->uploaded_by);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }

        return false;
    }

    public function read() {
        $query = "SELECT d.*, CONCAT(e.first_name, ' ', e.last_name) as employee_name,
                         e.employee_id, CONCAT(u.first_name, ' ', u.last_name) as uploaded_by_name
                  FROM " . $this->table_name . " d
                  LEFT JOIN employees e ON d.employee_id = e.id
                  LEFT JOIN users up ON d.uploaded_by = up.id
                  LEFT JOIN employees u ON up.id = u.user_id
                  ORDER BY d.uploaded_at DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt;
    }

    public function readByEmployee($employee_id) {
        $query = "SELECT d.*, CONCAT(u.first_name, ' ', u.last_name) as uploaded_by_name
                  FROM " . $this->table_name . " d
                  LEFT JOIN users up ON d.uploaded_by = up.id
                  LEFT JOIN employees u ON up.id = u.user_id
                  WHERE d.employee_id = ?
                  ORDER BY d.uploaded_at DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $employee_id);
        $stmt->execute();

        return $stmt;
    }

    public function readByCategory($category) {
        $query = "SELECT d.*, CONCAT(e.first_name, ' ', e.last_name) as employee_name,
                         e.employee_id
                  FROM " . $this->table_name . " d
                  LEFT JOIN employees e ON d.employee_id = e.id
                  WHERE d.category = ?
                  ORDER BY d.uploaded_at DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $category);
        $stmt->execute();

        return $stmt;
    }

    public function readOne() {
        $query = "SELECT d.*, CONCAT(e.first_name, ' ', e.last_name) as employee_name,
                         e.employee_id
                  FROM " . $this->table_name . " d
                  LEFT JOIN employees e ON d.employee_id = e.id
                  WHERE d.id = ? LIMIT 0,1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->id);
        $stmt->execute();

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($row) {
            $this->employee_id = $row['employee_id'];
            $this->name = $row['name'];
            $this->type = $row['type'];
            $this->category = $row['category'];
            $this->file_path = $row['file_path'];
            $this->file_size = $row['file_size'];
            $this->uploaded_at = $row['uploaded_at'];
            return true;
        }

        return false;
    }

    public function update() {
        $query = "UPDATE " . $this->table_name . " 
                  SET name=:name, category=:category 
                  WHERE id=:id";

        $stmt = $this->conn->prepare($query);

        $this->name = htmlspecialchars(strip_tags($this->name));

        $stmt->bindParam(':name', $this->name);
        $stmt->bindParam(':category', $this->category);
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
        
        // Total documents
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name;
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['total'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

        // By category
        $query = "SELECT category, COUNT(*) as count FROM " . $this->table_name . " GROUP BY category";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['by_category'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Total file size
        $query = "SELECT SUM(file_size) as total_size FROM " . $this->table_name;
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['total_size'] = $stmt->fetch(PDO::FETCH_ASSOC)['total_size'];

        return $stats;
    }
}
?>