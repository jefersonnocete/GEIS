<?php
class AuditLog {
    private $conn;
    private $table_name = "audit_logs";

    public $id;
    public $user_id;
    public $action;
    public $table_name_affected;
    public $record_id;
    public $old_values;
    public $new_values;
    public $ip_address;
    public $user_agent;
    public $created_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . " 
                  SET user_id=:user_id, action=:action, table_name=:table_name, 
                      record_id=:record_id, old_values=:old_values, new_values=:new_values, 
                      ip_address=:ip_address, user_agent=:user_agent";

        $stmt = $this->conn->prepare($query);

        $this->action = htmlspecialchars(strip_tags($this->action));
        $this->table_name_affected = htmlspecialchars(strip_tags($this->table_name_affected));

        $stmt->bindParam(":user_id", $this->user_id);
        $stmt->bindParam(":action", $this->action);
        $stmt->bindParam(":table_name", $this->table_name_affected);
        $stmt->bindParam(":record_id", $this->record_id);
        $stmt->bindParam(":old_values", $this->old_values);
        $stmt->bindParam(":new_values", $this->new_values);
        $stmt->bindParam(":ip_address", $this->ip_address);
        $stmt->bindParam(":user_agent", $this->user_agent);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }

        return false;
    }

    public function read($limit = 100) {
        $query = "SELECT a.*, CONCAT(e.first_name, ' ', e.last_name) as user_name, u.email
                  FROM " . $this->table_name . " a
                  LEFT JOIN users u ON a.user_id = u.id
                  LEFT JOIN employees e ON u.id = e.user_id
                  ORDER BY a.created_at DESC
                  LIMIT ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt;
    }

    public function readByUser($user_id, $limit = 50) {
        $query = "SELECT * FROM " . $this->table_name . " 
                  WHERE user_id = ? 
                  ORDER BY created_at DESC 
                  LIMIT ?";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $user_id);
        $stmt->bindParam(2, $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt;
    }

    public function readByAction($action, $limit = 50) {
        $query = "SELECT a.*, CONCAT(e.first_name, ' ', e.last_name) as user_name, u.email
                  FROM " . $this->table_name . " a
                  LEFT JOIN users u ON a.user_id = u.id
                  LEFT JOIN employees e ON u.id = e.user_id
                  WHERE a.action = ?
                  ORDER BY a.created_at DESC
                  LIMIT ?";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $action);
        $stmt->bindParam(2, $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt;
    }

    public function getStatistics() {
        $stats = [];
        
        // Total logs
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name;
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['total'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

        // By action
        $query = "SELECT action, COUNT(*) as count FROM " . $this->table_name . " GROUP BY action ORDER BY count DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['by_action'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Recent activity (last 24 hours)
        $query = "SELECT COUNT(*) as recent FROM " . $this->table_name . " WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['recent_24h'] = $stmt->fetch(PDO::FETCH_ASSOC)['recent'];

        // Most active users
        $query = "SELECT u.email, CONCAT(e.first_name, ' ', e.last_name) as name, COUNT(a.id) as activity_count
                  FROM " . $this->table_name . " a
                  LEFT JOIN users u ON a.user_id = u.id
                  LEFT JOIN employees e ON u.id = e.user_id
                  GROUP BY a.user_id
                  ORDER BY activity_count DESC
                  LIMIT 10";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $stats['most_active_users'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return $stats;
    }

    public static function log($db, $user_id, $action, $table_name, $record_id = null, $old_values = null, $new_values = null) {
        $audit = new self($db);
        $audit->user_id = $user_id;
        $audit->action = $action;
        $audit->table_name_affected = $table_name;
        $audit->record_id = $record_id;
        $audit->old_values = $old_values ? json_encode($old_values) : null;
        $audit->new_values = $new_values ? json_encode($new_values) : null;
        $audit->ip_address = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $audit->user_agent = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
        
        return $audit->create();
    }
}
?>