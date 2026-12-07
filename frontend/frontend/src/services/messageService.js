import { get, put } from "./api";

export const list = (params) => get("/messages", params);
export const reply = (id, reply) => put(`/messages/${id}/reply`, { reply });
export const close = (id) => put(`/messages/${id}/close`);
