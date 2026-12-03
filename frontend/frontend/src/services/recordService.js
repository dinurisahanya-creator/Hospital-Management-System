import { get, post, put, openPdf } from "./api";

export const list = (params) => get("/medical-records", params);
export const getOne = (id) => get(`/medical-records/${id}`);
export const create = (body) => post("/medical-records", body);
export const update = (id, body) => put(`/medical-records/${id}`, body);
export const addPrescription = (id, items) => post(`/medical-records/${id}/prescriptions`, { items });
export const openReport = (id) => openPdf(`/medical-records/${id}/report`);
