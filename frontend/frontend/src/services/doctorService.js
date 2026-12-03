import { get, post, put, del } from "./api";

export const list = (params) => get("/doctors", params);
export const getOne = (id) => get(`/doctors/${id}`);
export const create = (body) => post("/doctors", body);
export const update = (id, body) => put(`/doctors/${id}`, body);
export const remove = (id) => del(`/doctors/${id}`);
export const schedule = (id) => get(`/doctors/${id}/schedule`);
export const addSchedule = (id, body) => post(`/doctors/${id}/schedule`, body);
export const removeSchedule = (scheduleId) => del(`/doctors/schedule/${scheduleId}`);
export const availability = (id, date) => get(`/doctors/${id}/availability`, { date });
export const departments = () => get("/departments");
export const createDepartment = (body) => post("/departments", body);
export const updateDepartment = (id, body) => put(`/departments/${id}`, body);
export const removeDepartment = (id) => del(`/departments/${id}`);
