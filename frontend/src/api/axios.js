/**
 * Axios instance with the JWT attached to every request, and a response
 * interceptor that redirects to /login on 401 (expired/invalid session).
 *
 * NOTE on token storage: this demo stores the JWT in localStorage for
 * simplicity, which is readable by any JS on the page (XSS risk) - a
 * documented tradeoff. A production system should prefer an HttpOnly,
 * Secure, SameSite cookie issued by the backend so client-side JS can
 * never read the token directly.
 */
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
