import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Elements/Navbar"; // Add Navbar for consistency
import { FaQuestionCircle, FaPlus, FaSearch, FaFilter, FaEdit, FaToggleOn, FaToggleOff } from "react-icons/fa"; // Add icons
import adminApi from "../api/adminFaqApi";
import "../Style/ManageFAQ.css";

export default function ManageFAQ() {
  const navigate = useNavigate();
  const [faqs, setFaqs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [faqSearch, setFaqSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    question: "",
    answer: "",
    category: "GENERAL",
    is_active: true
  });

  // Add stats for header consistency
  const stats = useMemo(() => ({
    total: faqs.length,
    active: faqs.filter(f => f.is_active).length,
    categories: [...new Set(faqs.map(f => f.category))].length,
  }), [faqs]);

  const fetchFAQs = async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.get("faqs/admin/");
      setFaqs(res.data);
    } catch (err) {
      console.error("Error fetching FAQs:", err);
      setFaqs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchFAQs(); }, []);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        selectedCategory === "ALL" || faq.category === selectedCategory;
      const matchesSearch =
        faq.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
        faq.answer.toLowerCase().includes(faqSearch.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [faqs, faqSearch, selectedCategory]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async () => {
    try {
      if (editing) {
        await adminApi.put(`faqs/${editing}/`, form);
        setEditing(null);
      } else {
        await adminApi.post("faqs/create/", form);
      }
      setForm({ question: "", answer: "", category: "GENERAL", is_active: true });
      fetchFAQs();
    } catch (err) {
      console.error("Error saving FAQ:", err);
    }
  };

  const handleEdit = (faq) => {
    setEditing(faq.id);
    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      is_active: faq.is_active
    });
  };

  const toggleActive = async (faq) => {
    await adminApi.put(`faqs/${faq.id}/`, { ...faq, is_active: !faq.is_active });
    fetchFAQs();
  };

  if (isLoading) {
    return (
      <div className="manage-faq-page">
        <Navbar />
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <p>Loading FAQs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="manage-faq-page">
      <Navbar />

      {/* Header with Stats Grid */}
      <header className="manage-header">
        <div className="admin-greeting">
          <h1><FaQuestionCircle /> Manage FAQs</h1>
          <p>Edit, add, and organize your knowledge base questions.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <FaQuestionCircle className="stat-icon" />
            <div>
              <h3>{stats.total}</h3>
              <span>Total FAQs</span>
            </div>
          </div>
          <div className="stat-card active">
            <FaToggleOn className="stat-icon" />
            <div>
              <h3>{stats.active}</h3>
              <span>Active</span>
            </div>
          </div>
          <div className="stat-card">
            <FaFilter className="stat-icon" />
            <div>
              <h3>{stats.categories}</h3>
              <span>Categories</span>
            </div>
          </div>
        </div>
      </header>

      <div className="manage-faq-card">
        {/* Form Section */}
        <section className="manage-form-section">
          <h2><FaPlus /> {editing ? "Edit FAQ" : "Add New FAQ"}</h2>
          <div className="manage-form">
            <input 
              name="question" 
              value={form.question} 
              onChange={handleChange} 
              placeholder="Enter the question..."
              required 
            />
            <textarea 
              name="answer" 
              value={form.answer} 
              onChange={handleChange} 
              placeholder="Enter the detailed answer..."
              required 
            />
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="GENERAL">General</option>
              <option value="IT">IT Support</option>
              <option value="HR">HR Support</option>
              <option value="FACILITIES">Facilities</option>
            </select>
            <label>
              Active <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange}/>
            </label>
            <button onClick={handleSubmit}>
              {editing ? "Update FAQ" : "Add FAQ"}
            </button>
          </div>
          <button 
            className="back-button" 
            onClick={() => navigate('/admin/dashboard')}
          >
            ← Back to Dashboard
          </button>
        </section>

        {/* Table Section */}
        <section className="manage-table-section">
          <h2>FAQ List</h2>
          <div className="faq-controls">
            <div className="control-group">
              <FaSearch className="control-icon" />
              <input
                placeholder="Search FAQs..."
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
              />
            </div>
            <div className="control-group">
              <FaFilter className="control-icon" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                <option value="GENERAL">General</option>
                <option value="IT">IT Support</option>
                <option value="HR">HR Support</option>
                <option value="FACILITIES">Facilities</option>
              </select>
            </div>
          </div>

          {filteredFaqs.length ? (
            <div className="faqs-grid">
              {filteredFaqs.map(f => (
                <div key={f.id} className={`faq-card ${f.is_active ? 'active' : 'inactive'}`}>
                  <div className="faq-header">
                    <h3 className="faq-question">{f.question}</h3>
                    <div className="faq-status">
                      <span className={`status-badge ${f.is_active ? 'active' : 'inactive'}`}>
                        {f.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                  <p className="faq-answer">{f.answer}</p>
                  <div className="faq-meta">
                    <span className="faq-category">{f.category}</span>
                    <span className="faq-id">ID: {f.id}</span>
                  </div>
                  <div className="faq-actions">
                    <button onClick={() => handleEdit(f)} className="edit-btn">
                      <FaEdit /> Edit
                    </button>
                    <button onClick={() => toggleActive(f)} className="toggle-btn">
                      {f.is_active ? <FaToggleOff /> : <FaToggleOn />}
                      {f.is_active ? "Disable" : "Enable"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-faqs">
              <FaQuestionCircle size={48} />
              <p>No FAQs found matching your criteria.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}