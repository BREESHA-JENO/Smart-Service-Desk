import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Elements/Navbar";
import { 
  FaTicketAlt, 
  FaPlus, 
  FaCheckCircle, 
  FaClock 
} from "react-icons/fa";
import { getMyTickets } from "../api/ticketApi";
import "../Style/UserTickets.css";

export default function UserTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await getMyTickets();
        setTickets(res.data || res);
      } catch (err) {
        setError("Failed to fetch tickets");
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => !t.is_closed).length,
    closed: tickets.filter(t => t.is_closed).length,
  };

  if (loading) {
    return (
      <div className="user-tickets-page">
        <Navbar role="user" />
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <p>Loading your tickets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-tickets-page">
        <Navbar role="user" />
        <div className="error-state">
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-tickets-page">
      <Navbar role="user" />

      {/* Header */}
      <header className="tickets-header">
        <div className="tickets-greeting">
          <h1><FaTicketAlt /> My Tickets</h1>
          <p>View and manage your support requests.</p>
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
          <div className="stat-card closed">
            <FaCheckCircle className="stat-icon" />
            <div>
              <h3>{stats.closed}</h3>
              <span>Closed</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="tickets-main">
        <button onClick={() => navigate("/user/create-ticket")} className="create-btn">
          <FaPlus /> Create New Ticket
        </button>

        {tickets.length === 0 ? (
          <div className="empty-state">
            <FaTicketAlt size={48} />
            <p>No tickets found. Create one to get started!</p>
          </div>
        ) : (
          <div className="tickets-grid">
            {tickets.map((t) => (
              <div 
                key={t.id} 
                className={`ticket-card ${t.is_closed ? 'closed' : 'open'}`}
                onClick={() => navigate(`/user/ticket/${t.id}`)}
              >
                <div className="ticket-header">
                  <h3 className="ticket-subject">{t.subject}</h3>
                  <span className={`status-badge ${t.is_closed ? 'closed' : 'open'}`}>
                    {t.is_closed ? "Closed" : "Open"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}