-- Patient portal (run once on an existing hms_db)

-- 1. New role for patient logins
INSERT INTO roles (name) VALUES ('Patient') ON CONFLICT (name) DO NOTHING;

-- 2. Link a patient file to the patient's own login
ALTER TABLE patients ADD COLUMN IF NOT EXISTS user_id INT UNIQUE REFERENCES users(id) ON DELETE SET NULL;

-- 3. Messages sent by patients to the hospital (staff reply from the admin side)
CREATE TABLE IF NOT EXISTS patient_messages (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  subject VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'New' CHECK (status IN ('New','Replied','Closed')),
  reply TEXT,
  replied_by INT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  replied_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_messages_status ON patient_messages (status);
CREATE INDEX IF NOT EXISTS idx_messages_patient ON patient_messages (patient_id);
