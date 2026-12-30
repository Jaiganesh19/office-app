import { useEffect, useState } from "react";
import { ref, set } from "firebase/database";
import { db } from "../../firebase";
import useValue from "../../hooks/useValue";
import { serverOffset } from "../../services/attendanceService";
import { dayStartOf, formatTime, lateMinutes } from "../../utils/time";
import { distance, OFFICE } from "../../utils/geo";
import EmployeeMap from "./EmployeeMap";

const colors = { onsite: "#16a34a", wfh: "#2563eb", outside: "#dc2626", stale: "#f59e0b", "checked out": "#64748b", unavailable: "#000" };

export default function LiveMap() {
  const staff = useValue("staff") || {};
  const records = useValue("attendance") || {};
  const live = useValue("liveLocations") || {};
  const holidays = useValue("holidays") || {};
  const radius = useValue("settings/office")?.radius || 100;
  const [now, setNow] = useState(Date.now());
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("");
  const [state, setState] = useState("");
  const [newRadius, setNewRadius] = useState("");

  useEffect(() => {
    let timer;
    serverOffset().then((o) => {
      const tick = () => setNow(Date.now() + o);
      tick();
      timer = setInterval(tick, 15000);
    });
    return () => clearInterval(timer);
  }, []);

  const people = Object.values(records).filter((r) => r.dayStart === dayStartOf(now)).map((r) => {
    const s = staff[r.uid] || {};
    const gps = r.checkOutAt ? r.checkOutLocation : live[r.uid];
    const metres = gps ? distance(OFFICE, gps) : null;
    let status = r.workMode;
    if (r.checkOutAt) status = "checked out";
    else if (!gps) status = "unavailable";
    else if (now - gps.updatedAt > 120000) status = "stale";
    else if (r.workMode === "onsite" && metres > radius) status = "outside";
    return {
      uid: r.uid, name: s.name || "", mode: r.workMode, status, color: colors[status],
      position: gps ? { lat: gps.lat, lng: gps.lng } : null,
      details: [
        `${s.name} (${r.employeeId})`, s.departmentId, `Mode: ${r.workMode}`, `Status: ${status}`,
        `Check-in: ${formatTime(r.checkInAt)} (${lateMinutes(r, holidays)} min late)`,
        `Last update: ${formatTime(r.checkOutAt || gps?.updatedAt)}`,
        gps ? `Accuracy: ${Math.round(gps.accuracy)} m\nDistance: ${metres} m` : "No location",
      ].join("\n"),
    };
  }).filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) &&
    (!mode || p.mode === mode) && (!state || p.status === state));

  return (
    <>
      <h1>Employee Attendance System</h1>
      <p>Live Employee Location Tracking</p>
      <input placeholder="Search employee" value={search} onChange={(e) => setSearch(e.target.value)} />{" "}
      <select value={mode} onChange={(e) => setMode(e.target.value)}>
        <option value="">All modes</option><option value="onsite">Onsite</option><option value="wfh">WFH</option>
      </select>{" "}
      <select value={state} onChange={(e) => setState(e.target.value)}>
        <option value="">All statuses</option>
        {Object.keys(colors).map((c) => <option key={c}>{c}</option>)}
      </select>
      <p>{Object.entries(colors).map(([k, c]) => <span key={k} style={{ color: c, marginRight: 12 }}>● {k}</span>)}</p>
      <EmployeeMap people={people} radius={radius} />
      <ul>{people.map((p) => <li key={p.uid}>{p.name}: {p.status}</li>)}</ul>
      <p>Geofence radius: {radius} m{" "}
        <input type="number" min="10" max="5000" placeholder="New radius" value={newRadius} onChange={(e) => setNewRadius(e.target.value)} />{" "}
        <button onClick={() => newRadius >= 10 && newRadius <= 5000 &&
          set(ref(db, "settings/office/radius"), Number(newRadius)).then(() => setNewRadius(""))}>Save radius</button>
      </p>
    </>
  );
}