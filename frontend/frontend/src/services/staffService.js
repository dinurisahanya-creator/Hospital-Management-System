import { get, post, put, del } from "./api";

export const employees = (params) => get("/staff/employees", params);
export const createEmployee = (body) => post("/staff/employees", body);
export const updateEmployee = (id, body) => put(`/staff/employees/${id}`, body);
export const removeEmployee = (id) => del(`/staff/employees/${id}`);
export const attendance = (date) => get("/staff/attendance", { date });
export const markAttendance = (body) => post("/staff/attendance", body);
export const leaves = (params) => get("/staff/leaves", params);
export const createLeave = (body) => post("/staff/leaves", body);
export const decideLeave = (id, status) => put(`/staff/leaves/${id}/decision`, { status });
