import { get, post, put, del, upload, openPdf, downloadFile } from "./api";

export const list = (params) => get("/patients", params);
export const getOne = (id) => get(`/patients/${id}`);
export const create = (body) => post("/patients", body);
export const update = (id, body) => put(`/patients/${id}`, body);
export const remove = (id) => del(`/patients/${id}`);
export const history = (id) => get(`/patients/${id}/history`);
export const documents = (id) => get(`/patients/${id}/documents`);
export const uploadDocument = (id, file, docType) => {
  const fd = new FormData();
  fd.append("file", file);
  if (docType) fd.append("doc_type", docType);
  return upload(`/patients/${id}/documents`, fd);
};
export const downloadDocument = (doc) => downloadFile(`/patients/documents/${doc.id}/download`, doc.file_name);
export const removeDocument = (docId) => del(`/patients/documents/${docId}`);
export { openPdf };
