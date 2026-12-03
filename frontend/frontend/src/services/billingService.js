import { get, post, del, openPdf } from "./api";

export const list = (params) => get("/billing", params);
export const getOne = (id) => get(`/billing/${id}`);
export const generate = (body) => post("/billing/generate", body);
export const addItem = (id, body) => post(`/billing/${id}/items`, body);
export const removeItem = (id, itemId) => del(`/billing/${id}/items/${itemId}`);
export const openInvoice = (id) => openPdf(`/billing/${id}/invoice`);

export const payments = (params) => get("/payments", params);
export const pay = (body) => post("/payments", body);
export const openReceipt = (id) => openPdf(`/payments/${id}/receipt`);
