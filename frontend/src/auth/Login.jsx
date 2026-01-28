import { useState, useContext } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { login as loginApi } from "../api/authApi";
import { AuthContext } from "../context/AuthContext";
import "../Style/Login.css";

export default function Login() {
  const { login: loginContext } = useContext(AuthContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation(); 

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  try {
    const res = await loginApi({ username, password });

    loginContext(res.data);

    const role = res.data.user.role;

    const redirectTo = location.state?.redirectTo;
    const prefillDescription = location.state?.prefillDescription;

    if (role === 1) {
      navigate("/admin/dashboard");
    } else if (role === 3) {
      navigate("/agent");
    } else {
      if (redirectTo) {
        navigate(redirectTo, {
          state: { prefillDescription },
        });
      } else {
        navigate("/user");
      }
    }

  } catch (err) {
    setError(err.response?.data?.detail || "Invalid credentials");
  }
};

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h2>Service Desk Login</h2>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}

          <input
            type="text"
            placeholder="Username / Employee ID"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="login-btn">
            Sign In
          </button>
        </form>

        <div className="login-footer">
          Don’t have an account?{" "}
          <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  );
}
