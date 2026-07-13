import axios from "axios";

const raw = process.env.NEXT_PUBLIC_API_URL;
const baseURL = raw && raw !== "undefined" ? raw : "http://localhost:4000";

const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  if (config.baseURL && config.url) {
    console.log("[API]", config.method?.toUpperCase(), config.baseURL + config.url);
  }
  return config;
});

export default apiClient;
