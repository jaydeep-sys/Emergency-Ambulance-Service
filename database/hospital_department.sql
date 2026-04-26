#his contains the department 7 speciality of the hospital

CREATE TABLE hospital_departments (
    dept_id INT AUTO_INCREMENT PRIMARY KEY,
    hospital_id INT,
    department VARCHAR(100),
    FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id)
);

INSERT INTO hospital_departments (hospital_id, department) VALUES
(1, 'Heart Attack & Cardiology'),
(1, 'Critical Emergency'),
(1, 'Road ACcident / Trauma'),
(1, 'Stroke / Neurology'),
(1, " General Emergency");

INSERT INTO hospital_departments (hospital_id, department) VALUES
(4, 'Heart Attack & Cardiology'),
(4, 'Critical Emergency'),
(4, 'Road ACcident / Trauma'),
(4, 'Stroke / Neurology'),
(4, " General Emergency");

INSERT INTO hospital_departments (hospital_id, department) VALUES
(3, 'Stroke / Heart Attack '),
(3, 'Road ACcident / Trauma'),
(3, " General Emergency");

INSERT INTO hospital_departments (hospital_id, department) VALUES
(5, 'Stroke / Heart Attack '),
(5, " General Emergency");

INSERT INTO hospital_departments (hospital_id, department) VALUES
(2, 'Stroke / Heart Attack '),
(2, 'Road ACcident / Trauma'),
(2, " General Emergency");

select*from hospital_departments;

