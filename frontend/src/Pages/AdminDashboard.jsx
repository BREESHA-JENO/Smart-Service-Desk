import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../Elements/Navbar";
import adminApi from "../api/adminApi";
import {
  FaUsersCog,           // Staff Management
  FaQuestionCircle,     // FAQ
  FaBookOpen,           // Knowledge Base
  FaCalendarAlt,        // Leave Request
  FaTicketAlt,          // Tickets
  FaChartBar,           // Stats
  FaClock,              // Pending
  FaCheckCircle,        // Resolved
  FaRobot,              // AI icon
  FaLightbulb,          // Insight icon
  FaBell,               // Notification icon
  FaHourglassHalf,      // SLA icon
} from "react-icons/fa";

import "../Style/AdminDashboard.css";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await adminApi.getStats();
        setAdminData(res.data);
      } catch (err) {
        console.error("Failed to load admin stats", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const cards = [
    {
      title: "Staff Management",
      path: "/admin/staff-management",
      color: "#4CAF50",
      icon: <FaUsersCog size={42} />,
      description: "Manage agents, roles & permissions",
      count: adminData?.totalStaff || 0,
    },
    {
      title: "Manage FAQ",
      path: "/admin/manage-faq",
      color: "#2196F3",
      icon: <FaQuestionCircle size={42} />,
      description: "Edit, add & organize common questions",
      count: adminData?.faqCount || 0,
    },
    {
      title: "Manage KB Search",
      path: "/admin/manage-kb",
      color: "#FF9800",
      icon: <FaBookOpen size={42} />,
      description: "Update knowledge base & RAG content",
      count: adminData?.kbArticles || 0,
    },
    {
      title: "Leave Request",
      path: "/admin/leave-request",
      color: "#9C27B0",
      icon: <FaCalendarAlt size={42} />,
      description: "Review & approve team time-off requests",
      count: adminData?.pendingLeaves || 0,
    },
  ];

  if (loading) {
    return (
      <div className="admin-dashboard">
        <Navbar />
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = adminData || {};

  return (
    <div className="admin-dashboard">
      <Navbar />

      {/* Header */}
      <header className="admin-header">
        <div className="admin-greeting">
          <h1>Welcome back, Admin!</h1>
          <p>Here's a quick overview of your service desk operations.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <FaTicketAlt className="stat-icon" />
            <div>
              <h3>{stats.openTickets}</h3>
              <span>Open Tickets</span>
            </div>
          </div>
          <div className="stat-card pending">
            <FaClock className="stat-icon" />
            <div>
              <h3>{stats.pendingLeaves}</h3>
              <span>Pending Leaves</span>
            </div>
          </div>
          <div className="stat-card resolved" style={{ cursor: "pointer" }} onClick={() => navigate("/admin/tickets-overview")}>
            <FaHourglassHalf className="stat-icon" />
            <div>
              <h3>SLA</h3>
              <span>Track Timers</span>
            </div>
          </div>
          <div className="stat-card">
            <FaChartBar className="stat-icon" />
            <div>
              <h3>{stats.csatScore}%</h3>
              <span>Customer Sat</span>
            </div>
          </div>
        </div>
      </header>

      {/* Notifications Bar for Admin */}
      {
        stats.pendingLeaves > 0 && (
          <div style={{ padding: "0 2rem", marginBottom: "1rem" }}>
            <div style={{ background: "#ffecb3", padding: "10px", borderRadius: "5px", display: "flex", alignItems: "center", gap: "10px", color: "#664d03" }}>
              <FaBell />
              You have {stats.pendingLeaves} pending leave request(s).
              <span style={{ textDecoration: "underline", cursor: "pointer", fontWeight: "bold" }} onClick={() => navigate("/admin/leave-request")}>View Requests</span>
            </div>
          </div>
        )
      }

      {/* Main Content - Two-Row Grid for Cards */}
      <main className="admin-main">
        <section className="admin-section cards-section">
          <h2>Quick Management Actions</h2>
          <div className="admin-cards-grid">
            {cards.map((card, index) => (
              <div
                key={card.title}
                className="admin-card"
                onClick={() => navigate(card.path)}
                style={{ background: card.color }}
              >
                <div className="card-icon">{card.icon}</div>
                <h3>{card.title}</h3>
                <p className="card-description">{card.description}</p>
                <div className="card-count">{card.count}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Lower Row: Recent Overviews */}
        <div className="recent-overviews">
          {/* Left: Recent Tickets Overview */}
          <section className="admin-section recent-tickets">
            <h2><FaTicketAlt /> Recent Tickets</h2>
            <div className="tickets-list">
              {!adminData?.recentTickets || adminData.recentTickets.length === 0 ? (
                <p className="empty-state">No recent tickets.</p>
              ) : (
                <ul>
                  {adminData.recentTickets.slice(0, 5).map((ticket) => (
                    <li key={ticket.id} className={`ticket-item ${ticket.status.toLowerCase().replace(' ', '-')}`}>
                      <div className="ticket-header">
                        <span className="ticket-title">{ticket.title}</span>
                        <span className={`status-badge ${ticket.status.toLowerCase()}`}>{ticket.status}</span>
                      </div>
                      <div className="ticket-meta">
                        <span>Agent: {ticket.agent}</span>
                        <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <button onClick={() => navigate("/admin/tickets-overview")} className="view-all-btn">
                View All Tickets
              </button>
            </div>
          </section>

          {/* Right: Recent Leaves */}
          <section className="admin-section recent-leaves">
            <h2><FaCalendarAlt /> Recent Leave Requests</h2>
            <div className="leaves-list">
              {!adminData?.recentLeaves || adminData.recentLeaves.length === 0 ? (
                <p className="empty-state">No recent leaves.</p>
              ) : (
                <ul>
                  {adminData.recentLeaves.slice(0, 5).map((leave) => (
                    <li key={leave.id} className={`leave-item ${leave.status.toLowerCase()}`}>
                      <div className="leave-header">
                        <span className="leave-employee">{leave.employee}</span>
                        <span className={`status-badge ${leave.status.toLowerCase()}`}>{leave.status}</span>
                      </div>
                      <div className="leave-meta">
                        <span>{leave.days} days from {new Date(leave.from).toLocaleDateString()}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <button onClick={() => navigate("/admin/leave-request")} className="view-all-btn">
                Manage All Leaves
              </button>
            </div>
          </section>

          <section className="admin-section ai-insights">
            <h2><FaRobot /> AI Dashboard Insights</h2>
            <div className="ai-panel">
              <div className="ai-insights-list">
                <div className="ai-response">
                  {adminData?.aiSummary || "AI Insights: Analyzing your service desk data for actionable recommendations..."}
                </div>
                <ul style={{ marginTop: '1rem' }}>
                  <li className="insight-item">
                    <FaLightbulb className="insight-icon" />
                    <span>Focus on resolving HR tickets early in the week to improve CSAT.</span>
                  </li>
                  <li className="insight-item">
                    <FaLightbulb className="insight-icon" />
                    <span>Peak ticket volume detected on Monday mornings for IT issues.</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}