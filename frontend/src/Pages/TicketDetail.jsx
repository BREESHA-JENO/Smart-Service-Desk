import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getTicketDetail, addComment } from "../api/ticketApi";
import Navbar from "../Elements/Navbar";

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comment, setComment] = useState("");
  const commentsEndRef = useRef(null);

  useEffect(() => {
    fetchTicket();
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [ticket]);

  const fetchTicket = async () => {
    try {
      const res = await getTicketDetail(id);
      setTicket(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const scrollToBottom = () => {
    commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const submitComment = async () => {
    if (!comment.trim()) return;

    try {
      await addComment(id, comment);
      setComment("");
      fetchTicket();
    } catch (err) {
      alert("Failed to send message");
    }
  };

  const getStatusBadge = (s) => s === 1 ? "Open" : "Closed";

  if (!ticket) return <div style={{ padding: "20px" }}>Loading ticket details...</div>;

  return (
    <div>
      <Navbar />
      <div style={{ maxWidth: "800px", margin: "20px auto", padding: "20px", background: "white", borderRadius: "8px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>

        {/* Header */}
        <div style={{ borderBottom: "1px solid #eee", paddingBottom: "15px", marginBottom: "20px" }}>
          <button onClick={() => navigate(-1)} style={{ marginBottom: "10px", padding: "5px 10px", cursor: "pointer", background: "none", border: "1px solid #ddd", borderRadius: "4px" }}>← Back</button>
          <h2 style={{ margin: "0 0 5px 0" }}>{ticket.subject}</h2>
          <div style={{ display: "flex", gap: "15px", fontSize: "0.9rem", color: "#666" }}>
            <span>Status: <b style={{ color: ticket.status === 1 ? "green" : "red" }}>{getStatusBadge(ticket.status)}</b></span>
            <span>Queue: <b>{ticket.queue === 1 ? "HR" : ticket.queue === 2 ? "IT" : "Facilities"}</b></span>
            <span>Priority: <b>{ticket.priority === 1 ? "High" : ticket.priority === 2 ? "Medium" : "Low"}</b></span>
          </div>
          <div style={{ marginTop: "15px", background: "#f9f9f9", padding: "15px", borderRadius: "6px" }}>
            <strong>Description:</strong>
            <p style={{ margin: "5px 0 0 0", color: "#333" }}>{ticket.description}</p>
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ height: "400px", overflowY: "auto", border: "1px solid #eee", borderRadius: "8px", padding: "15px", background: "#fcfcfc", marginBottom: "20px" }}>
          {ticket.comments && ticket.comments.length === 0 && <p style={{ textAlign: "center", color: "#999" }}>No messages yet.</p>}

          {ticket.comments && ticket.comments.map((c) => {
            const isMe = c.user_name === ticket.created_user_name; // Assuming 'Me' is the creator. Ideally check request.user
            // Actually for User View, 'Me' is the User. 'Agent' is the other.
            // We don't have current user info easily here without context, but typically the user viewing this IS the creator.
            // Let's assume if c.user_name != "Agent" (or checking role)
            const isAgent = c.user_name === "Agent" || c.user_name !== ticket.created_user_name; // A heuristic

            return (
              <div key={c.id} style={{
                display: "flex",
                justifyContent: isAgent ? "flex-start" : "flex-end",
                marginBottom: "10px"
              }}>
                <div style={{
                  maxWidth: "70%",
                  padding: "10px 15px",
                  borderRadius: "12px",
                  background: isAgent ? "#e9ecef" : "#007bff",
                  color: isAgent ? "#333" : "white",
                  borderTopLeftRadius: isAgent ? "2px" : "12px",
                  borderTopRightRadius: isAgent ? "12px" : "2px"
                }}>
                  <div style={{ fontSize: "0.75rem", marginBottom: "4px", opacity: 0.8, fontWeight: "bold" }}>
                    {c.user_name}
                  </div>
                  <div>{c.comment}</div>
                  <div style={{ fontSize: "0.7rem", marginTop: "5px", opacity: 0.6, textAlign: "right" }}>
                    {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={commentsEndRef} />
        </div>

        {/* Input Area */}
        {ticket.status === 1 ? (
          <div style={{ display: "flex", gap: "10px" }}>
            <input
              style={{ flex: 1, padding: "12px", borderRadius: "25px", border: "1px solid #ddd", outline: "none" }}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Type your message..."
              onKeyPress={(e) => e.key === 'Enter' && submitComment()}
            />
            <button
              onClick={submitComment}
              style={{ padding: "10px 20px", background: "#007bff", color: "white", border: "none", borderRadius: "25px", cursor: "pointer", fontWeight: "bold" }}
            >
              Send
            </button>
          </div>
        ) : (
          <div style={{ padding: "15px", background: "#ffebee", color: "#c62828", borderRadius: "6px", textAlign: "center", border: "1px solid #ffcdd2" }}>
            🔒 This ticket is closed. You can no longer reply.
          </div>
        )}

      </div>
    </div>
  );
}
