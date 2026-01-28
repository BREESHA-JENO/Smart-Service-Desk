import { useState } from "react";
import StaffList from "./StaffList";
import Navbar from "../Elements/Navbar";

export default function StaffManagement() {
  const [activeTab, setActiveTab] = useState("admin");

  return (
    <div>
      <Navbar />
      <div style={{ padding: "20px" }}>
        <h2>Staff Management</h2>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
          <button
            onClick={() => setActiveTab("admin")}
            style={{
              padding: "10px 20px",
              background: activeTab === "admin" ? "#007bff" : "#f5f5f5",
              color: activeTab === "admin" ? "white" : "black",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Admin
          </button>
          <button
            onClick={() => setActiveTab("agent")}
            style={{
              padding: "10px 20px",
              background: activeTab === "agent" ? "#007bff" : "#f5f5f5",
              color: activeTab === "agent" ? "white" : "black",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Agent
          </button>
          <button
            onClick={() => setActiveTab("user")}
            style={{
              padding: "10px 20px",
              background: activeTab === "user" ? "#007bff" : "#f5f5f5",
              color: activeTab === "user" ? "white" : "black",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            User
          </button>
        </div>

        {/* Tab Content */}
        <div style={{ marginTop: "20px" }}>
          {activeTab === "admin" && <StaffList role={1} />}
          {activeTab === "agent" && <StaffList role={3} />}
          {activeTab === "user" && <StaffList role={2} />}
        </div>
      </div>
    </div>
  );
}
