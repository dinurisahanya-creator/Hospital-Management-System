# API summary

All routes are under `/api`. Send `Authorization: Bearer <token>`. Responses: `{ success, message, data, meta? }`.
Every response also carries `X-Refreshed-Token` (sliding session).

| Area | Endpoints | Roles |
|---|---|---|
| Auth | POST `/auth/login`, POST `/auth/logout`, GET `/auth/me`, POST `/auth/change-password` | all |
| Users | GET/POST `/users`, GET `/users/roles`, PUT `/users/:id`, PUT `/users/:id/password` | Admin |
| Patients | GET/POST `/patients`, GET/PUT/DELETE `/patients/:id`, GET `/patients/:id/history`, GET/POST `/patients/:id/documents`, GET `/patients/documents/:docId/download`, DELETE `/patients/documents/:docId` | Doctor, Nurse, Receptionist (+Accountant read) |
| Doctors | GET/POST `/doctors`, GET/PUT/DELETE `/doctors/:id`, GET/POST `/doctors/:id/schedule`, DELETE `/doctors/schedule/:id`, GET `/doctors/:id/availability?date=` | read: all, write: Admin |
| Departments | GET/POST `/departments`, PUT/DELETE `/departments/:id` | read: all, write: Admin |
| Appointments | GET/POST `/appointments`, GET `/appointments/calendar?month=YYYY-MM`, GET `/appointments/:id`, PUT `/:id/reschedule`, PUT `/:id/cancel`, PUT `/:id/status` | Receptionist (write), Doctor, Nurse, Accountant (read) |
| Admissions | GET/POST `/admissions`, GET `/admissions/:id`, PUT `/admissions/:id/discharge` | Doctor, Nurse, Receptionist |
| Medical records | GET/POST `/medical-records`, GET/PUT `/:id`, POST `/:id/prescriptions`, GET `/:id/report` (PDF) | Doctor (write), Nurse (read) |
| Laboratory | `/lab/tests` (CRUD), `/lab/requests` (list/create), PUT `/lab/requests/:id/collect`, PUT `/lab/requests/:id/result`, GET `/lab/requests/:id/report` (PDF) | Doctor, Nurse, LabStaff |
| Pharmacy | `/pharmacy/medicines` (CRUD), POST `/pharmacy/medicines/:id/stock`, GET `/pharmacy/alerts`, GET `/pharmacy/prescriptions`, PUT `/pharmacy/prescriptions/:id/dispense` or `/cancel` | Pharmacist (write), Doctor, Nurse (read) |
| Billing | GET `/billing`, POST `/billing/generate`, GET `/billing/:id`, POST `/billing/:id/items`, DELETE `/billing/:id/items/:itemId`, GET `/billing/:id/invoice` (PDF) | Accountant, Receptionist |
| Payments | GET/POST `/payments`, GET `/payments/:id/receipt` (PDF) | Accountant, Receptionist |
| Staff | `/staff/employees` (CRUD), GET/POST `/staff/attendance`, GET/POST `/staff/leaves`, PUT `/staff/leaves/:id/decision` | Admin |
| Reports | GET `/reports/patients|appointments|revenue|pharmacy|laboratory|staff|audit-logs?from=&to=` | by report |
| Dashboard | GET `/dashboard` | all |

Admin can use every endpoint.
