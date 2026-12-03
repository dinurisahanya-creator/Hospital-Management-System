INSERT INTO users (username, password_hash, email, role_id) VALUES
  ('dr.perera',     crypt('Doctor@123', gen_salt('bf')), 'perera@hms.local',     (SELECT id FROM roles WHERE name = 'Doctor')),
  ('dr.fernando',   crypt('Doctor@123', gen_salt('bf')), 'fernando@hms.local',   (SELECT id FROM roles WHERE name = 'Doctor')),
  ('dr.jayasinghe', crypt('Doctor@123', gen_salt('bf')), 'jayasinghe@hms.local', (SELECT id FROM roles WHERE name = 'Doctor'));

INSERT INTO doctors (user_id, full_name, specialization, license_no, department_id, phone, email, consultation_fee, status) VALUES
  ((SELECT id FROM users WHERE username = 'dr.perera'), 'Dr. Nimal Perera', 'General Physician', 'SLMC-10001', (SELECT id FROM departments WHERE name = 'General Medicine'), '0771234567', 'perera@hms.local', 2000, 'Active'),
  ((SELECT id FROM users WHERE username = 'dr.fernando'), 'Dr. Samantha Fernando', 'Pediatrician', 'SLMC-10002', (SELECT id FROM departments WHERE name = 'Pediatrics'), '0772345678', 'fernando@hms.local', 2500, 'Active'),
  ((SELECT id FROM users WHERE username = 'dr.jayasinghe'), 'Dr. Kasun Jayasinghe', 'Cardiologist', 'SLMC-10003', (SELECT id FROM departments WHERE name = 'Cardiology'), '0773456789', 'jayasinghe@hms.local', 3500, 'Active');

INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_minutes)
SELECT d.id, dow, '09:00', '13:00', 15 FROM doctors d CROSS JOIN generate_series(1, 5) AS dow
WHERE d.license_no IN ('SLMC-10001', 'SLMC-10003');

INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_minutes)
SELECT d.id, dow, '14:00', '18:00', 15 FROM doctors d CROSS JOIN generate_series(1, 5) AS dow
WHERE d.license_no = 'SLMC-10002';
