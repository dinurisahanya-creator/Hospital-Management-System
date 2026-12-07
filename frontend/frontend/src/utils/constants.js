export const ROLES = {
  ADMIN: "Admin", DOCTOR: "Doctor", NURSE: "Nurse", RECEPTIONIST: "Receptionist",
  LAB: "LabStaff", PHARMACIST: "Pharmacist", ACCOUNTANT: "Accountant", PATIENT: "Patient",
};
const R = ROLES;

// Which roles may open which pages (Admin can open everything)
export const ACCESS = {
  patients: [R.DOCTOR, R.NURSE, R.RECEPTIONIST, R.ACCOUNTANT],
  doctors: [R.DOCTOR, R.NURSE, R.RECEPTIONIST],
  appointments: [R.DOCTOR, R.NURSE, R.RECEPTIONIST],
  admissions: [R.DOCTOR, R.NURSE, R.RECEPTIONIST],
  records: [R.DOCTOR, R.NURSE],
  prescriptions: [R.DOCTOR, R.NURSE],
  labRequests: [R.DOCTOR, R.NURSE, R.LAB],
  labResults: [R.LAB],
  inventory: [R.PHARMACIST, R.DOCTOR, R.NURSE],
  dispensing: [R.PHARMACIST],
  alerts: [R.PHARMACIST],
  billing: [R.ACCOUNTANT, R.RECEPTIONIST],
  staff: [],
  users: [],
  messages: [R.RECEPTIONIST],
  reports: [R.DOCTOR, R.RECEPTIONIST, R.ACCOUNTANT, R.LAB, R.PHARMACIST],
};

export const NAV = [
  { group: "Overview", items: [{ to: "/", label: "Dashboard", end: true }] },
  { group: "Patients", items: [
    { to: "/patients", label: "Patients", access: "patients" },
    { to: "/appointments", label: "Appointments", access: "appointments", end: true },
    { to: "/appointments/calendar", label: "Calendar", access: "appointments" },
    { to: "/admissions", label: "Admissions", access: "admissions" },
    { to: "/messages", label: "Patient messages", access: "messages" },
    { to: "/doctors", label: "Doctors", access: "doctors" },
  ] },
  { group: "Clinical", items: [
    { to: "/records", label: "Medical records", access: "records", end: true },
    { to: "/records/prescriptions", label: "Prescriptions", access: "prescriptions" },
    { to: "/laboratory", label: "Lab requests", access: "labRequests", end: true },
    { to: "/laboratory/results", label: "Lab results", access: "labResults" },
  ] },
  { group: "Pharmacy", items: [
    { to: "/pharmacy", label: "Inventory", access: "inventory", end: true },
    { to: "/pharmacy/dispensing", label: "Dispensing", access: "dispensing" },
    { to: "/pharmacy/alerts", label: "Stock alerts", access: "alerts" },
  ] },
  { group: "Finance", items: [
    { to: "/billing", label: "Invoices", access: "billing", end: true },
    { to: "/billing/payments", label: "Payments", access: "billing" },
  ] },
  { group: "Administration", items: [
    { to: "/staff", label: "Employees", access: "staff", end: true },
    { to: "/staff/attendance", label: "Attendance", access: "staff" },
    { to: "/staff/leave", label: "Leave", access: "staff" },
    { to: "/users", label: "User accounts", access: "users" },
    { to: "/reports", label: "Reports", access: "reports" },
  ] },
];

export const PAYMENT_METHODS = ["Cash", "Card", "Online", "Insurance"];
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
