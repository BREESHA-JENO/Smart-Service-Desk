import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import adminApi from "../api/adminApi";
import "../Style/StaffList.css";

export default function StaffList({ role }) {
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const fetchStaff = async () => {
    try {
      const res = await adminApi.get("staff/", {
        params: { search, role },
      });
      setStaff(res.data || []);
    } catch (err) {
      console.error("Error fetching staff:", err);
      setStaff([]);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [search, role]);

  const toggleActive = async (id) => {
    try {
      const res = await adminApi.patch(`staff/${id}/toggle-active/`);
      setStaff((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, is_active: res.data.is_active } : s
        )
      );
    } catch (err) {
      console.error("Error toggling active status:", err);
      alert("Failed to update status");
    }
  };

  return (
    <div className="staff-list-container">
      <div className="staff-controls">
        <button onClick={() => navigate("/admin/staff/add")}>
          + Add Staff
        </button>
        <input
          type="text"
          placeholder="Search by name, email or username..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {staff.length === 0 ? (
        <div className="no-results">
          No staff found {search && `matching "${search}"`}.
        </div>
      ) : (
        <table className="staff-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Queue</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id}>
                <td data-label="ID">{s.id}</td>
                <td data-label="Username">{s.username}</td>
                <td data-label="Email">{s.email || "—"}</td>
                <td data-label="Role" className="role-cell">
                  {s.role === 1 ? "Admin" : s.role === 3 ? "Agent" : "User"}
                </td>
                <td data-label="Queue">{s.assigned_queue || "—"}</td>
                <td data-label="Active">
                  <button
                    onClick={() => toggleActive(s.id)}
                    style={{
                      padding: "6px 12px",
                      background: s.is_active ? "#dc2626" : "#16a34a",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: "600",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      transition: "background 0.2s"
                    }}
                  >
                    {s.is_active ? "Disable" : "Enable"}
                  </button>
                </td>
                <td data-label="Actions">
                  <button onClick={() => navigate(`/admin/staff/${s.id}`)}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}