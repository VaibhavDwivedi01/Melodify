import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Login({ onSuccess }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await api.post("/auth/login", {
        username: identifier,
        email: identifier,
        password
      });
      onSuccess(response.data.user);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to log in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card card animate-fade-in-up" style={{ marginTop: "40px" }}>
      <div className="text-center mb-4">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))", marginBottom: "16px" }}>
           <path d="M9 18V5l12-2v13"></path>
           <circle cx="6" cy="18" r="3"></circle>
           <circle cx="18" cy="16" r="3"></circle>
        </svg>
        <h2>Welcome Back</h2>
        <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>Sign in to continue to Melodify.</p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Email or Username</label>
          <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} required placeholder="john@example.com" />
        </div>
        <div className="input-group">
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
        </div>
        
        {error && <div className="alert mt-4">{error}</div>}
        
        <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "8px" }} disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
      
      <div className="text-center mt-4">
        <p style={{ color: "var(--text-secondary)" }}>
          Don't have an account? <Link to="/register" style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: "600" }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
