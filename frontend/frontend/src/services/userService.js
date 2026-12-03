import { get, post, put } from "./api";

export const list = () => get("/users");
export const roles = () => get("/users/roles");
export const create = (body) => post("/users", body);
export const update = (id, body) => put(`/users/${id}`, body);
export const resetPassword = (id, password) => put(`/users/${id}/password`, { password });
