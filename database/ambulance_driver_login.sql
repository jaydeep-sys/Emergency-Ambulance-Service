#This for driver to login
use  ambulance_booking_db;
CREATE TABLE driver_otps (
    phone VARCHAR(15),
    otp VARCHAR(6),
    expires_at DATETIME
);
