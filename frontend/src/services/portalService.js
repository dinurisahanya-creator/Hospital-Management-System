import { get, post, put, openPdf } from "./api";

export const register = (body) => post("/portal/register", body);
export const profile = () => get("/portal/me");
export const updateProfile = (body) => put("/portal/me", body);
export const doctors = () => get("/portal/doctors");
export const availability = (id, date) => get(`/portal/doctors/${id}/availability`, { date });
export const appointments = () => get("/portal/appointments");
export const book = (body) => post("/portal/appointments", body);
export const cancel = (id) => put(`/portal/appointments/${id}/cancel`);
export const records = () => get("/portal/records");
export const bills = () => get("/portal/bills");
export const openInvoice = (id) => openPdf(`/portal/bills/${id}/invoice`);
export const messages = () => get("/portal/messages");
export const sendMessage = (body) => post("/portal/messages", body);
