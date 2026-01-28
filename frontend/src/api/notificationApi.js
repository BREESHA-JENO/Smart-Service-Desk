import api from "./axios";

export const getNotifications = () => api.get("auth/notifications/");
export const markNotificationRead = (id) => api.patch(`auth/notifications/${id}/mark-read/`);
export const markAllNotificationsRead = () => api.patch("auth/notifications/mark-all-read/");
