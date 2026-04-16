import { useState, useEffect } from "react";
import { useNavigate, Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import axios from "axios";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export const createCustomIcon = (color) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32px" height="32px"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;
  return L.divIcon({
    className: "custom-pin", html: svg, iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32]
  });
};

const startIcon = createCustomIcon("#22c55e");
const endIcon = createCustomIcon("#ef4444");
const stopIcon = createCustomIcon("#3b82f6");

function AdminMapClicker({ onAddStop }) {
  useMapEvents({
    click(e) { onAddStop(e.latlng); }
  });
  return null;
}

// ------------------------------------------
// PAGE: MANAGE BUSES
// ------------------------------------------
function AdminBuses({ buses }) {
  const [expandedBus, setExpandedBus] = useState(null);
  const [routeStops, setRouteStops] = useState([]);
  
  const handleBusClick = async (busId) => {
    if (expandedBus === busId) {
      setExpandedBus(null);
      return;
    }
    setExpandedBus(busId);
    try {
      const res = await axios.get(`http://localhost:8081/api/bus/${busId}/route`);
      setRouteStops(res.data);
    } catch(e) {
      setRouteStops([]);
    }
  };

  return (
    <div className="card" style={{ marginBottom: "20px" }}>
      <div className="card-inner" style={{ overflowX: "auto" }}>
        <h3 style={{ margin: "0 0 10px 0" }}>Live Bus Route Tracking</h3>
        {buses.length === 0 ? <p>No active buses flowing data right now.</p> : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {buses.map(bus => (
              <div key={bus.busId} style={{ border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden" }}>
                <div 
                  onClick={() => handleBusClick(bus.busId)}
                  style={{ padding: "15px", background: expandedBus === bus.busId ? "#e5e7eb" : "#f9fafb", cursor: "pointer", display: "flex", justifyContent: "space-between", color: "#333" }}
                >
                  <span style={{ fontWeight: "bold" }}>{bus.busId} (Speed: {bus.speedKmh} km/h)</span>
                  <span style={{ color: "#3b82f6" }}>{expandedBus === bus.busId ? "Hide Route ▲" : "View Route ▼"}</span>
                </div>
                
                {expandedBus === bus.busId && (
                  <div style={{ padding: "15px", background: "white", borderTop: "1px solid #ddd" }}>
                    {routeStops.length === 0 ? (
                      <p style={{ color: "red", margin: 0 }}>No stops have been configured for this route yet!</p>
                    ) : (
                      <>
                        <p style={{ margin: "0 0 10px 0", fontSize: "14px", fontWeight: "bold", color: "#333" }}>
                          Route Path: {routeStops.map(s => s.stopName).join(" ➔ ")}
                        </p>
                        <div style={{ height: "250px", width: "100%", borderRadius: "8px", overflow: "hidden", border: "1px solid #ddd" }}>
                          <MapContainer center={[routeStops[0]?.lat || 12.9716, routeStops[0]?.lng || 77.5946]} zoom={13} style={{ height: "100%", width: "100%" }}>
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            {routeStops.map((st, index) => {
                               let icon = stopIcon;
                               if (index === 0) icon = startIcon;
                               if (index === routeStops.length - 1 && index !== 0) icon = endIcon;
                               return (
                                 <Marker key={st.id || st.stopOrder} position={[st.lat, st.lng]} icon={icon}>
                                    <Popup>{st.stopName}</Popup>
                                 </Marker>
                               );
                            })}
                            <Marker position={[bus.lat, bus.lng]}>
                               <Popup><b>Live Location</b></Popup>
                            </Marker>
                          </MapContainer>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------
// PAGE: MANAGE DRIVERS
// ------------------------------------------
function AdminDrivers({ drivers, fetchData }) {
  const [driverName, setDriverName] = useState("");
  const [driverUser, setDriverUser] = useState("");
  const [driverPass, setDriverPass] = useState("");
  const [driverBus, setDriverBus] = useState("");
  const [adminStops, setAdminStops] = useState([]);

  const handleAddStop = (latlng) => {
    setAdminStops(prev => [...prev, {
      id: Date.now(), stopName: prev.length === 0 ? "Starting Point" : `Stop ${prev.length + 1}`, lat: latlng.lat, lng: latlng.lng, stopOrder: prev.length + 1
    }]);
  };

  const updateStopName = (id, newName) => {
    setAdminStops(prev => prev.map(s => s.id === id ? { ...s, stopName: newName } : s));
  };

  const handleRegisterDriver = async (e) => {
    e.preventDefault();
    if (adminStops.length < 2) return alert("Please click on the map to define at least 2 stops for this driver's route before registering!");
    
    try {
      await axios.post("http://localhost:8081/api/auth/driver/signup", {
        name: driverName, username: driverUser, password: driverPass, assignedBusId: driverBus
      });
      const routeId = "ROUTE_" + driverBus;
      await axios.delete(`http://localhost:8081/api/bus/${routeId}/stops`);
      
      for (let i = 0; i < adminStops.length; i++) {
        const stop = adminStops[i];
        await axios.post("http://localhost:8081/api/bus/stop", {
          routeId: routeId, stopOrder: i + 1, stopName: stop.stopName, lat: stop.lat, lng: stop.lng
        });
      }
      alert(`Driver ${driverName} registered with ${adminStops.length} dynamic route stops!`);
      fetchData();
      setDriverName(""); setDriverUser(""); setDriverPass(""); setDriverBus(""); setAdminStops([]);
    } catch (err) {
      alert("Error: " + (err.response?.data || "Could not register"));
    }
  };

  return (
    <>
      <div className="card" style={{ marginBottom: "20px", background: "#f9f9f9" }}>
        <div className="card-inner">
          <h3 style={{ margin: "0 0 15px 0", color: "#333" }}>Register Driver & Build Route</h3>
          <form onSubmit={handleRegisterDriver} style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '20px' }}>
            <input type="text" placeholder="Full Name" value={driverName} onChange={e => setDriverName(e.target.value)} required />
            <input type="text" placeholder="Username" value={driverUser} onChange={e => setDriverUser(e.target.value)} required />
            <input type="password" placeholder="Password" value={driverPass} onChange={e => setDriverPass(e.target.value)} required />
            <input type="text" placeholder="Bus ID (e.g. BUS-808)" value={driverBus} onChange={e => setDriverBus(e.target.value)} required />
            
            <div style={{ gridColumn: 'span 2' }}>
              <p style={{ margin: "10px 0 5px 0", fontSize: '14px', fontWeight: 'bold' }}>Click on the map below to drop pins!</p>
              <div style={{ height: "400px", borderRadius: "8px", overflow: "hidden", border: "2px solid #ddd" }}>
                 <MapContainer center={[12.9716, 77.5946]} zoom={12} style={{ height: "100%", width: "100%" }}>
                   <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                   <AdminMapClicker onAddStop={handleAddStop} />
                   {adminStops.map((st, index) => {
                     let icon = stopIcon;
                     if (index === 0) icon = startIcon;
                     if (index === adminStops.length - 1 && index !== 0) icon = endIcon;
                     return <Marker key={st.id} position={[st.lat, st.lng]} icon={icon}><Popup>{st.stopName}</Popup></Marker>
                   })}
                 </MapContainer>
              </div>

              {adminStops.length > 0 && (
                <div style={{ marginTop: '10px', fontSize: '14px', background: '#e5e7eb', padding: '15px', borderRadius: '5px' }}>
                  <p style={{ margin: "0 0 10px 0", fontWeight: "bold" }}>Edit Stop Names:</p>
                  {adminStops.map((s, idx) => (
                    <div key={s.id} style={{ display: "flex", gap: "10px", marginBottom: "5px", alignItems: "center" }}>
                      <span style={{ fontWeight: "bold", width: "30px" }}>{idx + 1}.</span>
                      <input type="text" value={s.stopName} onChange={(e) => updateStopName(s.id, e.target.value)} style={{ flex: 1, padding: "5px" }} />
                    </div>
                  ))}
                  <button type="button" onClick={() => setAdminStops([])} style={{ marginTop: "10px", color: "white", padding: "8px 16px", background: "#ef4444", border: "none", borderRadius: "5px", cursor: "pointer" }}>Clear All</button>
                </div>
              )}
            </div>
            <button type="submit" style={{ gridColumn: 'span 2', padding: '10px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '5px', marginTop: '10px' }}>Register Driver & Assign Route</button>
          </form>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "20px" }}>
        <div className="card-inner" style={{ overflowX: "auto" }}>
          <h3 style={{ margin: "0 0 10px 0" }}>Registered Drivers</h3>
          <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #ddd" }}>
                <th style={{ padding: "8px" }}>Name</th>
                <th style={{ padding: "8px" }}>Username</th>
                <th style={{ padding: "8px" }}>Assigned Bus</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map(drv => (
                <tr key={drv.driverId} style={{ borderBottom: "1px solid #333" }}>
                  <td style={{ padding: "8px" }}>{drv.name}</td>
                  <td style={{ padding: "8px" }}>{drv.username}</td>
                  <td style={{ padding: "8px" }}>{drv.assignedBusId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// ------------------------------------------
// PAGE: MANAGE STUDENTS
// ------------------------------------------
function AdminStudents({ students }) {
  return (
    <div className="card" style={{ marginBottom: "20px" }}>
      <div className="card-inner" style={{ overflowX: "auto" }}>
        <h3 style={{ margin: "0 0 10px 0" }}>Registered Students</h3>
        <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #ddd" }}>
              <th style={{ padding: "8px" }}>Name</th>
              <th style={{ padding: "8px" }}>Email</th>
              <th style={{ padding: "8px" }}>USN</th>
            </tr>
          </thead>
          <tbody>
            {students.map(stu => (
              <tr key={stu.id || stu.usn} style={{ borderBottom: "1px solid #333" }}>
                <td style={{ padding: "8px" }}>{stu.name}</td>
                <td style={{ padding: "8px" }}>{stu.email}</td>
                <td style={{ padding: "8px" }}>{stu.usn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ------------------------------------------
// MAIN ADMIN DASHBOARD (HUB)
// ------------------------------------------
export default function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [buses, setBuses] = useState([]);
  const [students, setStudents] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const fetchData = () => {
    axios.get("http://localhost:8081/api/auth/students").then(res => setStudents(res.data));
    axios.get("http://localhost:8081/api/auth/drivers").then(res => setDrivers(res.data));
    axios.get("http://localhost:8081/api/bus/all").then(res => setBuses(res.data));
  };

  useEffect(() => {
    fetchData();
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8081/ws"),
      onConnect: () => {
        client.subscribe("/topic/buses", (message) => setBuses(JSON.parse(message.body)));
      },
    });
    client.activate();
    return () => client.deactivate();
  }, []);

  const getLinkStyle = (path) => ({
    flex: 1, textAlign: "center", padding: "20px", borderRadius: "12px", fontSize: "18px", fontWeight: "bold", textDecoration: "none",
    background: location.pathname.includes(path) ? "#3b82f6" : "#f3f4f6",
    color: location.pathname.includes(path) ? "#fff" : "#333",
    border: location.pathname.includes(path) ? "2px solid #2563eb" : "2px solid #ddd",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)", transition: "all 0.2s"
  });

  return (
    <div className="app-shell" style={{ overflowY: "auto", padding: "20px" }}>
      <main style={{ maxWidth: "900px", margin: "0 auto", paddingBottom: "100px" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
          <h2>Admin Control Center</h2>
          <button className="hero-btn" onClick={() => navigate("/")} style={{ padding: "8px 16px" }}>Logout</button>
        </div>

        {/* Horizontal Hub Links - Bigger and Spaced out! */}
        <div style={{ display: "flex", gap: "25px", marginBottom: "40px", justifyContent: "space-between" }}>
          <Link to="/admin/buses" style={getLinkStyle("buses")}>Manage Buses</Link>
          <Link to="/admin/drivers" style={getLinkStyle("drivers")}>Manage Drivers</Link>
          <Link to="/admin/students" style={getLinkStyle("students")}>Manage Students</Link>
        </div>

        {/* Sub-Page Content */}
        <Routes>
          <Route path="/" element={<Navigate to="buses" replace />} />
          <Route path="buses" element={<AdminBuses buses={buses} />} />
          <Route path="drivers" element={<AdminDrivers drivers={drivers} fetchData={fetchData} />} />
          <Route path="students" element={<AdminStudents students={students} />} />
        </Routes>

      </main>
    </div>
  );
}