import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Loader from "../../components/common/Loader.jsx";
import Table from "../../components/common/Table.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import RevenueChart from "../../components/dashboard/RevenueChart.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import * as reportService from "../../services/reportService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { ACCESS } from "../../utils/constants.js";

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const { data: d, loading, error } = useFetch(() => reportService.dashboard(), []);

  if (loading) return <Loader />;
  if (error) return <div className="alert-box">{error}</div>;

  const alerts = d.pharmacy_alerts;
  const alertTotal = alerts.low_stock + alerts.expiring_soon + alerts.expired;

  return (
    <>
      <PageHeader title={`Welcome, ${user.username}`} subtitle="Today at a glance" />
      <div className="stats">
        <StatCard value={d.total_patients} label="Registered patients" />
        <StatCard value={d.todays_appointments} label="Appointments today" />
        <StatCard value={d.admitted_now} label="Inpatients now" />
        <StatCard value={d.pending_lab_requests} label="Open lab requests" />
        <StatCard value={formatCurrency(d.revenue_today)} label="Collected today" />
        <StatCard value={formatCurrency(d.revenue_month)} label="Collected this month" />
        <StatCard value={formatCurrency(d.outstanding_balance)} label="Unpaid balance" tone={d.outstanding_balance > 0 ? "warn" : ""} />
        <StatCard value={alertTotal} label="Pharmacy alerts" tone={alertTotal ? "danger" : ""} />
        <StatCard value={d.online_bookings_today} label="Booked online today" />
        <StatCard value={d.new_patient_messages} label="Unanswered patient messages" tone={d.new_patient_messages ? "warn" : ""} />
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-head"><h2>Collected, last 7 days</h2></div>
          <RevenueChart data={d.revenue_last_7_days} />
        </section>
        <section className="card">
          <div className="card-head">
            <h2>Today's appointments</h2>
            {hasRole(ACCESS.appointments) && <Link to="/appointments">View all</Link>}
          </div>
          <Table
            columns={[
              { header: "Time", key: "appointment_time", width: 70 },
              { header: "Patient", key: "patient_name" },
              { header: "Doctor", key: "doctor_name" },
              { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
            ]}
            rows={d.todays_appointment_list}
            empty="No appointments today"
          />
        </section>
      </div>

      {d.new_patient_messages > 0 && hasRole(ACCESS.messages) && (
        <section className="card">
          <div className="card-head"><h2>Patient messages</h2><Link to="/messages">Open</Link></div>
          <p style={{ margin: 0 }}>{d.new_patient_messages} patient message(s) are waiting for a reply.</p>
        </section>
      )}

      {alertTotal > 0 && (
        <section className="card">
          <div className="card-head"><h2>Pharmacy alerts</h2>{hasRole(ACCESS.alerts) && <Link to="/pharmacy/alerts">Review</Link>}</div>
          <p style={{ margin: 0 }}>
            {alerts.low_stock} low on stock, {alerts.expiring_soon} expiring within 30 days, {alerts.expired} expired.
          </p>
        </section>
      )}
    </>
  );
}
