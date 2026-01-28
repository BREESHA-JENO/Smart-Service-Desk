import { useEffect, useState } from "react";
import api from "../api/axios";

export default function TicketChatComponent({ ticketId }) {
    const [ticket, setTicket] = useState(null);
    const [comments, setComments] = useState([]);
    const [reply, setReply] = useState("");
    const [ragSuggestions, setRagSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [canned, setCanned] = useState([]);

    const QUEUE_MAP = { 1: "HR", 2: "IT", 3: "Facilities", 4: "Others" };
    const PRIORITY_MAP = { 1: "High", 2: "Medium", 3: "Low" };

    useEffect(() => {
        // Fetch canned responses once
        api.get("/kb/canned/").then(res => setCanned(res.data)).catch(err => console.error(err));
    }, []);

    const fetchTicket = async () => {
        if (!ticketId) return;
        try {
            const res = await api.get(`/tickets/${ticketId}/`);
            setTicket(res.data);
            setComments(res.data.comments || []);
        } catch (err) {
            console.error("Fetch ticket error", err);
        }
    };

    // Fetch ticket when ID changes
    useEffect(() => {
        fetchTicket();
        setRagSuggestions([]); // Reset suggestions
    }, [ticketId]);

    // Auto-fetch RAG when ticket loads
    useEffect(() => {
        if (ticket && ticket.id === ticketId) {
            // Only fetch if not already fetched or logic needed
            // Actually we can leave it manual or auto
            // Let's keep it manual to save tokens or auto if user wants
            // The original code had it auto. Let's do auto for specific new tickets only? 
            // For now, let's call it manually via button to avoid spamming LLM on every view switch
            // Or keep original behavior:
            fetchSuggestions();
        }
    }, [ticket]);

    const sendReply = async () => {
        if (!reply.trim()) return;
        try {
            await api.post(`/tickets/${ticketId}/comment/`, { comment: reply });
            setReply("");
            fetchTicket();
        } catch (err) {
            alert("Failed to send reply");
        }
    };

    const fetchSuggestions = async () => {
        if (!ticket) return;
        setLoading(true);
        try {
            const res = await api.post("/rag/search/", { query: ticket.description });
            setRagSuggestions([res.data.answer]);
        } catch (err) {
            console.error("RAG search error:", err);
            // setRagSuggestions([]); 
        }
        setLoading(false);
    };

    const useSuggestion = (text) => {
        setReply(text);
    };

    const updateStatus = async (status) => {
        try {
            await api.patch(`/tickets/${ticketId}/status/`, { status });
            fetchTicket();
        } catch (err) {
            alert("Failed to update status");
        }
    };

    if (!ticketId) return <div style={{ padding: "20px", color: "#888" }}>Select a ticket to view details</div>;
    if (!ticket) return <div style={{ padding: "20px" }}>Loading ticket data...</div>;

    return (
        <div style={{ display: "flex", gap: "20px", height: "calc(100vh - 100px)", overflow: "hidden" }}>
            {/* LEFT – Chat Area */}
            <div style={{ flex: 2, display: "flex", flexDirection: "column", overflowY: "auto", paddingRight: "10px" }}>
                <div style={{ borderBottom: "1px solid #eee", paddingBottom: "10px", marginBottom: "10px" }}>
                    <h2 style={{ margin: "0 0 10px 0" }}>{ticket.subject}</h2>
                    <div style={{ fontSize: "0.9rem", color: "#555" }}>
                        <span style={{ marginRight: "10px" }}>queue: <b>{QUEUE_MAP[ticket.queue]}</b></span>
                        <span style={{ marginRight: "10px" }}>priority: <b>{PRIORITY_MAP[ticket.priority]}</b></span>
                        <span>status: <b>{ticket.status === 1 ? "Open" : "Closed"}</b></span>
                    </div>
                    <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
                        {ticket.status === 1 ? (
                            <button onClick={() => updateStatus(2)} style={btnStyle("green")}>Mark Resolved</button>
                        ) : (
                            <button onClick={() => updateStatus(1)} style={btnStyle("orange")}>Reopen Ticket</button>
                        )}
                    </div>
                </div>

                <div style={{ background: "#f9f9f9", padding: "15px", borderRadius: "8px", marginBottom: "20px", fontSize: "0.95rem" }}>
                    <strong>Description:</strong>
                    <p style={{ marginTop: "5px", color: "#333" }}>{ticket.description}</p>
                    <small style={{ color: "#777" }}>Reported by: {ticket.created_user_name} on {new Date(ticket.created_at).toLocaleString()}</small>
                </div>

                <div style={{ flex: 1, overflowY: "auto", marginBottom: "20px", border: "1px solid #eee", borderRadius: "8px", padding: "10px" }}>
                    {comments.length === 0 && <p style={{ textAlign: "center", color: "#ccc" }}>No comments yet.</p>}
                    {comments.map((c) => (
                        <div key={c.id} style={{
                            marginBottom: "10px",
                            padding: "10px",
                            borderRadius: "8px",
                            backgroundColor: c.user_name === "Agent" ? "#e3f2fd" : "#f1f1f1",
                            alignSelf: c.user_name === "Agent" ? "flex-end" : "flex-start",
                            maxWidth: "85%"
                        }}>
                            <div style={{ fontWeight: "bold", fontSize: "0.85rem", marginBottom: "3px" }}>{c.user_name}</div>
                            <div>{c.comment}</div>
                            <div style={{ fontSize: "0.75rem", color: "#888", marginTop: "5px", textAlign: "right" }}>
                                {new Date(c.created_at).toLocaleString()}
                            </div>
                        </div>
                    ))}
                </div>

                <div>
                    {ticket.status === 1 ? (
                        <>
                            {canned.length > 0 && (
                                <select
                                    style={{ width: "100%", padding: "8px", marginBottom: "10px", borderRadius: "4px", border: "1px solid #ddd" }}
                                    onChange={(e) => setReply(e.target.value)}
                                >
                                    <option value="">-- Insert Canned Response --</option>
                                    {canned.map((c) => (
                                        <option key={c.id} value={c.message}>{c.title}</option>
                                    ))}
                                </select>
                            )}
                            <textarea
                                rows="3"
                                style={{ width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ddd", fontFamily: "inherit" }}
                                value={reply}
                                onChange={(e) => setReply(e.target.value)}
                                placeholder="Type your reply here..."
                            />
                            <button onClick={sendReply} style={{ ...btnStyle("#2563eb"), marginTop: "10px", width: "100%" }}>Send Reply</button>
                        </>
                    ) : (
                        <div style={{ textAlign: "center", padding: "15px", background: "#f8f9fa", borderRadius: "6px", color: "#666", border: "1px solid #eee" }}>
                            🔒 Ticket is closed. <span style={{ color: "#2563eb", cursor: "pointer", fontWeight: "bold" }} onClick={() => updateStatus(1)}>Reopen</span> to reply.
                        </div>
                    )}
                </div>
            </div>

            {/* RIGHT – AI Assist */}
            <div style={{ flex: 1, borderLeft: "1px solid #eee", paddingLeft: "15px", overflowY: "auto" }}>
                <h4 style={{ display: "flex", alignItems: "center", gap: "5px", marginTop: 0 }}>
                    🤖 AI Knowledge Assist
                </h4>
                <button onClick={fetchSuggestions} style={{ ...btnStyle("#7c3aed"), fontSize: "0.8rem", padding: "5px 10px", width: "100%", marginBottom: "15px" }}>
                    {loading ? "Analyzing..." : "Refresh Suggestions"}
                </button>

                {ragSuggestions.length === 0 && !loading && (
                    <p style={{ fontSize: "0.85rem", color: "#888" }}>No suggestions available. Click refresh to analyze ticket description.</p>
                )}

                {ragSuggestions.map((s, i) => (
                    <div key={i} style={{ background: "#f8f9fa", padding: "10px", borderRadius: "6px", fontSize: "0.9rem", border: "1px solid #e9ecef" }}>
                        <div style={{ marginBottom: "10px", maxHeight: "300px", overflowY: "auto" }}>{s}</div>
                        <button
                            onClick={() => useSuggestion(s)}
                            style={{ background: "none", border: "1px solid #2563eb", color: "#2563eb", borderRadius: "4px", padding: "4px 8px", cursor: "pointer", fontSize: "0.8rem" }}
                        >
                            Insert to Reply
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

const btnStyle = (bg) => ({
    background: bg,
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "500"
});
