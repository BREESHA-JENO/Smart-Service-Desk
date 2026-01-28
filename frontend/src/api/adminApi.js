import axios from "axios";

const adminApi = axios.create({
  baseURL: "http://localhost:8000/api/admin/",
  headers: {
    "Content-Type": "application/json",
  },
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const api = {
  ...adminApi,
  updateLeaveStatus: (id, status) => adminApi.patch(`/leaves/${id}/status/`, { status }),
  getStats: () => adminApi.get("/stats/"),
};

export default api;
