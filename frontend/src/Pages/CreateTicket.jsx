import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../Elements/Navbar"; // Add Navbar for consistency
import { 
  FaTicketAlt, 
  FaPlus, 
  FaExclamationTriangle // For priority icon
} from "react-icons/fa";
import { createTicket, predictTicket } from "../api/ticketApi";
import "../Style/CreateTicket.css";

export default function CreateTicket() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.prefillDescription || "";
  const [isLoading, setIsLoading] = useState(false); // Add loading for submit

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState(prefill);
  const [predicted, setPredicted] = useState({ queue: "", priority: "", queue_id: 4, priority_id: 2 });

  useEffect(() => {
    if (!description.trim()) return;
    const timer = setTimeout(async () => {
      try {
        const res = await predictTicket(description);
        setPredicted({
          queue: res.data.queue,
          priority: res.data.priority,
          queue_id: res.data.queue_id || 4,
          priority_id: res.data.priority_id || 2
        });
      } catch (err) {
        console.error(err);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [description]);

  const handleSubmit = async () => {
    if (!subject || !description) return alert("Fill all fields");
    setIsLoading(true);
    try {
      await createTicket({
        subject,
        description,
        queue: predicted.queue_id,
        priority: predicted.priority_id
      });
      alert("Ticket created successfully!");
      navigate("/user");
    } catch (err) {
      alert("Failed to create ticket: " + (err.response?.data ? JSON.stringify(err.response.data) : err.message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="create-ticket-page">
      <Navbar role="user" />

      {/* Header */}
      <header className="ticket-header">
        <div className="ticket-greeting">
          <h1><FaPlus /> Create Ticket</h1>
          <p>Describe your issue and we'll route it to the right team.</p>
        </div>
        <button onClick={() => navigate("/user")} className="back-btn">
          ← Back to Dashboard
        </button>
      </header>

      {/* Main Form */}
      <main className="ticket-main">
        <section className="form-section">
          <div className="form-card">
            <h2>Ticket Details</h2>
            <input 
              placeholder="Subject" 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)}
              className="subject-input"
            />
            <textarea 
              placeholder="Description" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              className="description-textarea"
              rows={6}
            />
            {predicted.queue && (
              <div className="predicted-section">
                <h3>AI Prediction</h3>
                <div className="prediction-display">
                  <span className="prediction-item">
                    <FaExclamationTriangle className="prediction-icon" />
                    <strong>Priority:</strong> {predicted.priority}
                  </span>
                  <span className="prediction-item">
                    <FaTicketAlt className="prediction-icon" />
                    <strong>Queue:</strong> {predicted.queue}
                  </span>
                </div>
              </div>
            )}
            <button onClick={handleSubmit} disabled={isLoading} className="submit-btn">
              {isLoading ? <FaSpinner className="spinner-icon" /> : <FaPlus />}
              {isLoading ? "Creating..." : "Create Ticket"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}