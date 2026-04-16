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
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import axios from "axios";
import { createCustomIcon } from "../pages/AdminDashboard";

const startIcon = createCustomIcon("#22c55e"); // Green
const endIcon = createCustomIcon("#ef4444"); // Red
const stopIcon = createCustomIcon("#3b82f6"); // Blue
const busIcon = createCustomIcon("#f59e0b"); // Yellow

function FitMap({ studentPos, targetBus, firstLoad }) {
  const map = useMap();

  useEffect(() => {
    // Only fit bounds on the VERY first time we acquire both student and bus location.
    if (studentPos && targetBus && firstLoad.current) {
      const allPoints = [studentPos, [targetBus.lat, targetBus.lng]];
      const bounds = L.latLngBounds(allPoints);
      map.fitBounds(bounds, { padding: [50, 50] });
      firstLoad.current = false; // Disable auto-zooming forever for this session!
    }
  }, [studentPos, targetBus, map, firstLoad]);

  return null;
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.asin(Math.sqrt(a));
  return R * c;
}

export default function StudentMap({ busId }) {
  const [studentPos, setStudentPos] = useState(null);
  const [targetBus, setTargetBus] = useState(null);
  const [routeStops, setRouteStops] = useState([]);
  
  const watchIdRef = useRef(null);
  const firstLoad = useRef(true);

  // Load student geolocation
  useEffect(() => {
    if (!navigator.geolocation) return;
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => setStudentPos([pos.coords.latitude, pos.coords.longitude]),
      (err) => console.error(err),
      { enableHighAccuracy: true }
    );
    return () => navigator.geolocation.clearWatch(watchIdRef.current);
  }, []);

  // Fetch static route stops and initial bus position
  useEffect(() => {
    axios.get(`http://localhost:8081/api/bus/${busId}/route`).then((res) => {
      setRouteStops(res.data);
    }).catch(err => console.error("Could not fetch route stops", err));

    axios.get("http://localhost:8081/api/bus/all").then((res) => {
      const bus = res.data.find(b => b.busId === busId);
      if (bus) setTargetBus(bus);
    }).catch(err => console.error(err));

    // WebSocket for continuous live location
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8081/ws"),
      onConnect: () => {
        client.subscribe("/topic/buses", (message) => {
          const freshBuses = JSON.parse(message.body);
          const theBus = freshBuses.find(b => b.busId === busId);
          if (theBus) setTargetBus(theBus);
        });
      },
    });
    client.activate();

    return () => client.deactivate();
  }, [busId]);

  return (
    <div style={{ height: "100%", width: "100%", position: "relative" }}>
      <MapContainer
        center={studentPos || [12.9716, 77.5946]}
        zoom={12}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {studentPos && (
          <Marker position={studentPos}>
            <Popup>You are here</Popup>
          </Marker>
        )}

        {targetBus && (
          <Marker position={[targetBus.lat, targetBus.lng]} icon={busIcon}>
            <Popup>
              <strong>{targetBus.busId} (LIVE)</strong><br/>
              Speed: {targetBus.speedKmh} km/h<br/>
              {studentPos && (
                <span>
                  Distance to you: {haversineDistance(studentPos[0], studentPos[1], targetBus.lat, targetBus.lng).toFixed(2)} km
                </span>
              )}
            </Popup>
          </Marker>
        )}

        {/* Dynamic Route Stops configured by the Admin */}
        {routeStops.map((st, index) => {
          let icon = stopIcon;
          if (index === 0) icon = startIcon;
          if (index === routeStops.length - 1 && index !== 0) icon = endIcon;

          return (
            <Marker key={st.stopOrder} position={[st.lat, st.lng]} icon={icon}>
               <Popup>
                 <b>Stop {st.stopOrder}:</b> {st.stopName}
               </Popup>
            </Marker>
          )
        })}

        <FitMap studentPos={studentPos} targetBus={targetBus} firstLoad={firstLoad} />
      </MapContainer>
    </div>
  );
}