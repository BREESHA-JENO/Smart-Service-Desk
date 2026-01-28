import { useEffect, useState } from "react";
import Navbar from "../Elements/Navbar";
import { FaUsers, FaCalendarAlt, FaCheck, FaTimes, FaClock } from "react-icons/fa";
import { getAllLeaves, updateLeaveStatus } from "../api/leaveApi";
import "../Style/LeaveRequest.css";

export default function LeaveRequest() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null); // For action loading

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const res = await getAllLeaves();
      setLeaves(res.data);
    } catch (err) {
      console.error("Failed to fetch leaves", err);
      setLeaves([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await updateLeaveStatus(id, status);
      fetchLeaves(); // Refresh
    } catch (err) {
      alert("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 0) return { text: "Pending", color: "#d97706", bg: "#fef3c7" };
    if (status === 1) return { text: "Approved", color: "#16a34a", bg: "#d1fae5" };
    if (status === 2) return { text: "Rejected", color: "#dc2626", bg: "#fee2e2" };
  };

  const stats = {
    total: leaves.length,
    pending: leaves.filter(l => l.status === 0).length,
  };

  if (loading) {
    return (
      <div className="leave-request-page">
        <Navbar role="admin" />
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <p>Loading leave requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="leave-request-page">
      <Navbar role="admin" />

      {/* Header */}
      <header className="request-header">
        <div className="request-greeting">
          <h1><FaCalendarAlt /> Manage Leave Requests</h1>
          <p>Review and approve/reject team time-off requests.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <FaUsers className="stat-icon" />
            <div>
              <h3>{stats.total}</h3>
              <span>Total Requests</span>
            </div>
          </div>
          <div className="stat-card pending">
            <FaClock className="stat-icon" />
            <div>
              <h3>{stats.pending}</h3>
              <span>Pending</span>
            </div>
          </div>
        </div>
      </header>

      {/* Leaves List */}
      <section className="leaves-section">
        <h2>Leave Requests ({leaves.length})</h2>
        {leaves.length === 0 ? (
          <div className="empty-state">
            <FaCalendarAlt size={48} />
            <p>No leave requests at this time.</p>
          </div>
        ) : (
          <div className="leaves-grid">
            {leaves.map((leave) => {
              const status = getStatusBadge(leave.status);
              return (
                <div key={leave.id} className={`leave-card ${status.text.toLowerCase()}`}>
                  <div className="leave-header">
                    <h3 className="leave-staff">{leave.staff_name}</h3>
                    <span className={`status-badge ${status.text.toLowerCase()}`}>
                      {status.text}
                    </span>
                  </div>
                  <div className="leave-meta">
                    <div className="meta-item">
                      <FaUsers className="meta-icon" />
                      <span>ID: {leave.staff_id}</span>
                    </div>
                    <div className="meta-item">
                      <FaCalendarAlt className="meta-icon" />
                      <span>{leave.start_date} to {leave.end_date}</span>
                    </div>
                  </div>
                  <p className="leave-reason">{leave.reason}</p>
                  {leave.status === 0 && (
                    <div className="leave-actions">
                      <button 
                        onClick={() => handleStatus(leave.id, 1)} 
                        disabled={updatingId === leave.id}
                        className="accept-btn"
                      >
                        {updatingId === leave.id ? <FaSpinner className="spinner-icon" /> : <FaCheck />}
                        Accept
                      </button>
                      <button 
                        onClick={() => handleStatus(leave.id, 2)} 
                        disabled={updatingId === leave.id}
                        className="reject-btn"
                      >
                        {updatingId === leave.id ? <FaSpinner className="spinner-icon" /> : <FaTimes />}
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}