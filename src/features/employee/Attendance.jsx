import { useEffect, useState } from "react";
import { equalTo, onValue, orderByChild, query, ref } from "firebase/database";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { checkIn, checkOut, serverOffset } from "../../services/attendanceService";
import { dayStartOf, duration, formatDate, formatTime, lateMinutes } from "../../utils/time";
import useValue from "../../hooks/useValue";
import ExceptionRequest from "./ExceptionRequest";

export default function Attendance() {
  const { user, profile } = useAuth();
  const [records, setRecords] = useState(null);
  const [today, setToday] = useState(null);
  const [mode, setMode] = useState("onsite");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const holidays = useValue("holidays") || {};

  useEffect(() => { serverOffset().then((o) => setToday(dayStartOf(Date.now() + o))); }, []);
  useEffect(() => onValue(
    query(ref(db, "attendance"), orderByChild("uid"), equalTo(user.uid)),
    (s) => setRecords(Object.entries(s.val() || {}).map(([id, r]) => ({ id, ...r }))
      .sort((a, b) => b.dayStart - a.dayStart)),
    () => setMessage("Could not load attendance.")), [user.uid]);

  if (!records || !today) return <p>{message || "Loading..."}</p>;
  const current = records.find((r) => r.dayStart === today);

  async function run(action) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (e) {
      setMessage(e.message);
    }
    setBusy(false);
  }

  return (
    <>
      <h1>Attendance</h1>
      {!profile.employeeId && <p>Ask your admin to assign your employee ID first.</p>}
      {!current && profile.employeeId && (
        <p>
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="onsite">Onsite</option>
            <option value="wfh">Work From Home</option>
          </select>{" "}
          <button disabled={busy} onClick={() => run(() => checkIn(user.uid, profile.employeeId, mode))}>
            {busy ? "Getting location..." : "Check in"}
          </button>
        </p>
      )}
      {current && !current.checkOutAt && (
        <button disabled={busy} onClick={() => run(() => checkOut(current.id))}>
          {busy ? "Please wait..." : "Check out"}
        </button>
      )}
      {current?.checkOutAt && <p>You have completed today's attendance.</p>}
      {message && <p role="alert">{message}</p>}
      {current && <ExceptionRequest key={current.id} id={current.id} record={current} uid={user.uid} />}
      <div className="table">
        <table>
          <thead><tr><th>Date</th><th>Mode</th><th>In</th><th>Out</th><th>Late</th><th>Worked</th><th>GPS accuracy</th></tr></thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>{formatDate(r.checkInAt)}</td><td>{r.workMode}</td>
                <td>{formatTime(r.checkInAt)}</td>
                <td>{!r.checkOutAt && r.dayStart < today ? "Missing" : formatTime(r.checkOutAt)}</td>
                <td>{lateMinutes(r, holidays)} min</td><td>{duration(r)}</td>
                <td>{Math.round(r.checkInLocation.accuracy)} m</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}