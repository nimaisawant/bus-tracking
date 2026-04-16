import { useNavigate } from "react-router-dom";
import RoleCard from "../components/home/RoleCard";

export default function RoleSelectionPage() {
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <main className="mobile-page">
        <div className="section-gap">
          <div className="switch-row">
            <button className="ghost-btn" onClick={() => navigate("/")}>
              ← Back
            </button>
          </div>

          <div className="roles-header card">
            <div className="card-inner">
              <div className="roles-title">Choose Your Role</div>
              <div className="roles-text">
                Continue as Student, Driver, or Admin
              </div>
            </div>
          </div>

          <RoleCard
            title="Student"
            subtitle="Track bus, see ETA, get alerts"
            icon="🎓"
            onSignup={() => navigate("/signup", { state: { role: "student" } })}
            onLogin={() => navigate("/login", { state: { role: "student" } })}
          />

          <RoleCard
            title="Driver"
            subtitle="Start trip, share live location"
            icon="🚌"
            onSignup={() => navigate("/signup", { state: { role: "driver" } })}
            onLogin={() => navigate("/login", { state: { role: "driver" } })}
          />

          <RoleCard
            title="Admin"
            subtitle="Manage routes, buses, and alerts"
            icon="👨‍💼"
            onSignup={() => navigate("/signup", { state: { role: "admin" } })}
            onLogin={() => navigate("/login", { state: { role: "admin" } })}
          />
        </div>
      </main>
    </div>
  );
}