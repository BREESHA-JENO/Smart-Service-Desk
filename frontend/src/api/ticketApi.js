import api from "./axios";

export const getMyTickets = () => api.get("tickets/");
export const getTicketDetail = (id) => api.get(`tickets/${id}/`);
export const addComment = (id, comment) => api.post(`tickets/${id}/comment/`, { comment });
export const createTicket = (data) => api.post("tickets/create/", data);
export const predictTicket = (description) => api.post("tickets/predict/", { description });
export const getAgentQueue = (params) => api.get("tickets/queue/", { params });
