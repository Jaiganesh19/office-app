import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import icon from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";
import { OFFICE } from "../../utils/geo";

const officeIcon = L.icon({ iconUrl: icon, shadowUrl: shadow, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [0, -34] });

export default function EmployeeMap({ people, radius }) {
  const box = useRef(null);
  const map = useRef(null);
  const circle = useRef(null);
  const markers = useRef(new Map());

  useEffect(() => {
    map.current = L.map(box.current).setView([13.0827, 80.2707], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map.current);
    L.marker(OFFICE, { icon: officeIcon }).addTo(map.current).bindPopup("<b>Office</b>");
    circle.current = L.circle(OFFICE, { radius: 100 }).addTo(map.current);
    map.current.on("click", (e) => console.log(e.latlng.lat, e.latlng.lng));
    return () => { map.current.remove(); markers.current.clear(); };
  }, []);

  useEffect(() => { circle.current.setRadius(radius); }, [radius]);

  useEffect(() => {
    const shown = new Set();
    people.filter((p) => p.position).forEach((p) => {
      shown.add(p.uid);
      let marker = markers.current.get(p.uid);
      if (!marker) {
        marker = L.circleMarker(p.position, { radius: 9, fillOpacity: 0.9 }).bindPopup("").addTo(map.current);
        markers.current.set(p.uid, marker);
      }
      const text = document.createElement("div");
      text.style.whiteSpace = "pre-line";
      text.textContent = p.details; // plain text, so names cannot inject HTML
      marker.setLatLng(p.position).setStyle({ color: p.color }).setPopupContent(text);
    });
    markers.current.forEach((marker, uid) => {
      if (!shown.has(uid)) { marker.remove(); markers.current.delete(uid); }
    });
  }, [people]);

  function fit() {
    const points = people.filter((p) => p.position).map((p) => p.position);
    map.current.fitBounds([OFFICE, ...points], { maxZoom: 17, padding: [30, 30] });
  }

  return (
    <div className="map-card">
      <h3>Employee Location Map</h3>
      <p><button onClick={() => map.current.setView(OFFICE, 17)}>Locate office</button>{" "}
        <button onClick={fit}>Fit all</button></p>
      <div ref={box} className="map" />
      <p>Map Provider: OpenStreetMap</p>
    </div>
  );
}