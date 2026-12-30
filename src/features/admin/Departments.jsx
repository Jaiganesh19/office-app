import { useEffect, useState } from "react";
import { onValue, ref, update } from "firebase/database";
import { db } from "../../firebase";
import { audit } from "../../services/audit";

export default function Departments() {
  const [departments, setDepartments] = useState({});
  const [staff, setStaff] = useState({});
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => onValue(ref(db, "departments"), (s) => setDepartments(s.val() || {})), []);
  useEffect(() => onValue(ref(db, "staff"), (s) => setStaff(s.val() || {})), []);

  async function save(newName, oldName) {
    const value = newName?.trim();
    if (!value || /[.#$\[\]\/]/.test(value)) return setMessage("Enter a name without . # $ [ ] /");
    if (departments[value]) return setMessage("That department already exists.");

    const updates = { [`departments/${value}`]: { name: value }, ...audit("department", value) };
    if (oldName) {
      updates[`departments/${oldName}`] = null;
      Object.entries(staff).forEach(([uid, s]) => {
        if (s.departmentId === oldName) updates[`staff/${uid}/departmentId`] = value;
      });
    }
    try {
      await update(ref(db), updates);
      setName("");
      setMessage("Saved.");
    } catch {
      setMessage("Could not save. Check the rules.");
    }
  }

  return (
    <>
      <h1>Departments</h1>
      <input placeholder="New department" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />{" "}
      <button onClick={() => save(name)}>Add</button>
      {message && <p role="status">{message}</p>}
      {Object.keys(departments).map((d) => (
        <div className="stat" key={d} style={{ marginTop: 12 }}>
          <h3>{d} <button onClick={() => {
            const next = window.prompt("New name", d);
            if (next && next !== d) save(next, d);
          }}>Rename</button></h3>
          <p>{Object.values(staff).filter((s) => s.departmentId === d).map((s) => s.name).join(", ") || "No employees"}</p>
        </div>
      ))}
    </>
  );
}