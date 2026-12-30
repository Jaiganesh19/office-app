import { useState } from "react";
import useValue from "../../hooks/useValue";
import { dateKey, dayStartOf, duration, formatTime, lateMinutes } from "../../utils/time";
import Exceptions from "./Exceptions";

export default function AdminAttendance() {
  const [date, setDate] = useState(dateKey(dayStartOf(Date.now())));
  const [search, setSearch] = useState("");
  const records = useValue("attendance");
  const staff = useValue("staff");
  const holidays = useValue("holidays");
  if (!records || !staff || !holidays) return <p>Loading...</p>;

  const rows = Object.entries(records).filter(([, r]) =>
    dateKey(r.dayStart) === date &&
    `${staff[r.uid]?.name} ${r.employeeId}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <h1>Attendance Management</h1>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />{" "}
      <input placeholder="Search name or ID" value={search} onChange={(e) => setSearch(e.target.value)} />
      {holidays[date] && <p>Holiday: {holidays[date].name}</p>}
      <div className="table">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Mode</th><th>In</th><th>Out</th><th>Late</th><th>Worked</th></tr></thead>
          <tbody>
            {rows.map(([id, r]) => (
              <tr key={id}>
                <td>{r.employeeId}</td><td>{staff[r.uid]?.name}</td><td>{r.workMode}</td>
                <td>{formatTime(r.checkInAt)}</td><td>{formatTime(r.checkOutAt)}</td>
                <td>{lateMinutes(r, holidays)} min</td><td>{duration(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p>No attendance for this date.</p>}
      </div>
       <Exceptions /> 
    </>
  );
}