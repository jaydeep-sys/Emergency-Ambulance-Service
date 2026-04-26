#This is for hospital table having there data
create database ambulance_booking_db;
use ambulance_booking_db;
CREATE TABLE hospitals (
    hospital_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) not null,
    city VARCHAR(100) not null,
    address VARCHAR(150)not null,
    latitude DECIMAL(12,12)not null,
    longitude DECIMAL(12,12) not null
);
ALTER TABLE hospitals
MODIFY latitude DECIMAL(10,6) NOT NULL,
MODIFY longitude DECIMAL(10,6) NOT NULL;


INSERT INTO hospitals (name, city, latitude, longitude) VALUES
('CritiCare Asia Multispeciality Hospital', 'Mumbai', 19.180307, 72.835626),
('Altiuz Multispecialty Hospital', 'Mumbai', 19.180499, 72.836059),
('Thunga Hospital', 'Mumbai', 19.195320, 72.846120),
('Riddhi Vinayak Critical Care & Cardiac Centre', 'Mumbai', 19.194020, 72.847364),
('Surana Hospital and Research Centre', 'Mumbai', 19.194020, 72.847364);

select * from hospitals;

	
			