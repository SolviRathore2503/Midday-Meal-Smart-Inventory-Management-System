-- Drop tables if exist (safe, for clean start)
DROP TABLE IF EXISTS daily_usage;
DROP TABLE IF EXISTS inventory;
DROP TABLE IF EXISTS users;

-- Create Users Table (from User entity)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'STAFF') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Create Inventory Table (from Inventory entity)
CREATE TABLE inventory (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(255) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    unit VARCHAR(50) DEFAULT 'kg',
    expiry_date DATE,
    low_threshold INT NOT NULL DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Create Daily Usage Table (from DailyUsage entity)
CREATE TABLE daily_usage (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_id BIGINT NOT NULL,
    quantity_used INT NOT NULL,
    usage_date DATE DEFAULT (CURDATE()),
    staff_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES inventory(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Verify Creation
SHOW TABLES;
DESCRIBE users;
DESCRIBE inventory;
DESCRIBE daily_usage;
-- Insert Sample Users (login: admin/admin123)
INSERT INTO users (username, password, role) VALUES 
('admin', 'admin123', 'ADMIN'),
('staff', 'staffpass', 'STAFF');

-- Insert Sample Inventory (dashboard data: low-stock/expired alerts)
INSERT INTO inventory (item_name, quantity, unit, expiry_date, low_threshold) VALUES 
('Rice', 100, 'kg', '2025-12-31', 10),  -- Normal
('Wheat', 5, 'kg', '2025-11-01', 20),    -- Low stock (5 < 20)
('Milk', 50, 'liters', '2025-09-01', 5); -- Expired (before today)

-- Insert Sample Usage Log
INSERT INTO daily_usage (item_id, quantity_used, usage_date, staff_id) VALUES 
(1, 10, CURDATE(), 1);  -- 10kg Rice used by admin (ID=1)

-- Verify Data
SELECT * FROM users;
SELECT * FROM inventory;
SELECT * FROM daily_usage;