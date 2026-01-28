import api from "./axios";

export const getMyLeaves = () => api.get("auth/leave-requests/");
export const createLeave = (data) => api.post("auth/leave-requests/", data);

// Admin APIs
export const getAllLeaves = () => api.get("admin/leaves/");
export const updateLeaveStatus = (id, status) => api.patch(`admin/leaves/${id}/status/`, { status });
