import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import adminApi from "../api/adminApi";
import authApi from "../api/authApi"; 
import "../Style/StaffForm.css";

export default function StaffForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [staffData, setStaffData] = useState({
    username: "",
    email: "",
    role: 3, // default Agent
    assigned_queue: "",
    is_active: true,
    password: "",
  });

  // Fetch existing staff if editing
  const fetchStaff = async () => {
    if (!id) return;
    try {
      const res = await adminApi.get(`staff/${id}/`);
      setStaffData(res.data);
    } catch (err) {
      console.error("Failed to load staff:", err);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setStaffData({
      ...staffData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async () => {
  try {
    if (id) {
      // Editing existing staff → PATCH request
      await adminApi.patch(`staff/${id}/`, staffData);
    } else {
      // New staff → POST request
      if (Number(staffData.role) === 1) {
        await authApi.post("create-admin/", staffData);
      } else {
        await authApi.post("create-agent/", staffData);
      }
    }

    navigate("/admin/dashboard");
  } catch (err) {
    console.error("Error saving staff:", err);
    alert(
      err.response?.data?.detail ||
      "Failed to save staff. Make sure you are logged in as admin."
    );
  }
};


  return (
    <div className="staff-form-page">
      <div className="staff-form-card">
        <div className="form-header">
          <h2>{id ? "Edit Staff Member" : "Add New Staff Member"}</h2>
        </div>

        <div className="form-content">
          <div className="form-group">
            <label>Username</label>
            <input
              name="username"
              value={staffData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              name="email"
              type="email"
              value={staffData.email}
              onChange={handleChange}
              required={staffData.role === 1} // required only for admin
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select name="role" value={staffData.role} onChange={handleChange}>
              <option value={1}>Admin</option>
              <option value={3}>Agent</option>
            </select>
          </div>

          <div className="form-group">
            <label>Assigned Queue</label>
            <select
              name="assigned_queue"
              value={staffData.assigned_queue || ""}
              onChange={handleChange}
            >
              <option value="">None</option>
              <option value="1">HR</option>
              <option value="2">IT</option>
              <option value="3">Facilities</option>
            </select>
          </div>

          {!id && (
            <div className="form-group">
              <label>Password (required for new staff)</label>
              <input
                name="password"
                type="password"
                value={staffData.password}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="checkbox-label">
              <input
                name="is_active"
                type="checkbox"
                checked={staffData.is_active}
                onChange={handleChange}
              />
              Active / Enabled
            </label>
          </div>

          <div className="form-actions">
            <button
              className="cancel-button"
              onClick={() => navigate("/admin/dashboard")}
            >
              Cancel
            </button>
            <button className="save-button" onClick={handleSubmit}>
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
