import { Link } from "react-router-dom";
import Loader from "../../components/common/Loader.jsx";
import Table from "../../components/common/Table.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import Icon from "../../components/common/Icon.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import RevenueChart from "../../components/dashboard/RevenueChart.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import * as reportService from "../../services/reportService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { ACCESS, ROLES } from "../../utils/constants.js";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const { data: d, loading, error } = useFetch(() => reportService.dashboard(), []);

  if (loading) return <Loader />;
  if (error) return <div className="alert-box">{error}</div>;

  const a = d.pharmacy_alerts;
  const alertTotal = a.low_stock + a.expiring_soon + a.expired;

  // things that need someone's action today, shown only to the roles that can act on them
  const attention = [];
  if (d.new_patient_messages > 0 && hasRole(ACCESS.messages))
    attention.push({ icon: "chat", tone: "info", text: `${d.new_patient_messages} patient message(s) waiting for a reply`, to: "/messages", cta: "Reply" });
  if (alertTotal > 0 && hasRole(ACCESS.alerts))
    attention.push({ icon: "alert", tone: "danger", text: `Pharmacy: ${a.expired} expired, ${a.expiring_soon} expiring soon, ${a.low_stock} low on stock`, to: "/pharmacy/alerts", cta: "Review" });
  if (d.outstanding_balance > 0 && hasRole(ACCESS.billing))
    attention.push({ icon: "wallet", tone: "saffron", text: `${formatCurrency(d.outstanding_balance)} unpaid on open invoices`, to: "/billing", cta: "Open invoices" });

  const canBook = hasRole(ROLES.RECEPTIONIST);
  const parts = [d.todays_appointments === 0 ? "No appointments are booked for today" : `${d.todays_appointments} appointment(s) today`];
  if (d.admitted_now > 0) parts.push(`${d.admitted_now} patient(s) in the wards`);
  const summary = parts.join(", ") + ".";

  return (
    <>
      <section className="hero">
        <h1>{greeting()}, {user.username}</h1>
        <p>{summary}</p>
        <div className="hero-actions">
          {canBook && <Link className="btn btn-light" to="/appointments/new"><Icon name="calendar" /> Book appointment</Link>}
          {canBook && <Link className="btn btn-glass" to="/patients/new"><Icon name="plus" /> Register patient</Link>}
          {!canBook && hasRole(ACCESS.patients) && <Link className="btn btn-light" to="/patients"><Icon name="patients" /> Find a patient</Link>}
        </div>
        <svg className="hero-ecg" viewBox="0 0 600 120" aria-hidden="true">
          <path d="M0 70 H190 L212 70 L230 24 L254 104 L274 70 H360 L378 70 L394 48 L410 86 L428 70 H600" />
        </svg>
      </section>

      {attention.length > 0 && (
        <div className="attention">
          {attention.map((x) => (
            <div key={x.to} className={`attn tone-${x.tone}`}>
              <Icon name={x.icon} size={20} />
              <span>{x.text}</span>
              <Link className="btn btn-secondary btn-sm" to={x.to}>{x.cta}</Link>
            </div>
          ))}
        </div>
      )}

      <div className="stats">
        <StatCard icon="calendar" value={d.todays_appointments} label="Appointments today" />
        <StatCard icon="globe" tone="info" value={d.online_bookings_today} label="Booked online today" />
        <StatCard icon="bed" tone="ok" value={d.admitted_now} label="Inpatients now" />
        <StatCard icon="flask" tone="saffron" value={d.pending_lab_requests} label="Open lab requests" />
      </div>
      <div className="stats">
        <StatCard icon="wallet" tone="ok" value={formatCurrency(d.revenue_today)} label="Collected today" />
        <StatCard icon="chart" value={formatCurrency(d.revenue_month)} label="Collected this month" />
        <StatCard icon="invoice" tone={d.outstanding_balance > 0 ? "saffron" : "teal"} value={formatCurrency(d.outstanding_balance)} label="Unpaid balance" />
        <StatCard icon="patients" tone="info" value={d.total_patients} label="Registered patients" />
      </div>

      <div className="grid-2" style={{ marginTop: 18 }}>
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
    </>
  );
}
