-- =========================================================
-- HMS Schema (PostgreSQL) - 23 tables
-- =========================================================

-- ---------- USERS & ROLES ----------
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(30) UNIQUE NOT NULL
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(100) UNIQUE,
  role_id INT NOT NULL REFERENCES roles(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- DEPARTMENTS, STAFF, DOCTORS ----------
CREATE TABLE departments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  employee_no VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  nic VARCHAR(20),
  phone VARCHAR(20),
  email VARCHAR(100),
  address TEXT,
  department_id INT REFERENCES departments(id),
  designation VARCHAR(80),
  hire_date DATE,
  status VARCHAR(15) NOT NULL DEFAULT 'Active'
    CHECK (status IN ('Active','Inactive','On Leave')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE doctors (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  full_name VARCHAR(100) NOT NULL,
  specialization VARCHAR(100),
  license_no VARCHAR(50) UNIQUE,
  department_id INT REFERENCES departments(id),
  phone VARCHAR(20),
  email VARCHAR(100),
  consultation_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(15) NOT NULL DEFAULT 'Active'
    CHECK (status IN ('Active','Inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE doctor_schedules (
  id SERIAL PRIMARY KEY,
  doctor_id INT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0 = Sunday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_minutes SMALLINT NOT NULL DEFAULT 15,
  CHECK (end_time > start_time)
);

-- ---------- PATIENTS ----------
CREATE TABLE patients (
  id SERIAL PRIMARY KEY,
  patient_no VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(10) CHECK (gender IN ('Male','Female','Other')),
  nic VARCHAR(20),
  phone VARCHAR(20),
  email VARCHAR(100),
  address TEXT,
  blood_group VARCHAR(5),
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE patient_documents (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  doc_type VARCHAR(50),
  uploaded_by INT REFERENCES users(id),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- APPOINTMENTS & ADMISSIONS ----------
CREATE TABLE appointments (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id),
  doctor_id INT NOT NULL REFERENCES doctors(id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status VARCHAR(15) NOT NULL DEFAULT 'Scheduled'
    CHECK (status IN ('Scheduled','Completed','Cancelled','No-Show')),
  reason TEXT,
  created_by INT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- one active booking per doctor per time slot
CREATE UNIQUE INDEX uq_doctor_slot
  ON appointments (doctor_id, appointment_date, appointment_time)
  WHERE status IN ('Scheduled','Completed');

CREATE TABLE admissions (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id),
  doctor_id INT REFERENCES doctors(id),
  department_id INT REFERENCES departments(id),
  ward VARCHAR(50),
  bed_no VARCHAR(20),
  reason TEXT,
  admit_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  discharge_date TIMESTAMPTZ,
  daily_charge NUMERIC(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(15) NOT NULL DEFAULT 'Admitted'
    CHECK (status IN ('Admitted','Discharged'))
);

-- ---------- MEDICAL RECORDS ----------
CREATE TABLE medical_records (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id),
  doctor_id INT NOT NULL REFERENCES doctors(id),
  appointment_id INT REFERENCES appointments(id),
  admission_id INT REFERENCES admissions(id),
  diagnosis TEXT,
  treatment TEXT,
  notes TEXT,
  visit_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- PHARMACY ----------
CREATE TABLE medicines (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  generic_name VARCHAR(100),
  category VARCHAR(50),
  batch_no VARCHAR(50),
  supplier VARCHAR(100),
  unit_price NUMERIC(10,2) NOT NULL DEFAULT 0,
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  reorder_level INT NOT NULL DEFAULT 10,
  expiry_date DATE
);

CREATE TABLE prescriptions (
  id SERIAL PRIMARY KEY,
  medical_record_id INT NOT NULL REFERENCES medical_records(id) ON DELETE CASCADE,
  status VARCHAR(15) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending','Dispensed','Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  dispensed_by INT REFERENCES users(id),
  dispensed_at TIMESTAMPTZ
);

CREATE TABLE prescription_items (
  id SERIAL PRIMARY KEY,
  prescription_id INT NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  medicine_id INT NOT NULL REFERENCES medicines(id),
  dosage VARCHAR(50),
  frequency VARCHAR(50),
  duration_days INT,
  quantity INT NOT NULL CHECK (quantity > 0)
);

CREATE TABLE stock_transactions (
  id SERIAL PRIMARY KEY,
  medicine_id INT NOT NULL REFERENCES medicines(id),
  type VARCHAR(10) NOT NULL CHECK (type IN ('IN','OUT','ADJUST')),
  quantity INT NOT NULL,
  reference VARCHAR(100),
  created_by INT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- LABORATORY ----------
CREATE TABLE lab_tests (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE lab_requests (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id),
  doctor_id INT NOT NULL REFERENCES doctors(id),
  test_id INT NOT NULL REFERENCES lab_tests(id),
  medical_record_id INT REFERENCES medical_records(id),
  status VARCHAR(20) NOT NULL DEFAULT 'Requested'
    CHECK (status IN ('Requested','Sample Collected','Completed')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sample_collected_at TIMESTAMPTZ,
  result TEXT,
  result_entered_by INT REFERENCES users(id),
  result_date TIMESTAMPTZ
);

-- ---------- BILLING & PAYMENTS ----------
CREATE TABLE bills (
  id SERIAL PRIMARY KEY,
  bill_no VARCHAR(20) UNIQUE NOT NULL,
  patient_id INT NOT NULL REFERENCES patients(id),
  appointment_id INT REFERENCES appointments(id),
  admission_id INT REFERENCES admissions(id),
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  status VARCHAR(10) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending','Partial','Paid')),
  created_by INT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE bill_items (
  id SERIAL PRIMARY KEY,
  bill_id INT NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
  item_type VARCHAR(15) NOT NULL
    CHECK (item_type IN ('Consultation','Laboratory','Pharmacy','Admission')),
  description VARCHAR(200) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  reference_id INT  -- id of the lab request / prescription item / admission / appointment
);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  receipt_no VARCHAR(20) UNIQUE NOT NULL,
  bill_id INT NOT NULL REFERENCES bills(id),
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  method VARCHAR(10) NOT NULL CHECK (method IN ('Cash','Card','Online','Insurance')),
  received_by INT REFERENCES users(id),
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- STAFF ATTENDANCE & LEAVE ----------
CREATE TABLE attendance (
  id SERIAL PRIMARY KEY,
  employee_id INT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  check_in TIME,
  check_out TIME,
  status VARCHAR(10) NOT NULL DEFAULT 'Present'
    CHECK (status IN ('Present','Absent','Late','Half Day')),
  UNIQUE (employee_id, attendance_date)
);

CREATE TABLE leave_records (
  id SERIAL PRIMARY KEY,
  employee_id INT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type VARCHAR(30) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status VARCHAR(10) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending','Approved','Rejected')),
  approved_by INT REFERENCES users(id),
  CHECK (end_date >= start_date)
);

-- ---------- AUDIT LOG ----------
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL,
  entity VARCHAR(200),
  entity_id INT,
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- INDEXES ----------
CREATE INDEX idx_patients_name ON patients (full_name);
CREATE INDEX idx_patients_phone ON patients (phone);
CREATE INDEX idx_patients_nic ON patients (nic);
CREATE INDEX idx_appt_date ON appointments (appointment_date);
CREATE INDEX idx_appt_patient ON appointments (patient_id);
CREATE INDEX idx_records_patient ON medical_records (patient_id);
CREATE INDEX idx_lab_status ON lab_requests (status);
CREATE INDEX idx_medicine_expiry ON medicines (expiry_date);
CREATE INDEX idx_bills_patient ON bills (patient_id);
CREATE INDEX idx_audit_user_time ON audit_logs (user_id, created_at);