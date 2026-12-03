CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO roles (name) VALUES
  ('Admin'),('Doctor'),('Nurse'),('Receptionist'),
  ('LabStaff'),('Pharmacist'),('Accountant');

INSERT INTO departments (name) VALUES
  ('General Medicine'),('Pediatrics'),('Surgery'),('Cardiology'),
  ('Orthopedics'),('Laboratory'),('Pharmacy'),('Administration');

INSERT INTO lab_tests (name, price) VALUES
  ('Full Blood Count', 1500),
  ('Blood Sugar (FBS)', 800),
  ('Lipid Profile', 2500),
  ('Urine Full Report', 600);

-- default admin: username "admin", password "Admin@123" (change after first login)
INSERT INTO users (username, password_hash, email, role_id)
VALUES ('admin',
        crypt('Admin@123', gen_salt('bf')),
        'admin@hms.local',
        (SELECT id FROM roles WHERE name = 'Admin'));