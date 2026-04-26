#This for timing of the hospital which contains open & close timimgs
#This is where “closed hospitals are removed”
use ambulance_booking_db;

CREATE TABLE hospital_timings (
    timing_id INT AUTO_INCREMENT PRIMARY KEY,
    hospital_id INT,
    open_time TIME,
    close_time TIME,
    is_24x7 BOOLEAN,
    FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id)
);
INSERT INTO hospital_timings (hospital_id, open_time, close_time, is_24x7) VALUES
(1, NULL, NULL, 1),
(2, NULL, NULL, 1),
(3, NULL, NULL, 1),
(4, NULL, NULL, 1),
(5, NULL, NULL, 1);
select * from hospital_timings;

