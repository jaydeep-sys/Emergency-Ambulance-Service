-- Driver Documents table for approval system
USE ambulance_booking_db;

CREATE TABLE IF NOT EXISTS driver_documents (
    document_id INT AUTO_INCREMENT PRIMARY KEY,
    driver_id INT,
    document_type ENUM('LICENSE', 'INSURANCE', 'ID_PROOF', 'VEHICLE_REGISTRATION') NOT NULL,
    file_path VARCHAR(255),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    admin_notes VARCHAR(500),
    verified_by INT,
    verified_at TIMESTAMP NULL,
    FOREIGN KEY (driver_id) REFERENCES drivers(driver_id) ON DELETE CASCADE
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    full_name VARCHAR(100),
    role ENUM('SUPER_ADMIN', 'MODERATOR') DEFAULT 'MODERATOR',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL
);

-- Alter drivers table to add approval status (if not already present)
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP NULL;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS approved_by INT NULL;

-- Insert default admin (username: admin, password: admin123)
INSERT INTO admins (username, password, email, full_name) VALUES ('admin', 'admin123', 'admin@ambulance.com', 'Administrator') ON DUPLICATE KEY UPDATE admin_id=admin_id;

-- Create approval history table
CREATE TABLE IF NOT EXISTS approval_history (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    driver_id INT,
    admin_id INT,
    action ENUM('APPROVED', 'REJECTED', 'PENDING_REVIEW') DEFAULT 'PENDING_REVIEW',
    reason VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (driver_id) REFERENCES drivers(driver_id) ON DELETE CASCADE,
    FOREIGN KEY (admin_id) REFERENCES admins(admin_id)
);

SELECT 'Driver Documents System Created Successfully' AS Status;
