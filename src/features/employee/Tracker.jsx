import { useEffect, useState } from "react";
import { ref, remove, serverTimestamp, set } from "firebase/database";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import useValue from "../../hooks/useValue";
import { dayStartOf, formatTime } from "../../utils/time";

export default function Tracker() {
  const { user } = useAuth();
  const last = useValue(`lastCheckIn/${user.uid}`);
  return last?.id ? <Session key={last.id} uid={user.uid} id={last.id} /> : null;
}

function Session({ uid, id }) {
  const record = useValue(`attendance/${id}`);
  const [status, setStatus] = useState("Starting location tracking...");
  const active = Boolean(record?.checkInAt && !record.checkOutAt && record.dayStart === dayStartOf(Date.now()));

  useEffect(() => {
    if (!active) return;
    const node = ref(db, `liveLocations/${uid}`);
    let sent = 0;
    let stopped = false;
    const send = async ({ coords }) => {
      if (stopped || Date.now() - sent < 10000) return;
      sent = Date.now();
      try {
        await set(node, { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy, updatedAt: serverTimestamp() });
        setStatus(`Tracking on. Last sent ${formatTime(Date.now())}, accuracy ${Math.round(coords.accuracy)} m`);
      } catch {
        setStatus("Could not send location.");
      }
    };
    const fail = (e) => setStatus(e.code === 1 ? "Location permission denied." : "GPS unavailable.");
    const options = { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 };
    const watch = navigator.geolocation.watchPosition(send, fail, options);
    const timer = setInterval(() => navigator.geolocation.getCurrentPosition(send, fail, options), 30000);
    return () => {
      stopped = true;
      navigator.geolocation.clearWatch(watch);
      clearInterval(timer);
      remove(node).catch(() => {});
    };
  }, [active, uid]);

  return active ? <p className="tracking" role="status">{status} Keep this tab open.</p> : null;
}