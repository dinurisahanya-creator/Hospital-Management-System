import { get, post, put } from "./api";

export const list = (params) => get("/appointments", params);
export const calendar = (month, doctor_id) => get("/appointments/calendar", { month, doctor_id });
export const book = (body) => post("/appointments", body);
export const reschedule = (id, appointment_date, appointment_time) =>
  put(`/appointments/${id}/reschedule`, { appointment_date, appointment_time });
export const cancel = (id) => put(`/appointments/${id}/cancel`);
export const setStatus = (id, status) => put(`/appointments/${id}/status`, { status });

export const admissions = (params) => get("/admissions", params);
export const admit = (body) => post("/admissions", body);
export const discharge = (id) => put(`/admissions/${id}/discharge`);
