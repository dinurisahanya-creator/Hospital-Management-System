import axios from "axios";

const rawApiBase = import.meta.env.VITE_API_URL?.trim();
const baseURL = rawApiBase
  ? `${rawApiBase.replace(/\/+$/, "").replace(/\/api$/, "")}/api`
  : "/api";

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("hms_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => {
    // sliding session: the server sends a fresh token on every request
    const fresh = res.headers["x-refreshed-token"];
    if (fresh) localStorage.setItem("hms_token", fresh);
    return res;
  },
  (err) => {
    const isLogin = err.config && err.config.url && err.config.url.includes("/auth/login");
    if (err.response && err.response.status === 401 && !isLogin) {
      localStorage.removeItem("hms_token");
      localStorage.removeItem("hms_user");
      const portal = window.location.pathname.startsWith("/portal");
      const target = portal ? "/portal/login" : "/login";
      if (window.location.pathname !== target) window.location.href = target;
    }
    return Promise.reject(err);
  }
);

export const get = (url, params) => api.get(url, { params }).then((r) => r.data);
export const post = (url, body) => api.post(url, body).then((r) => r.data);
export const put = (url, body) => api.put(url, body).then((r) => r.data);
export const del = (url) => api.delete(url).then((r) => r.data);
export const upload = (url, formData) => api.post(url, formData).then((r) => r.data);

export const getErrorMessage = (err) =>
  (err && err.response && err.response.data && err.response.data.message) || (err && err.message) || "Something went wrong";

// PDFs and downloads need the auth header, so they are fetched as blobs
export const openPdf = async (url) => {
  const r = await api.get(url, { responseType: "blob" });
  window.open(URL.createObjectURL(r.data), "_blank");
};

export const downloadFile = async (url, filename) => {
  const r = await api.get(url, { responseType: "blob" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(r.data);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
};

export default api;