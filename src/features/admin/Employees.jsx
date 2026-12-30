import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "../../firebase";
import { manageEmployee } from "../../services/adminService";
import EditEmployee from "./EditEmployee";

export default function Employees() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(null);

  useEffect(() => onValue(ref(db, "staff"),
    (snap) => setList(Object.entries(snap.val() || {}).map(([uid, s]) => ({ uid, ...s }))),
    () => setMessage("Could not load employees.")), []);

  async function act(person, action) {
    if (!window.confirm(`${action} ${person.name}?`)) return;
    setBusy(person.uid);
    setMessage("");
    try {
      await manageEmployee(person.uid, action);
      setMessage("Saved.");
    } catch (error) {
      setMessage(error.message);
    }
    setBusy("");
  }

  const shown = list.filter((s) =>
    (filter === "all" || s.status === filter) &&
    `${s.name} ${s.email} ${s.departmentId} ${s.employeeId || ""}`.toLowerCase().includes(search.toLowerCase()));

  const buttons = (s) => {
    if (s.status === "pending") return ["approve", "reject"];
    if (s.status === "rejected") return ["approve"];
    if (s.status === "disabled") return ["reactivate"];
    return s.employeeId ? ["disable"] : ["approve", "disable"];
  };

  return (
    <>
      <h1>Employee Management</h1>
      {editing && <EditEmployee key={editing.uid} person={editing} onClose={() => setEditing(null)} />}
      <input placeholder="Search name, email, department or ID" value={search} onChange={(e) => setSearch(e.target.value)} />{" "}
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        {["all", "pending", "active", "rejected", "disabled"].map((v) => <option key={v}>{v}</option>)}
      </select>
      {message && <p role="status">{message}</p>}
      <div className="table">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Department</th><th>Designation</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {shown.map((s) => (
              <tr key={s.uid}>
                <td>{s.employeeId || "—"}</td><td>{s.name}</td><td>{s.email}</td><td>{s.phone}</td>
                <td>{s.departmentId}</td><td>{s.designation}</td><td>{s.status}</td>
                <td><button onClick={() => setEditing(s)}>edit</button>
                    {buttons(s).map((a) => (<button key={a} disabled={busy === s.uid} onClick={() => act(s, a)}>{a}</button>
                ))}
            
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}