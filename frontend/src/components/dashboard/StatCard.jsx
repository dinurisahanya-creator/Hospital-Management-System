import Icon from "../common/Icon.jsx";

// tone: teal (default), saffron, ok, info, danger
export default function StatCard({ value, label, tone = "teal", icon = "chart" }) {
  return (
    <div className={`stat tone-${tone || "teal"}`}>
      <span className="stat-icon"><Icon name={icon} size={20} /></span>
      <div><b>{value}</b><span>{label}</span></div>
    </div>
  );
}
