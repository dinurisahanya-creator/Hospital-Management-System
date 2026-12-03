import { get, post, put, del } from "./api";

export const medicines = (params) => get("/pharmacy/medicines", params);
export const createMedicine = (body) => post("/pharmacy/medicines", body);
export const updateMedicine = (id, body) => put(`/pharmacy/medicines/${id}`, body);
export const removeMedicine = (id) => del(`/pharmacy/medicines/${id}`);
export const adjustStock = (id, body) => post(`/pharmacy/medicines/${id}/stock`, body);
export const transactions = (id) => get(`/pharmacy/medicines/${id}/transactions`);
export const alerts = () => get("/pharmacy/alerts");
export const prescriptions = (params) => get("/pharmacy/prescriptions", params);
export const dispense = (id) => put(`/pharmacy/prescriptions/${id}/dispense`);
export const cancelPrescription = (id) => put(`/pharmacy/prescriptions/${id}/cancel`);
