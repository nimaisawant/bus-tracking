import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = location.state?.role || "student"; // Default to student

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (role === "admin") {
      if (username === "admin" && password === "admin") {
        navigate("/admin");
      } else {
        setError("Invalid admin credentials");
      }
      return;
    }

    try {
      const response = await axios.post(`http://localhost:8081/api/auth/${role}/login`, {
        username,
        password
      });
      console.log(response.data);
      // Storing context locally
      localStorage.setItem("user", JSON.stringify(response.data));
      navigate(`/${role}`);
    } catch (err) {
      setError("Invalid credentials");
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

          <h1 className="auth-brand">Login</h1>
          <p className="auth-tag">Continue as {role}</p>
          
          {error && <p style={{color: 'red', textAlign: 'center'}}>{error}</p>}

          <div className="auth-field-group">
            <label className="auth-label">{role === "student" ? "EMAIL" : "USERNAME"}</label>
            <input
              type={role === "student" ? "email" : "text"}
              className="auth-input"
              placeholder={role === "student" ? "student@college.edu" : "Enter username"}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="auth-field-group">
            <label className="auth-label">PASSWORD</label>
            <input
              type="password"
              className="auth-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            Sign In <span>→</span>
          </button>

          <p className="auth-footer">
            Don&apos;t have an account?{" "}
            <button type="button" className="auth-link-btn" onClick={() => navigate("/signup", { state: { role } })}>
              Register
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}