import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Elements/Navbar"; // Add Navbar for consistency
import { 
  FaBookOpen, 
  FaPlus, 
  FaSearch, 
  FaFilter, 
  FaEdit, 
  FaToggleOn, 
  FaToggleOff 
} from "react-icons/fa"; // Add icons
import adminApi from "../api/adminFaqApi";
import "../Style/ManageKB.css";

export default function ManageKB() {
  const navigate = useNavigate();
  const [kbItems, setKbItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [kbSearch, setKbSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "GENERAL",
    is_active: true
  });

  // Add stats for header consistency
  const stats = useMemo(() => ({
    total: kbItems.length,
    active: kbItems.filter(item => item.is_active).length,
    categories: [...new Set(kbItems.map(item => item.category))].length,
  }), [kbItems]);

  // Fetch KB items (admin)
  const fetchKB = async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.get("kb/admin/");
      setKbItems(res.data);
    } catch (err) {
      console.error("Error fetching KB items:", err);
      setKbItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKB();
  }, []);

  const filteredKbItems = useMemo(() => {
    return kbItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "ALL" || item.category === selectedCategory;
      const matchesSearch =
        item.title.toLowerCase().includes(kbSearch.toLowerCase()) ||
        item.content.toLowerCase().includes(kbSearch.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [kbItems, kbSearch, selectedCategory]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async () => {
    try {
      if (editing) {
        await adminApi.put(`kb/${editing}/`, form);
        setEditing(null);
      } else {
        await adminApi.post("kb/add/", form);
      }
      setForm({ title: "", content: "", category: "GENERAL", is_active: true });
      fetchKB();
    } catch (err) {
      console.error("Error saving KB item:", err);
    }
  };

  const handleEdit = (item) => {
    setEditing(item.id);
    setForm({
      title: item.title,
      content: item.content,
      category: item.category,
      is_active: item.is_active
    });
  };

  const toggleActive = async (item) => {
    try {
      await adminApi.put(`kb/${item.id}/`, { ...item, is_active: !item.is_active });
      fetchKB();
    } catch (err) {
      console.error("Error updating KB status:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="manage-kb-page">
        <Navbar />
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <p>Loading KB Items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="manage-kb-page">
      <Navbar />

      {/* Header with Stats Grid */}
      <header className="manage-header">
        <div className="admin-greeting">
          <h1><FaBookOpen /> Manage Knowledge Base</h1>
          <p>Update, add, and organize your knowledge base articles.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <FaBookOpen className="stat-icon" />
            <div>
              <h3>{stats.total}</h3>
              <span>Total Articles</span>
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

      <div className="manage-kb-card">
        {/* Form Section */}
        <section className="manage-form-section">
          <h2><FaPlus /> {editing ? "Edit Article" : "Add New Article"}</h2>
          <div className="manage-form">
            <input
              name="title"
              placeholder="Enter the article title..."
              value={form.title}
              onChange={handleChange}
              required
            />
            <textarea
              name="content"
              placeholder="Enter the article content..."
              value={form.content}
              onChange={handleChange}
              required
            />
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="GENERAL">General</option>
              <option value="IT">IT Support</option>
              <option value="HR">HR Support</option>
              <option value="FACILITIES">Facilities</option>
            </select>
            <label>
              Active
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
              />
            </label>
            <button onClick={handleSubmit}>
              {editing ? "Update Article" : "Add Article"}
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
          <h2>Article List</h2>
          <div className="kb-controls">
            <div className="control-group">
              <FaSearch className="control-icon" />
              <input
                placeholder="Search KB items..."
                value={kbSearch}
                onChange={(e) => setKbSearch(e.target.value)}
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

          {filteredKbItems.length ? (
            <div className="kb-grid">
              {filteredKbItems.map((k) => (
                <div key={k.id} className={`kb-card ${k.is_active ? 'active' : 'inactive'}`}>
                  <div className="kb-header">
                    <h3 className="kb-title">{k.title}</h3>
                    <div className="kb-status">
                      <span className={`status-badge ${k.is_active ? 'active' : 'inactive'}`}>
                        {k.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                  <p className="kb-content">{k.content.substring(0, 150)}...</p>
                  <div className="kb-meta">
                    <span className="kb-category">{k.category}</span>
                    <span className="kb-id">ID: {k.id}</span>
                  </div>
                  <div className="kb-actions">
                    <button onClick={() => handleEdit(k)} className="edit-btn">
                      <FaEdit /> Edit
                    </button>
                    <button onClick={() => toggleActive(k)} className="toggle-btn">
                      {k.is_active ? <FaToggleOff /> : <FaToggleOn />}
                      {k.is_active ? "Disable" : "Enable"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-kb-items">
              <FaBookOpen size={48} />
              <p>No KB items found matching your criteria.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}