import axios from "axios";

const authApi = axios.create({
  baseURL: "http://localhost:8000/api/auth/",
  headers: {
    "Content-Type": "application/json",
  },
});

authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");  
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// API calls
export const login = (data) => authApi.post("login/", data);
export const register = (data) => authApi.post("register/", data);

// Optional helper function to handle login and store tokens
export const handleLogin = async (username, password) => {
  const res = await login({ username, password });
  localStorage.setItem("access", res.data.access);
  localStorage.setItem("refresh", res.data.refresh);
  return res;
};

export default authApi;
