#This contians the ambulance driver information
use ambulance_booking_db;
CREATE TABLE drivers (
    driver_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100)not null,
    phone VARCHAR(15) UNIQUE,
    ambulance_number VARCHAR(20),
    ambulance_type ENUM(
        'NORMAL',
        'VENTILATOR',
        'ECG'

    ),
    is_verified BOOLEAN DEFAULT FALSE,
    status ENUM('ONLINE','OFFLINE') DEFAULT 'OFFLINE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
select * from drivers;
