import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAgentQueue } from "../api/ticketApi";
import TicketChatComponent from "../components/TicketChatComponent";
import Navbar from "../Elements/Navbar"; // Ensure Navbar is used

export default function AgentQueue() {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ type: "", priority: "", status: "", date: "" }); // Default: All Status
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const navigate = useNavigate();

  // Fetch tickets from backend with optional filters
  const fetchQueue = async () => {
    try {
      const res = await getAgentQueue(filters);
      setTickets(res.data);
      // If selected ticket is no longer in list, deselect? Or keep it?
      // Let's keep it for now.
    } catch (err) {
      console.error("Error fetching queue:", err);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [filters]);

  const handleSelectTicket = (id) => {
    setSelectedTicketId(id);
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar role="agent" />

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* LEFT PANE: Ticket List */}
        <div style={{ width: "350px", borderRight: "1px solid #ddd", display: "flex", flexDirection: "column", background: "#fcfcfc" }}>
          <div style={{ padding: "15px", borderBottom: "1px solid #eee", background: "white" }}>
            <h3 style={{ margin: "0 0 10px 0" }}>My Queue</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <input
                type="date"
                style={filterInput}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                value={filters.date}
              />
              <select style={filterInput} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
                <option value="">All Priority</option>
                <option value="1">High</option>
                <option value="2">Medium</option>
                <option value="3">Low</option>
              </select>
              <select style={filterInput} onChange={(e) => setFilters({ ...filters, status: e.target.value })} value={filters.status}>
                <option value="">All Status</option>
                <option value="1">Open</option>
                <option value="2">Closed</option>
              </select>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto" }}>
            {tickets.length === 0 ? (
              <div style={{ padding: "20px", textAlign: "center", color: "#999" }}>No tickets found</div>
            ) : (
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {tickets.map((t) => (
                  <li
                    key={t.id}
                    onClick={() => handleSelectTicket(t.id)}
                    style={{
                      padding: "15px",
                      borderBottom: "1px solid #eee",
                      cursor: "pointer",
                      background: selectedTicketId === t.id ? "#e6f0ff" : t.priority === 1 ? "#fff5f5" : "white",
                      borderLeft: selectedTicketId === t.id ? "4px solid #2563eb" : "4px solid transparent"
                    }}
                  >
                    <div style={{ fontWeight: "600", marginBottom: "4px", color: "#333" }}>{t.subject}</div>
                    <div style={{ fontSize: "0.85rem", color: "#666", display: "flex", justifyContent: "space-between" }}>
                      <span>{t.priority === 1 ? "🔥 High" : t.priority === 2 ? "Medium" : "Low"}</span>
                      <span>{new Date(t.created_at).toLocaleDateString()}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Chat */}
        <div style={{ flex: 1, background: "white", padding: "20px" }}>
          <TicketChatComponent ticketId={selectedTicketId} />
        </div>
      </div>
    </div>
  );
}

const filterInput = {
  padding: "8px",
  borderRadius: "4px",
  border: "1px solid #ddd",
  fontSize: "0.9rem"
};
