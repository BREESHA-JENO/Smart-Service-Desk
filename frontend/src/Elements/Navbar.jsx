import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaBell, FaMoon, FaSun, FaUserCircle, FaSignOutAlt, FaCalendarMinus, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import LeaveRequestModal from "../components/LeaveRequestModal";
import { getProfile } from "../api/profileApi";
import { getNotifications, markAllNotificationsRead } from "../api/notificationApi";
import "./Navbar.css";

export default function Navbar({ role }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data);
      setUnreadCount(res.data.filter(n => !n.is_read).length);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // 30s poll
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      fetchNotifications();
    } catch (err) {
      console.error("Failed to mark read", err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Define logic for navItems based on role
  let navItems = [];
  if (role === 1 || user?.role === 1) { // Admin
    navItems = [
      { title: "Dashboard", path: "/admin/dashboard" },
    ];
  } else if (role === 3 || user?.role === 3) { // Agent
    navItems = [
      { title: "Dashboard", path: "/agent" },
    ];
  } else { // User
    navItems = [
      { title: "My Tickets", path: "/user" },
      { title: "Create Ticket", path: "/create-ticket" },
    ];
  }

  return (
    <>
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 20px",
          background: "#333",
          color: "#fff",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ fontWeight: "bold", fontSize: "20px", cursor: "pointer" }} onClick={() => navigate(role === 1 ? "/admin/dashboard" : role === 3 ? "/agent" : "/user")}>
          Smart Service Desk
        </div>
        <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
          {navItems.map((item) => (
            <span
              key={item.title}
              style={{ cursor: "pointer" }}
              onClick={() => navigate(item.path)}
            >
              {item.title}
            </span>
          ))}

          {/* Notification Bell */}
          <div style={{ position: "relative" }}>
            <div
              onClick={() => setShowNotificationMenu(!showNotificationMenu)}
              style={{ cursor: "pointer", position: "relative" }}
            >
              <FaBell size={20} />
              {unreadCount > 0 && (
                <span style={{
                  position: "absolute",
                  top: "-8px",
                  right: "-8px",
                  background: "red",
                  color: "white",
                  borderRadius: "50%",
                  padding: "2px 6px",
                  fontSize: "10px",
                  fontWeight: "bold"
                }}>
                  {unreadCount}
                </span>
              )}
            </div>

            {showNotificationMenu && (
              <div style={{
                position: "absolute",
                top: "40px",
                right: "0",
                background: "white",
                color: "black",
                boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                borderRadius: "5px",
                width: "300px",
                zIndex: 101,
                overflow: "hidden"
              }}>
                <div style={{ padding: "10px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: "bold" }}>Notifications</span>
                  {unreadCount > 0 && <button onClick={handleMarkAllRead} style={{ fontSize: "12px", border: "none", background: "none", color: "#007bff", cursor: "pointer" }}>Mark all read</button>}
                </div>
                <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: "20px", textAlign: "center", color: "#999" }}>No notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} style={{
                        padding: "12px",
                        borderBottom: "1px solid #f9f9f9",
                        backgroundColor: n.is_read ? "white" : "#e3f2fd",
                        cursor: n.link ? "pointer" : "default"
                      }}
                        onClick={() => {
                          if (n.link) navigate(n.link);
                          setShowNotificationMenu(false);
                        }}
                      >
                        <p style={{ margin: 0, fontSize: "14px" }}>{n.message}</p>
                        <small style={{ color: "#888" }}>{new Date(n.created_at).toLocaleString()}</small>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown Logic */}
          <div style={{ position: "relative" }}>
            <div
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
            >
              {user?.profile_picture ? (
                <img src={`http://localhost:8000${user.profile_picture}`} alt="Profile" style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <FaUserCircle size={28} />
              )}
            </div>

            {showProfileMenu && (
              <div style={{
                position: "absolute",
                top: "40px",
                right: "0",
                background: "white",
                color: "black",
                boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                borderRadius: "5px",
                minWidth: "150px",
                zIndex: 101,
                overflow: "hidden"
              }}>
                <div style={{ padding: "10px", borderBottom: "1px solid #eee", cursor: "pointer" }} onClick={() => { setShowProfileMenu(false); navigate("/profile"); }}>
                  Profile
                </div>
                {(role === 1 || role === 3 || user?.role === 1 || user?.role === 3) && ( // Admin or Agent
                  <div style={{ padding: "10px", borderBottom: "1px solid #eee", cursor: "pointer" }} onClick={() => { setShowProfileMenu(false); setShowLeaveModal(true); }}>
                    Request Leave
                  </div>
                )}
                <div style={{ padding: "10px", color: "red", cursor: "pointer" }} onClick={handleLogout}>
                  <FaSignOutAlt style={{ marginRight: "5px" }} /> Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>
      {showLeaveModal && <LeaveRequestModal onClose={() => setShowLeaveModal(false)} />}
    </>
  );
}
