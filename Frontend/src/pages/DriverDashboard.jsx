import { useNavigate } from "react-router-dom";
import DriverMap from "../components/DriverMap";

export default function DriverDashboard() {
  const navigate = useNavigate();
  return (
    <div className="driver-screen">
      <div style={{ position: "absolute", top: 10, right: 10, zIndex: 2000 }}>
         <button className="ghost-btn" style={{ background: "rgba(0,0,0,0.5)", color: "white" }} onClick={() => {
           localStorage.removeItem("user");
           navigate("/");
         }}>Logout</button>
      </div>
      <div className="driver-map-area">
        <DriverMap />
      </div>
    </div>
  );
}