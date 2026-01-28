import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../Elements/Navbar"; // Add Navbar for consistency with AdminDashboard
import { FaTicketAlt, FaPlus, FaRobot, FaChartBar, FaClock, FaCheckCircle } from "react-icons/fa";
import "../Style/UserDashboard.css";

// Mock API fetch - replace with real endpoint like fetch('/api/user/tickets')
const fetchTickets = async () => {
  // try {
  //     const res = await getMyTickets();
  //     return res.data;
  // } catch (err) {
  //     console.error("Failed to fetch tickets", err);
  //     return [];
  // }
};

export default function UserDashboard() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiQuery, setAiQuery] = useState("");
  const [aiResponse, setAiResponse] = useState("Ask me anything about your tickets or service desk...");

  useEffect(() => {
    // Ensure we fetch real data
    import("../api/ticketApi").then(({ getMyTickets }) => {
      getMyTickets()
        .then((res) => {
          setTickets(res.data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error fetching tickets:", err);
          setTickets([]);
          setLoading(false);
        });
    });
  }, []);
  const handleAiSubmit = (e) => {
    e.preventDefault();
    // Integrated with simple response for now
    setAiResponse(`Based on "${aiQuery}", I suggest checking ticket #${Math.floor(Math.random() * 3) + 1}. Need more help?`);
    setAiQuery("");
  };
  const stats = {
    open: tickets.filter(t => t.status === 1).length,
    resolved: tickets.filter(t => t.status === 2).length,
    total: tickets.length,
  };

  const getStatusLabel = (status) => {
    if (status === 1) return "Open";
    if (status === 2) return "Closed";
    return "Unknown";
  };

  if (loading) {
    return (
      <div className="user-dashboard">
        <Navbar />
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      <Navbar />

      {/* Header */}
      <header className="dashboard-header">
        <div className="user-greeting">
          <h1>Welcome back, User!</h1>
          <p>Here's a quick overview of your service desk activity.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <FaTicketAlt className="stat-icon" />
            <div>
              <h3>{stats.total}</h3>
              <span>Total Tickets</span>
            </div>
          </div>
          <div className="stat-card open">
            <FaClock className="stat-icon" />
            <div>
              <h3>{stats.open}</h3>
              <span>Open</span>
            </div>
          </div>
          <div className="stat-card resolved">
            <FaCheckCircle className="stat-icon" />
            <div>
              <h3>{stats.resolved}</h3>
              <span>Resolved</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Three Column Layout */}
      <main className="dashboard-main">
        {/* Left: View Tickets */}
        <section className="dashboard-section left-tickets">
          <h2><FaTicketAlt /> View My Tickets</h2>
          <div className="tickets-list">
            {tickets.length === 0 ? (
              <p className="empty-state">No tickets yet. Create one to get started!</p>
            ) : (
              <ul>
                {tickets.slice(0, 5).map((ticket) => (
                  <li key={ticket.id} className={`ticket-item ${getStatusLabel(ticket.status).toLowerCase().replace(' ', '-')}`}>
                    <div className="ticket-header">
                      <span className="ticket-title">{ticket.title || ticket.subject}</span>
                      <span className={`status-badge ${getStatusLabel(ticket.status).toLowerCase()}`}>{getStatusLabel(ticket.status)}</span>
                    </div>
                    <div className="ticket-meta">
                      <span>Priority: {ticket.priority}</span>
                      <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <button onClick={() => navigate("/user/tickets")} className="view-all-btn">
              View All Tickets
            </button>
          </div>
        </section>

        {/* Middle: Create Ticket */}
        <section className="dashboard-section middle-create">
          <h2><FaPlus /> Create New Ticket</h2>
          <div className="create-form">
            <form onSubmit={(e) => { e.preventDefault(); navigate("/user/create-ticket"); }}>
              <input
                type="text"
                placeholder="Briefly describe your issue..."
                className="quick-input"
                required
              />
              <button type="submit" className="create-btn">Create Ticket</button>
            </form>
            <p className="create-hint">Or <a href="#" onClick={() => navigate("/user/create-ticket")}>open full form</a></p>
          </div>
        </section>

        {/* Right: AI Assistance */}
        <section className="dashboard-section right-ai">
          <h2><FaRobot /> AI Assistance</h2>
          <div className="ai-chat">
            <div className="ai-response">{aiResponse}</div>
            <form onSubmit={handleAiSubmit} className="ai-input-form">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Type your question..."
                className="ai-input"
              />
              <button type="submit" className="ai-send-btn">Send</button>
            </form>
          </div>
        </section>
      </main>

      {/* Optional: Recent Activity Footer - to add more content */}
      <footer className="dashboard-footer">
        <h3>Recent Activity</h3>
        <div className="activity-feed">
          {tickets.slice(-3).reverse().map((ticket) => (
            <div key={ticket.id} className="activity-item">
              <FaTicketAlt /> New ticket "{ticket.title}" - {ticket.status}
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}