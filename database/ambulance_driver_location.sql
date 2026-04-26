
#This contians the ambulance driver live location information
use ambulance_booking_db;
CREATE TABLE driver_locations (
    driver_id INT,
    latitude DECIMAL(10,6),
    longitude DECIMAL(10,6),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (driver_id) REFERENCES drivers(driver_id)
);
