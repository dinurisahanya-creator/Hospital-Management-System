const pad = (n) => String(n).padStart(2, "0");

const toISODate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => toISODate();

const addDays = (iso, n) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

const dayOfWeek = (iso) => new Date(iso + "T00:00:00").getDay(); // 0 = Sunday

const toMinutes = (t) => {
  const [h, m] = String(t).split(":");
  return Number(h) * 60 + Number(m);
};
const fromMinutes = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

const isPast = (date, time) => new Date(`${date}T${String(time).slice(0, 5)}:00`) < new Date();

const range = (from, to, defaultDays = 30) => ({
  from: from || addDays(today(), -defaultDays),
  to: to || today(),
});

module.exports = { toISODate, today, addDays, dayOfWeek, toMinutes, fromMinutes, isPast, range };
