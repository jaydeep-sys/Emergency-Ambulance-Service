#This contain for booking table
use  ambulance_booking_db;
CREATE TABLE bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    driver_id INT,
    hospital_id INT,

    emergency_category ENUM(
		'Heart Attack & Cardiology',
		'Critical Emergency',
		'Road ACcident / Trauma',
		'Stroke / Neurology',
		'General Emergency',
        'NORMAL',
        'POISON'
    ),

    ambulance_type ENUM(
        'NORMAL',
        'VENTILATOR',
        'ECG'
       
    ),

    user_latitude DECIMAL(10,6),
    user_longitude DECIMAL(10,6),

    hospital_distance_km DECIMAL(6,2),
    price_per_km DECIMAL(6,2),
    total_price DECIMAL(8,2),

    status ENUM(
        'REQUESTED',
        'ASSIGNED',
        'ON_THE_WAY',
        'ARRIVED',
        'COMPLETED',
        'CANCELLED'
    ) DEFAULT 'REQUESTED',

    booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (driver_id) REFERENCES drivers(driver_id),
    FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id)
);
