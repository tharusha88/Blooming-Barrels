<?php
// Writes every table, with its rows, as SQL that MySQL can import again
class Backup {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function write() {
        // One moment in time for every table, even if someone orders while this runs
        $this->db->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
        $this->db->exec('START TRANSACTION WITH CONSISTENT SNAPSHOT');
        echo "-- Blooming Barrels, " . date('Y-m-d H:i:s') . "\nSET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS = 0;\nSET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';\n\n";
        foreach ($this->db->query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'")->fetchAll(PDO::FETCH_NUM) as $row) {
            $this->writeTable($row[0]);
        }
        echo "SET FOREIGN_KEY_CHECKS = 1;\n-- End of backup\n";
        $this->db->exec('COMMIT');
    }

    private function writeTable($table) {
        $name = '`' . str_replace('`', '``', $table) . '`';
        $create = $this->db->query("SHOW CREATE TABLE $name")->fetch(PDO::FETCH_NUM)[1];
        echo "DROP TABLE IF EXISTS $name;\n$create;\n";
        $rows = $this->db->query("SELECT * FROM $name");
        while ($row = $rows->fetch(PDO::FETCH_ASSOC)) {
            $columns = implode(', ', array_map(function ($column) { return '`' . str_replace('`', '``', $column) . '`'; }, array_keys($row)));
            $values = implode(', ', array_map(function ($value) { return $value === null ? 'NULL' : $this->db->quote((string)$value); }, $row));
            echo "INSERT INTO $name ($columns) VALUES ($values);\n";
        }
        echo "\n";
    }
}
