import { useState } from "react";
import { createLeave } from "../api/leaveApi";
import { FaTimes } from "react-icons/fa";

export default function LeaveRequestModal({ onClose }) {
    const [formData, setFormData] = useState({
        start_date: "",
        end_date: "",
        reason: "",
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Frontend Validation
        const start = new Date(formData.start_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // reset time

        if (start < today) {
            alert("Start date cannot be in the past.");
            return;
        }

        const maxDate = new Date();
        maxDate.setDate(today.getDate() + 30);

        if (start > maxDate) {
            alert("Start date cannot be more than 1 month in the future.");
            return;
        }

        if (new Date(formData.end_date) < start) {
            alert("End date must be after start date.");
            return;
        }

        try {
            await createLeave(formData);
            alert("Leave Request Submitted!");
            onClose();
        } catch (err) {
            console.error(err);
            if (err.response && err.response.data) {
                // Formatting backend validation errors
                const msgs = Object.values(err.response.data).flat().join("\n");
                alert("Failed: " + msgs);
            } else {
                alert("Failed to submit leave request.");
            }
        }
    };

    return (
        <div style={modalStyles.overlay}>
            <div style={modalStyles.content}>
                <div style={modalStyles.header}>
                    <h3>Request Leave</h3>
                    <FaTimes onClick={onClose} style={{ cursor: "pointer" }} />
                </div>
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div>
                        <label>Start Date</label>
                        <input
                            type="date"
                            required
                            style={modalStyles.input}
                            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                        />
                    </div>
                    <div>
                        <label>End Date</label>
                        <input
                            type="date"
                            required
                            style={modalStyles.input}
                            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                        />
                    </div>
                    <div>
                        <label>Reason</label>
                        <textarea
                            required
                            style={modalStyles.textarea}
                            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                        />
                    </div>
                    <button type="submit" style={modalStyles.btn}>Submit</button>
                </form>
            </div>
        </div>
    );
}

const modalStyles = {
    overlay: {
        position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex", justifyContent: "center", alignItems: "center",
        zIndex: 1000
    },
    content: {
        backgroundColor: "#fff", padding: "20px", borderRadius: "8px", width: "400px",
        color: "#333"
    },
    header: {
        display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px"
    },
    input: {
        width: "100%", padding: "8px", marginTop: "5px", borderRadius: "4px", border: "1px solid #ccc"
    },
    textarea: {
        width: "100%", padding: "8px", marginTop: "5px", borderRadius: "4px", border: "1px solid #ccc", minHeight: "80px"
    },
    btn: {
        padding: "10px", backgroundColor: "#007bff", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer"
    }
};
