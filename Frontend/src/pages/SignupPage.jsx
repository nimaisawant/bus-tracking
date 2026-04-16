import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

export default function SignupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = location.state?.role || "student";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [usn, setUsn] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (role !== "student") {
      alert("Only student signup is currently supported locally. For Drivers, use DRV-101 in DB.");
      return;
    }
    setError("");

    try {
      await axios.post(`http://localhost:8081/api/auth/${role}/signup`, {
        name,
        email,
        usn,
        password
      });
      alert("Registered successfully! Please login.");
      navigate("/login", { state: { role } });
    } catch (err) {
      setError(err.response?.data || "Signup failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-phone">
        <div className="auth-glow"></div>

        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-logo-wrap">
            <div className="auth-logo-box">🚌</div>
          </div>

          <h1 className="auth-brand">Create Account</h1>
          <p className="auth-tag">Sign up as {role}</p>
          
          {error && <p style={{color: 'red', textAlign: 'center'}}>{error}</p>}

          <div className="auth-field-group">
            <label className="auth-label">NAME</label>
            <input
              type="text"
              className="auth-input"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {role === "student" && (
            <div className="auth-field-group">
              <label className="auth-label">USN / REGISTRATION NUMBER</label>
              <input
                type="text"
                className="auth-input"
                placeholder="Ex: 4XX20CS120"
                value={usn}
                onChange={(e) => setUsn(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field-group">
            <label className="auth-label">EMAIL</label>
            <input
              type="email"
              className="auth-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field-group">
            <label className="auth-label">PASSWORD</label>
            <input
              type="password"
              className="auth-input"
              placeholder="Create password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            Sign Up <span>→</span>
          </button>

          <p className="auth-footer">
            Already have an account?{" "}
            <button type="button" className="auth-link-btn" onClick={() => navigate("/login", { state: { role } })}>
              Login
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}