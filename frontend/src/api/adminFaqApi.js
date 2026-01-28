import axios from "axios";

const adminApi = axios.create({
  baseURL: "http://localhost:8000/api/kb/",
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default adminApi;
