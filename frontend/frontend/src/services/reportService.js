import { get } from "./api";

export const dashboard = () => get("/dashboard");
export const report = (name, params) => get(`/reports/${name}`, params);
export const auditLogs = (params) => get("/reports/audit-logs", params);
