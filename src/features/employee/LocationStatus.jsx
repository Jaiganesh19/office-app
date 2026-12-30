import { useAuth } from "../../context/AuthContext";
import useValue from "../../hooks/useValue";
import { distance, OFFICE } from "../../utils/geo";
import { formatTime } from "../../utils/time";

export default function LocationStatus() {
  const { user } = useAuth();
  const gps = useValue(`liveLocations/${user.uid}`);
  if (!gps) return <p>Loading...</p>;

  return (
    <>
      <h1>Live Location Status</h1>
      {gps.updatedAt ? (
        <p>
          Latitude: {gps.lat}<br />Longitude: {gps.lng}<br />
          Accuracy: {Math.round(gps.accuracy)} m<br />
          Distance from office: {distance(OFFICE, gps)} m<br />
          Last update: {formatTime(gps.updatedAt)}
          {Date.now() - gps.updatedAt > 120000 && " (out of date)"}
        </p>
      ) : <p>Not tracking. Check in to start.</p>}
    </>
  );
}