import ticketsApi from "./ticketsApi"; // use ticketsApi not general api

export const getAgentQueue = () => ticketsApi.get("queue/");
export const getTicketDetail = (id) => ticketsApi.get(`${id}/`);
export const agentReply = (id, comment) => ticketsApi.post(`${id}/comment/`, { comment });
export const closeTicket = (id) => ticketsApi.post(`${id}/status/`, { status: "closed" });
