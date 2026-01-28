import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../Elements/Navbar"; // Add Navbar for consistency
import { 
  FaFilter, 
  FaTicketAlt, 
  FaUser,
  FaExclamationTriangle // For priority/status icons
} from "react-icons/fa";
import "../Style/AgentQueue.css";

export default function AgentQueue() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: "", priority: "", status: "" });
  const navigate = useNavigate();

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await api.get("queue/", { params: filters });
      setTickets(res.data);
    } catch (err) {
      console.error("Error fetching queue:", err);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchQueue(); }, [filters]);

  const getStatusText = (status) => status === 1 ? "Open" : "Closed";
  const getPriorityText = (priority) => priority === 1 ? "High" : priority === 2 ? "Medium" : "Low";

  if (loading) {
    return (
      <div className="agent-queue-page">
        <Navbar role="agent" />
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <p>Loading your queue...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="agent-queue-page">
      <Navbar role="agent" />

      {/* Header */}
      <header className="queue-header">
        <div className="queue-greeting">
          <h1><FaTicketAlt /> Agent Queue</h1>
          <p>Manage your assigned tickets efficiently.</p>
        </div>
        <div className="queue-stats">
          <div className="stat-card">
            <FaTicketAlt className="stat-icon" />
            <div>
              <h3>{tickets.length}</h3>
              <span>Total Tickets</span>
            </div>
          </div>
        </div>
      </header>

      {/* Filters Section */}
      <section className="filters-section">
        <h2><FaFilter /> Filters</h2>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Type</label>
            <select onChange={(e) => setFilters({ ...filters, type: e.target.value })} value={filters.type}>
              <option value="">All Types</option>
              <option value="1">HR</option>
              <option value="2">IT</option>
              <option value="3">Facilities</option>
              <option value="4">Others</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Priority</label>
            <select onChange={(e) => setFilters({ ...filters, priority: e.target.value })} value={filters.priority}>
              <option value="">All Priorities</option>
              <option value="1">High</option>
              <option value="2">Medium</option>
              <option value="3">Low</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Status</label>
            <select onChange={(e) => setFilters({ ...filters, status: e.target.value })} value={filters.status}>
              <option value="">All Status</option>
              <option value="1">Open</option>
              <option value="2">Closed</option>
            </select>
          </div>
        </div>
      </section>

      {/* Tickets List */}
      <section className="tickets-section">
        <h2>Tickets ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="empty-state">
            <FaTicketAlt size={48} />
            <p>No tickets match your filters. Adjust filters or create new ones.</p>
          </div>
        ) : (
          <div className="tickets-grid">
            {tickets.map((ticket) => (
              <div 
                key={ticket.id} 
                className={`ticket-card ${getStatusText(ticket.status).toLowerCase()}`}
                onClick={() => navigate(`/agent/ticket/${ticket.id}`)}
              >
                <div className="ticket-header">
                  <h3 className="ticket-subject">{ticket.subject}</h3>
                  <span className={`status-badge ${getStatusText(ticket.status).toLowerCase()}`}>
                    {getStatusText(ticket.status)}
                  </span>
                </div>
                <div className="ticket-meta">
                  <div className="meta-item">
                    <FaUser className="meta-icon" />
                    <span>{ticket.created_user_name}</span>
                  </div>
                  {ticket.priority && (
                    <div className="meta-item">
                      <FaExclamationTriangle className="meta-icon" />
                      <span>{getPriorityText(ticket.priority)}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}