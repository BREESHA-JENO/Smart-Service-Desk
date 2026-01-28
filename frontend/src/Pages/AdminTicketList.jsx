import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios"; // Use the generic axios instance
import Navbar from "../Elements/Navbar";

export default function AdminTicketList() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTickets = async () => {
            try {
                // Calls the same endpoint as getMyTickets, but as Admin, it should return all.
                // Assuming Backend TicketViewSet is configured to return all for Admin.
                const res = await api.get("tickets/");
                setTickets(res.data || []);
            } catch (err) {
                console.error("Error fetching tickets:", err);
                setError("Failed to fetch tickets.");
            } finally {
                setLoading(false);
            }
        };
        fetchTickets();
    }, []);

    const getPriorityColor = (p) => {
        switch (p) {
            case 1: return "#dc2626"; // High
            case 2: return "#d97706"; // Medium
            case 3: return "#16a34a"; // Low
            default: return "#6b7280";
        }
    };

    const getPriorityLabel = (p) => {
        switch (p) {
            case 1: return "High";
            case 2: return "Medium";
            case 3: return "Low";
            default: return "Unknown";
        }
    };

    const getStatusColor = (s) => {
        // 1=Open, 2=Closed
        return s === 1 ? "#2563eb" : "#16a34a";
    };

    const getStatusLabel = (s) => {
        return s === 1 ? "Open" : "Closed";
    };

    const getSLATimer = (ticket) => {
        if (ticket.status === 2) return <span style={{ color: "green" }}>Resolved</span>;

        const created = new Date(ticket.created_at);
        const now = new Date();

        // SLA Durations in ms
        let duration = 0;
        if (ticket.priority === 1) duration = 60 * 60 * 1000; // 60 mins
        else if (ticket.priority === 2) duration = 2 * 60 * 60 * 1000; // 120 mins
        else duration = 24 * 60 * 60 * 1000; // 1 day

        const deadline = new Date(created.getTime() + duration);
        const diff = deadline - now;

        if (diff < 0) return <span style={{ color: "red", fontWeight: "bold" }}>Breached</span>;

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return <span style={{ color: "#d97706" }}>{hours}h {minutes}m left</span>;
    };

    return (
        <div>
            <Navbar />
            <div style={{ padding: "2rem", background: "#f8f9fd", minHeight: "100vh" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
                    <h2 style={{ fontSize: "1.5rem", fontWeight: "600", color: "#1f2937" }}>All Tickets</h2>
                    <button
                        onClick={() => navigate(-1)}
                        style={{
                            padding: "0.5rem 1rem",
                            border: "1px solid #d1d5db",
                            background: "white",
                            borderRadius: "6px",
                            cursor: "pointer"
                        }}
                    >
                        Back
                    </button>
                </div>

                {loading ? (
                    <p>Loading tickets...</p>
                ) : error ? (
                    <p style={{ color: "red" }}>{error}</p>
                ) : tickets.length === 0 ? (
                    <div style={{ padding: "2rem", background: "white", borderRadius: "12px", textAlign: "center", color: "#6b7280" }}>
                        No tickets found.
                    </div>
                ) : (
                    <div style={{ background: "white", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)", overflow: "hidden" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                            <thead style={{ background: "#f3f4f6", borderBottom: "1px solid #e5e7eb" }}>
                                <tr>
                                    <th style={{ padding: "1rem", fontSize: "0.875rem", fontWeight: "600", color: "#4b5563" }}>ID</th>
                                    <th style={{ padding: "1rem", fontSize: "0.875rem", fontWeight: "600", color: "#4b5563" }}>Subject</th>
                                    <th style={{ padding: "1rem", fontSize: "0.875rem", fontWeight: "600", color: "#4b5563" }}>Priority</th>
                                    <th style={{ padding: "1rem", fontSize: "0.875rem", fontWeight: "600", color: "#4b5563" }}>Queue</th>
                                    <th style={{ padding: "1rem", fontSize: "0.875rem", fontWeight: "600", color: "#4b5563" }}>Status</th>
                                    <th style={{ padding: "1rem", fontSize: "0.875rem", fontWeight: "600", color: "#4b5563" }}>SLA</th>
                                    <th style={{ padding: "1rem", fontSize: "0.875rem", fontWeight: "600", color: "#4b5563" }}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tickets.map((t) => (
                                    <tr
                                        key={t.id}
                                        style={{ borderBottom: "1px solid #f3f4f6", cursor: "pointer", transition: "background 0.15s" }}
                                    // Note: Admin might not have a detail view for tickets yet, but we can try routing to a detail page if it exists
                                    // or just show data. For now, no click action unless we have a route.
                                    >
                                        <td style={{ padding: "1rem" }}>#{t.id}</td>
                                        <td style={{ padding: "1rem", fontWeight: "500", color: "#111827" }}>{t.title || t.subject}</td>
                                        <td style={{ padding: "1rem" }}>
                                            <span style={{
                                                padding: "2px 8px",
                                                borderRadius: "999px",
                                                background: `${getPriorityColor(t.priority)}20`,
                                                color: getPriorityColor(t.priority),
                                                fontSize: "0.75rem",
                                                fontWeight: "500"
                                            }}>
                                                {getPriorityLabel(t.priority)}
                                            </span>
                                        </td>
                                        <td style={{ padding: "1rem" }}>{t.queue || "General"}</td>
                                        <td style={{ padding: "1rem" }}>
                                            <span style={{
                                                padding: "2px 8px",
                                                borderRadius: "999px",
                                                background: `${getStatusColor(t.status)}20`,
                                                color: getStatusColor(t.status),
                                                fontSize: "0.75rem",
                                                fontWeight: "500"
                                            }}>
                                                {getStatusLabel(t.status)}
                                            </span>
                                        </td>
                                        <td style={{ padding: "1rem" }}>
                                            {getSLATimer(t)}
                                        </td>
                                        <td style={{ padding: "1rem", color: "#6b7280", fontSize: "0.875rem" }}>
                                            {new Date(t.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
