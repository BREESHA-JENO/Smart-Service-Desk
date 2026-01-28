import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  FaQuestionCircle, 
  FaSearch, 
  FaUserPlus, 
  FaSignInAlt,
  FaSpinner,
  FaChevronDown,
  FaChevronUp,
  FaUserCircle, // For profile icon
  FaSignOutAlt // For logout icon
} from "react-icons/fa";
import { getFaqs } from "../api/kbApi";
import { searchKB } from "../api/ragApi";
import { useAuth } from "../context/AuthContext";
import "../Style/Home.css";

export default function Home() {
  const [faqs, setFaqs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [faqSearch, setFaqSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [openFaqId, setOpenFaqId] = useState(null);
  const { user, logout } = useAuth(); // Add logout back

  const navigate = useNavigate();

  useEffect(() => {
    setIsLoading(true);
    getFaqs()
      .then((data) => {
        setFaqs(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching FAQs:", err);
        setFaqs([]);
        setIsLoading(false);
      });
  }, []);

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

  const groupedFaqs = useMemo(() => {
    return filteredFaqs.reduce((acc, faq) => {
      acc[faq.category] = acc[faq.category] || [];
      acc[faq.category].push(faq);
      return acc;
    }, {});
  }, [filteredFaqs]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const data = await searchKB(query);
      setAnswer(data.answer || "No answer found.");
    } catch {
      setAnswer("Sorry, something went wrong.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleContactAgent = () => {
    console.log("Current user:", user);
    if (!user) {
      // Go to login page with redirect
      navigate("/login", {
        state: {
          redirectTo: "/user/create-ticket",
          prefillDescription: `${query}\n\n${answer}`,
        },
      });
    } else {
      // Already logged in, go directly to create ticket
      navigate("/user/create-ticket", {
        state: { prefillDescription: `${query}\n\n${answer}` },
      });
    }
  };

  const handleLogin = () => navigate("/login");
  const handleRegister = () => navigate("/register");

  const handleLogout = () => {
    logout(); // Call your auth logout
    navigate("/"); // Redirect to home (now guest mode)
  };

  const toggleFaq = (id) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  return (
    <div className="home-page">
      {/* Header */}
      <header className="home-header">
        <div className="home-greeting">
          <h1><FaQuestionCircle /> Welcome to Service Desk</h1>
          <p>Search our knowledge base or contact support for assistance.</p>
        </div>
        {user ? (
          <div className="user-actions">
            <div className="user-welcome">
              <FaUserCircle className="user-icon" />
              Welcome, {user.name || "User"}!
            </div>
            <button onClick={handleLogout} className="logout-btn">
              <FaSignOutAlt /> Logout
            </button>
          </div>
        ) : (
          <div className="auth-buttons">
            <button onClick={handleLogin} className="login-btn">
              <FaSignInAlt /> Login
            </button>
            <button onClick={handleRegister} className="register-btn">
              <FaUserPlus /> Register
            </button>
          </div>
        )}
      </header>

      {/* Main Content - Two Column Layout */}
      <main className="home-main">
        {/* Left: FAQ Sidebar */}
        <section className="faq-section">
          <h2><FaQuestionCircle /> FAQs</h2>
          <div className="faq-controls">
            <input
              placeholder="Search FAQs..."
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              className="faq-search-input"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="faq-category-select"
            >
              <option value="ALL">All Categories</option>
              <option value="IT">IT Support</option>
              <option value="HR">HR Support</option>
              <option value="FACILITIES">Facilities</option>
              <option value="GENERAL">General</option>
            </select>
          </div>

          {isLoading ? (
            <div className="loading-spinner">
              <FaSpinner className="spinner-icon" />
              <p>Loading FAQs...</p>
            </div>
          ) : Object.keys(groupedFaqs).length ? (
            <div className="grouped-faqs">
              {Object.entries(groupedFaqs).map(([cat, items]) => (
                <div key={cat} className="faq-category">
                  <h3>{cat.replace("_", " ")}</h3>
                  <ul className="faq-list">
                    {items.map((faq) => (
                      <li key={faq.id} className="faq-item">
                        <div 
                          className="faq-question-wrapper"
                          onClick={() => toggleFaq(faq.id)}
                        >
                          <h4 className="faq-question">{faq.question}</h4>
                          <span className="faq-toggle-icon">
                            {openFaqId === faq.id ? <FaChevronUp /> : <FaChevronDown />}
                          </span>
                        </div>
                        <div className={`faq-answer-wrapper ${openFaqId === faq.id ? 'open' : ''}`}>
                          <p className="faq-answer">{faq.answer}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <FaQuestionCircle size={48} />
              <p>No FAQs found matching your search.</p>
            </div>
          )}
        </section>

        {/* Right: RAG Search */}
        <section className="search-section">
          <h2><FaSearch /> Search Knowledge Base</h2>
          <div className="search-form">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything..."
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              disabled={isSearching}
              className="search-input"
            />
            <button onClick={handleSearch} disabled={isSearching} className="search-btn">
              {isSearching ? <FaSpinner className="spinner-icon" /> : <FaSearch />}
              {isSearching ? "Searching..." : "Search"}
            </button>
          </div>

          {isSearching ? (
            <div className="loading-spinner">
              <FaSpinner className="spinner-icon" />
              <p>Searching knowledge base...</p>
            </div>
          ) : answer ? (
            <div className="search-result">
              <h3>Answer:</h3>
              <p className="answer-text">{answer}</p>
              <button onClick={handleContactAgent} className="contact-btn">
                Still can’t find the answer? Contact Agent
              </button>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}