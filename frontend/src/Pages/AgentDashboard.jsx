import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../Elements/Navbar"; // Add Navbar for consistency
import { 
  FaTicketAlt, 
  FaCheckCircle, 
  FaClock,
  FaChartPie,
  FaChartBar
} from "react-icons/fa"; // Fa icons from react-icons
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid
} from "recharts"; // Recharts components only
import "../Style/AgentDashboard.css";

export default function AgentDashboard() {
  const [stats, setStats] = useState({ open: 0, closed: 0, todayQueue: 0, todayQueueByType: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get("/tickets/stats/");
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const pieData = [
    { name: "Open Tickets", value: stats.open },
    { name: "Closed Tickets", value: stats.closed },
  ];

  const COLORS = ["#FF8042", "#00C49F"];

  if (loading) {
    return (
      <div className="agent-dashboard">
        <Navbar role="agent" /> {/* Pass role if needed for conditional Navbar */}
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <p>Loading agent dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="agent-dashboard">
      <Navbar role="agent" />

      {/* Header */}
      <header className="agent-header">
        <div className="agent-greeting">
          <h1>Welcome back, Agent!</h1>
          <p>Here's a quick overview of your ticket queue and performance.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <FaTicketAlt className="stat-icon" />
            <div>
              <h3>{stats.open}</h3>
              <span>Open Tickets</span>
            </div>
          </div>
          <div className="stat-card resolved">
            <FaCheckCircle className="stat-icon" />
            <div>
              <h3>{stats.closed}</h3>
              <span>Closed Tickets</span>
            </div>
          </div>
          <div className="stat-card pending">
            <FaClock className="stat-icon" />
            <div>
              <h3>{stats.todayQueue}</h3>
              <span>Today's Queue</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="agent-main">
        {/* Quick Action Button */}
        <section className="agent-section quick-action">
          <h2>Quick Actions</h2>
          <button onClick={() => navigate("/agent/queue")} className="view-queue-btn">
            View My Queue
          </button>
        </section>

        {/* Charts Row */}
        <div className="charts-row">
          {/* Pie Chart Section */}
          <section className="agent-section pie-section">
            <h2><FaChartPie /> Ticket Status Distribution</h2>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Bar Chart Section */}
          <section className="agent-section bar-section">
            <h2><FaChartBar /> Today's Tickets by Queue</h2>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.todayQueueByType} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="queue" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}