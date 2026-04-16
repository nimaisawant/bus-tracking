import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import StudentMap from "../components/StudentMap";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [buses, setBuses] = useState([]);
  const [routesMap, setRoutesMap] = useState({});
  const [selectedBusId, setSelectedBusId] = useState(null);

  useEffect(() => {
    // Fetch currently active buses so student can pick one
    axios.get("http://localhost:8081/api/bus/all").then(async res => {
      setBuses(res.data);
      
      const newRoutesMap = {};
      for (const bus of res.data) {
        try {
          const routeRes = await axios.get(`http://localhost:8081/api/bus/${bus.busId}/route`);
          const stops = routeRes.data;
          if (stops.length === 0) {
            newRoutesMap[bus.busId] = "No stops configured yet.";
          } else {
            // Build the string without emojis!
            const stopStrings = stops.map((st, i) => {
              return `${st.stopName}`;
            });
            newRoutesMap[bus.busId] = stopStrings.join(" ➔ ");
          }
        } catch(e) {
          newRoutesMap[bus.busId] = "No stops configured yet.";
        }
      }
      setRoutesMap(newRoutesMap);

    }).catch(err => console.error("Error fetching buses:", err));
  }, []);

  if (selectedBusId) {
    return (
      <div className="driver-screen">
        <div style={{ position: "absolute", top: 10, right: 10, zIndex: 2000 }}>
          <button className="ghost-btn" style={{ background: "rgba(0,0,0,0.5)", color: "white", marginRight: "10px" }} onClick={() => setSelectedBusId(null)}>← Select Another Bus</button>
        </div>
        
        <div className="driver-map-area">
          <StudentMap busId={selectedBusId} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell" style={{ overflowY: "auto", padding: "20px" }}>
      <main className="mobile-page" style={{ maxWidth: "800px", margin: "0 auto", paddingBottom: "100px" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2>Student Dashboard</h2>
          <button className="hero-btn" onClick={() => {
            localStorage.removeItem("user");
            navigate("/");
          }} style={{ padding: "8px 16px" }}>Logout</button>
        </div>

        <div className="card">
          <div className="card-inner">
            <h3 style={{ margin: "0 0 15px 0", color: "#333" }}>Select a Bus to Track Live</h3>
            {buses.length === 0 ? <p>There are no active buses transmitting live locations right now.</p> : (
               <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                 {buses.map(bus => (
                   <button 
                      key={bus.busId} 
                      onClick={() => setSelectedBusId(bus.busId)}
                      style={{ padding: "15px", background: "#f9fafb", border: "1px solid #d1d5db", borderRadius: "8px", textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: "8px", transition: "transform 0.1s" }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.01)"}
                      onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                    >
                     <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                       <span style={{ fontWeight: "bold", fontSize: "18px" }}>{bus.busId} (Driver: {bus.driverName || "Active"})</span>
                       <span style={{ color: "#3b82f6", fontWeight: "bold" }}>Track Location →</span>
                     </div>
                     <span style={{ fontSize: "12px", color: "#4b5563", background: "#e5e7eb", padding: "5px 10px", borderRadius: "10px", display: "inline-block" }}>
                       {routesMap[bus.busId] || "Loading route..."}
                     </span>
                   </button>
                 ))}
               </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}