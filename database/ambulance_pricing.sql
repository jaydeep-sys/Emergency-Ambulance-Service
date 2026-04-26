#This contains ambulance pricing on base of the type
use ambulance_booking_db;
CREATE TABLE ambulance_pricing (
    ambulance_type ENUM(
        'NORMAL',
        'VENTILATOR',
        'ECG',
        'NURSE',
        'ALS'
    ) PRIMARY KEY,
    price_per_km DECIMAL(6,2)
);
