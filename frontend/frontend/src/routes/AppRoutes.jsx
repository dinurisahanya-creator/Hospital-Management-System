import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute.jsx";
import MainLayout from "../components/layout/MainLayout.jsx";
import { ACCESS } from "../utils/constants.js";

import LoginPage from "../pages/auth/LoginPage.jsx";
import ChangePasswordPage from "../pages/auth/ChangePasswordPage.jsx";
import DashboardPage from "../pages/dashboard/DashboardPage.jsx";
import PatientListPage from "../pages/patients/PatientListPage.jsx";
import AddPatientPage from "../pages/patients/AddPatientPage.jsx";
import EditPatientPage from "../pages/patients/EditPatientPage.jsx";
import PatientDetailsPage from "../pages/patients/PatientDetailsPage.jsx";
import DoctorListPage from "../pages/doctors/DoctorListPage.jsx";
import DoctorSchedulePage from "../pages/doctors/DoctorSchedulePage.jsx";
import AppointmentListPage from "../pages/appointments/AppointmentListPage.jsx";
import BookAppointmentPage from "../pages/appointments/BookAppointmentPage.jsx";
import AppointmentCalendarPage from "../pages/appointments/AppointmentCalendarPage.jsx";
import AdmissionsPage from "../pages/admissions/AdmissionsPage.jsx";
import MedicalRecordPage from "../pages/records/MedicalRecordPage.jsx";
import PrescriptionPage from "../pages/records/PrescriptionPage.jsx";
import LabRequestsPage from "../pages/laboratory/LabRequestsPage.jsx";
import LabResultEntryPage from "../pages/laboratory/LabResultEntryPage.jsx";
import InventoryPage from "../pages/pharmacy/InventoryPage.jsx";
import PrescriptionProcessingPage from "../pages/pharmacy/PrescriptionProcessingPage.jsx";
import ExpiryAlertsPage from "../pages/pharmacy/ExpiryAlertsPage.jsx";
import BillingPage from "../pages/billing/BillingPage.jsx";
import InvoicePage from "../pages/billing/InvoicePage.jsx";
import PaymentPage from "../pages/billing/PaymentPage.jsx";
import EmployeeListPage from "../pages/staff/EmployeeListPage.jsx";
import AttendancePage from "../pages/staff/AttendancePage.jsx";
import LeavePage from "../pages/staff/LeavePage.jsx";
import ReportsPage from "../pages/reports/ReportsPage.jsx";
import UserManagementPage from "../pages/users/UserManagementPage.jsx";
import MessagesPage from "../pages/messages/MessagesPage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";
import PortalRoute from "./PortalRoute.jsx";
import PortalLayout from "../components/layout/PortalLayout.jsx";
import PortalLoginPage from "../pages/portal/PortalLoginPage.jsx";
import PortalRegisterPage from "../pages/portal/PortalRegisterPage.jsx";
import PortalAppointmentsPage from "../pages/portal/PortalAppointmentsPage.jsx";
import PortalBookPage from "../pages/portal/PortalBookPage.jsx";
import PortalRecordsPage from "../pages/portal/PortalRecordsPage.jsx";
import PortalBillsPage from "../pages/portal/PortalBillsPage.jsx";
import PortalMessagesPage from "../pages/portal/PortalMessagesPage.jsx";
import PortalProfilePage from "../pages/portal/PortalProfilePage.jsx";

// guarded("patients", <PatientListPage />) -> only roles listed in ACCESS.patients (and Admin) can open it
const guarded = (key, element) => <ProtectedRoute roles={ACCESS[key]}>{element}</ProtectedRoute>;

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* patient portal: separate sign-in, separate pages, patient accounts only */}
      <Route path="/portal/login" element={<PortalLoginPage />} />
      <Route path="/portal/register" element={<PortalRegisterPage />} />
      <Route path="/portal" element={<PortalRoute><PortalLayout /></PortalRoute>}>
        <Route index element={<PortalAppointmentsPage />} />
        <Route path="book" element={<PortalBookPage />} />
        <Route path="records" element={<PortalRecordsPage />} />
        <Route path="bills" element={<PortalBillsPage />} />
        <Route path="messages" element={<PortalMessagesPage />} />
        <Route path="profile" element={<PortalProfilePage />} />
        <Route path="*" element={<Navigate to="/portal" replace />} />
      </Route>
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="change-password" element={<ChangePasswordPage />} />

        <Route path="patients" element={guarded("patients", <PatientListPage />)} />
        <Route path="patients/new" element={guarded("patients", <AddPatientPage />)} />
        <Route path="patients/:id" element={guarded("patients", <PatientDetailsPage />)} />
        <Route path="patients/:id/edit" element={guarded("patients", <EditPatientPage />)} />

        <Route path="doctors" element={guarded("doctors", <DoctorListPage />)} />
        <Route path="doctors/:id/schedule" element={guarded("doctors", <DoctorSchedulePage />)} />

        <Route path="appointments" element={guarded("appointments", <AppointmentListPage />)} />
        <Route path="appointments/new" element={guarded("appointments", <BookAppointmentPage />)} />
        <Route path="appointments/calendar" element={guarded("appointments", <AppointmentCalendarPage />)} />
        <Route path="admissions" element={guarded("admissions", <AdmissionsPage />)} />
        <Route path="messages" element={guarded("messages", <MessagesPage />)} />

        <Route path="records" element={guarded("records", <MedicalRecordPage />)} />
        <Route path="records/prescriptions" element={guarded("prescriptions", <PrescriptionPage />)} />
        <Route path="laboratory" element={guarded("labRequests", <LabRequestsPage />)} />
        <Route path="laboratory/results" element={guarded("labResults", <LabResultEntryPage />)} />

        <Route path="pharmacy" element={guarded("inventory", <InventoryPage />)} />
        <Route path="pharmacy/dispensing" element={guarded("dispensing", <PrescriptionProcessingPage />)} />
        <Route path="pharmacy/alerts" element={guarded("alerts", <ExpiryAlertsPage />)} />

        <Route path="billing" element={guarded("billing", <BillingPage />)} />
        <Route path="billing/payments" element={guarded("billing", <PaymentPage />)} />
        <Route path="billing/:id" element={guarded("billing", <InvoicePage />)} />

        <Route path="staff" element={guarded("staff", <EmployeeListPage />)} />
        <Route path="staff/attendance" element={guarded("staff", <AttendancePage />)} />
        <Route path="staff/leave" element={guarded("staff", <LeavePage />)} />
        <Route path="users" element={guarded("users", <UserManagementPage />)} />
        <Route path="reports" element={guarded("reports", <ReportsPage />)} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
