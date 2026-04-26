#This contain the ambulance status 
use ambulance_booking_db;
CREATE TABLE booking_status (
    status_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT,
    status VARCHAR(50),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
);
