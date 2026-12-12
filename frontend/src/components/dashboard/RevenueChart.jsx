import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "../../utils/formatCurrency.js";

export default function RevenueChart({ data = [] }) {
  const rows = data.map((d) => ({ ...d, label: d.day.slice(5) }));
  return (
    <div style={{ width: "100%", height: 250 }}>
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e1ebed" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#587078" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#587078" }} width={56} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: "#eef5f6" }} formatter={(v) => formatCurrency(v)} labelFormatter={(l) => `Date: ${l}`} />
          <Bar dataKey="total" name="Collected" fill="#0e7f8a" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
