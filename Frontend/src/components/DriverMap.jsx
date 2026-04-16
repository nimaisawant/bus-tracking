import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";

// Reuse the utility for colored SVG markers
export const createCustomIcon = (color) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32px" height="32px"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;
  return L.divIcon({
    className: "custom-pin",
    html: svg,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

const startIcon = createCustomIcon("#22c55e"); // Green
const endIcon = createCustomIcon("#ef4444"); // Red
const stopIcon = createCustomIcon("#3b82f6"); // Blue
const driverIcon = createCustomIcon("#f59e0b"); // Yellow

function FitMap({ driverPos, firstLoad }) {
  const map = useMap();
  useEffect(() => {
    if (driverPos && firstLoad.current) {
      map.setView(driverPos, 16);
      firstLoad.current = false;
    }
  }, [driverPos, map, firstLoad]);
  return null;
}

export default function DriverMap() {
  const [driverPos, setDriverPos] = useState([12.9716, 77.5946]);
  const [isTripActive, setIsTripActive] = useState(false);
  const [stops, setStops] = useState([]);
  
  const watchIdRef = useRef(null);
  const firstLoad = useRef(true);

  const busId = JSON.parse(localStorage.getItem('user'))?.assignedBusId || "BUS-101";

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        setDriverPos([pos.coords.latitude, pos.coords.longitude]);
      });
    }

    axios.get(`http://localhost:8081/api/bus/${busId}/route`).then(res => {
      setStops(res.data);
    }).catch(err => console.error(err));
  }, [busId]);

  const startTrip = async () => {
    setIsTripActive(true);
    firstLoad.current = true; // allow snapping map to real pos

    if (!navigator.geolocation) return;
    
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setDriverPos(coords);
        
        axios.post("http://localhost:8081/api/bus/location", {
          busId: busId,
          routeId: "ROUTE_" + busId,
          lat: coords[0],
          lng: coords[1],
          speedKmh: pos.coords.speed ? (pos.coords.speed * 3.6).toFixed(1) : 25
        }).catch(err => console.error("Failed to update location"));
      },
      (err) => console.error(err),
      { enableHighAccuracy: true }
    );
  };

  const endTrip = () => {
    setIsTripActive(false);
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
  };

  return (
    <div style={{ height: "100%", width: "100%", position: "relative" }}>
      
      {/* Overlay to control Trip */}
      <div style={{ position: "absolute", bottom: "30px", left: "50%", transform: "translateX(-50%)", zIndex: 1000, background: "rgba(255,255,255,0.95)", padding: "15px", borderRadius: "8px", boxShadow: "0 4px 10px rgba(0,0,0,0.3)", textAlign: "center", minWidth: "250px" }}>
        
        {!isTripActive ? (
          <div>
            <h3 style={{ margin: "0 0 5px 0", fontSize: '18px' }}>Your Assigned Route</h3>
            <p style={{ margin: "0 0 10px 0", fontSize: '12px', color: '#666' }}>Follow the stops on the map.</p>
            
            <button onClick={startTrip} style={{ padding: "10px 20px", background: "#3b82f6", color: "white", border: "none", borderRadius: "5px", fontSize: "16px", cursor: "pointer", width: "100%" }}>Start Trip</button>
          </div>
        ) : (
          <div>
            <h3 style={{ margin: "0 0 10px 0", color: 'green' }}>Broadcasting Live</h3>
            <button onClick={endTrip} style={{ padding: "10px 20px", background: "red", color: "white", border: "none", borderRadius: "5px", fontSize: "16px", cursor: "pointer", width: "100%" }}>End Trip</button>
          </div>
        )}
      </div>

      <MapContainer
        center={driverPos}
        zoom={16}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Live Driver Marker */}
        <Marker position={driverPos} icon={driverIcon}>
          <Popup>{isTripActive ? "You are here" : "Starting Range"}</Popup>
        </Marker>

        {/* Route Stops Markers */}
        {stops.map((st, index) => {
           let icon = stopIcon;
           if (index === 0) icon = startIcon;
           if (index === stops.length - 1 && index !== 0) icon = endIcon;
           
           return (
             <Marker key={st.stopOrder} position={[st.lat, st.lng]} icon={icon}>
                <Popup><b>Stop {st.stopOrder}:</b> {st.stopName}</Popup>
             </Marker>
           );
        })}

        <FitMap driverPos={driverPos} firstLoad={firstLoad} />
      </MapContainer>
    </div>
  );
}