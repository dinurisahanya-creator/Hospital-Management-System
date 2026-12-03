import { get, post, put, del, openPdf } from "./api";

export const tests = () => get("/lab/tests");
export const createTest = (body) => post("/lab/tests", body);
export const updateTest = (id, body) => put(`/lab/tests/${id}`, body);
export const removeTest = (id) => del(`/lab/tests/${id}`);
export const requests = (params) => get("/lab/requests", params);
export const createRequest = (body) => post("/lab/requests", body);
export const collectSample = (id) => put(`/lab/requests/${id}/collect`);
export const enterResult = (id, result) => put(`/lab/requests/${id}/result`, { result });
export const openReport = (id) => openPdf(`/lab/requests/${id}/report`);
