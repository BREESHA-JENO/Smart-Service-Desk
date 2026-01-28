import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

export default function AgentTicketChat() {
  const { id } = useParams();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [reply, setReply] = useState("");
  const [ragSuggestions, setRagSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const QUEUE_MAP = { 1: "HR", 2: "IT", 3: "Facilities", 4: "Others" };
  const PRIORITY_MAP = { 1: "High", 2: "Medium", 3: "Low" };

  const [canned, setCanned] = useState([]);

  useEffect(() => {
    api.get("/kb/canned/").then(res => setCanned(res.data));
  }, []);


  // Load ticket + comments
  const fetchTicket = async () => {
    const res = await api.get(`/tickets/${id}/`);
    setTicket(res.data);
    setComments(res.data.comments || []);
  };

  useEffect(() => {
    fetchTicket();
  }, [id]);

  // Auto-fetch RAG suggestions when ticket loads
  useEffect(() => {
    if (ticket) {
      fetchSuggestions();
    }
  }, [ticket]);

  // Send agent reply
  const sendReply = async () => {
    if (!reply.trim()) return;

    await api.post(`/tickets/${id}/comment/`, { comment: reply });
    setReply("");
    fetchTicket();
  };

  // Fetch RAG suggestions
  const fetchSuggestions = async () => {
    if (!ticket) return;
    setLoading(true);
    try {
      const res = await api.post("/rag/search/", { query: ticket.description });
      setRagSuggestions([res.data.answer]);
    } catch (err) {
      console.error("RAG search error:", err);
      setRagSuggestions([]);
    }
    setLoading(false);
  };

  // Use suggestion in reply box
  const useSuggestion = (text) => {
    setReply(text);
  };

  // Update ticket status
  const updateStatus = async (status) => {
    await api.patch(`/tickets/${id}/status/`, { status });
    fetchTicket();
  };

  if (!ticket) return <p>Loading ticket...</p>;

  return (
    <div style={{ padding: "20px", display: "flex", gap: "20px" }}>
      {/* LEFT – Chat */}
      <div style={{ width: "65%" }}>
        <h2>{ticket.subject}</h2>
        <p>
          <b>Queue:</b> {QUEUE_MAP[ticket.queue]} |{" "}
          <b>Priority:</b> {PRIORITY_MAP[ticket.priority]} |{" "}
          <b>Status:</b> {ticket.status === 1 ? "Open" : "Closed"}
        </p>

        <hr />

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          {ticket.status === 1 ? (
            <button
              onClick={() => updateStatus(2)}
              style={{ background: "green", color: "white", padding: "10px", border: "none", cursor: "pointer" }}
            >
              Mark as Resolved (Close Ticket)
            </button>
          ) : (
            <button
              onClick={() => updateStatus(1)}
              style={{ background: "orange", color: "white", padding: "10px", border: "none", cursor: "pointer" }}
            >
              Reopen Ticket
            </button>
          )}
        </div>

        <div style={{ background: "#fafafa", padding: "10px", borderRadius: "5px" }}>
          <p><b>Created by:</b> {ticket.created_user_name}</p>
          <p><b>Description:</b> {ticket.description}</p>
        </div>


        {/* Comments */}
        <div style={{ minHeight: "300px" }}>
          {comments.map((c) => (
            <div key={c.id}
              style={{
                marginBottom: "10px",
                padding: "8px",
                background: c.user_name === "Agent" ? "#e8f5e9" : "#f5f5f5",
                borderRadius: "5px",
              }}
            >

              <b>{c.user_name}</b>
              <p>{c.comment}</p>
              <small>{new Date(c.created_at).toLocaleString()}</small>
            </div>
          ))}
        </div>

        {/* Canned Responses */}
        {canned.length > 0 && (
          <select
            style={{ width: "100%", marginBottom: "8px" }}
            onChange={(e) => setReply(e.target.value)}
          >
            <option value="">Insert canned response</option>
            {canned.map((c) => (
              <option key={c.id} value={c.message}>
                {c.title}
              </option>
            ))}
          </select>
        )}


        {/* Reply Box */}
        <textarea
          rows="4"
          style={{ width: "100%" }}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Type your reply..."
        />
        <button onClick={sendReply} style={{ marginTop: "5px" }}>
          Send Reply
        </button>

        <br /><br />

        {/* Status */}
        <button onClick={() => updateStatus(1)}>Mark Open</button>
        <button onClick={() => updateStatus(2)}>Mark Closed</button>
      </div>

      {/* RIGHT – RAG Suggestions */}
      <div
        style={{
          width: "35%",
          borderLeft: "1px solid #ddd",
          paddingLeft: "20px",
        }}
      >
        <h3>🤖 AI Assist (Knowledge Base)</h3>

        <button onClick={fetchSuggestions} style={{ marginBottom: "10px" }}>
          <small>Click a suggestion to insert into reply</small>
          {loading ? "Loading..." : "Refresh Suggestions"}
        </button>

        <div style={{ marginTop: "10px" }}>
          {ragSuggestions.map((s, i) => (
            <div key={i} style={{ marginBottom: "5px" }}>
              <button
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "5px",
                  cursor: "pointer",
                }}
                onClick={() => useSuggestion(s)}
              >
                {s.length > 80 ? s.substring(0, 80) + "..." : s}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
