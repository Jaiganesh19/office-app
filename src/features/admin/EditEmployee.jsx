import { useEffect, useState } from "react";
import { onValue, ref, update } from "firebase/database";
import { db } from "../../firebase";
import { audit } from "../../services/audit";

export default function EditEmployee({ person, onClose }) {
  const [form, setForm] = useState({
    name: person.name, phone: person.phone,
    designation: person.designation, departmentId: person.departmentId,
  });
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => onValue(ref(db, "departments"), (s) => setDepartments(Object.keys(s.val() || {}))), []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const updates = audit("employee-edit", person.uid);
    Object.entries(form).forEach(([k, v]) => (updates[`staff/${person.uid}/${k}`] = v.trim()));
    try {
      await update(ref(db), updates);
      onClose();
    } catch {
      setError("Could not save.");
    }
  }

  const options = [...new Set([form.departmentId, ...departments])];

  return (
    <form className="card" onSubmit={submit}>
      <h3>{person.employeeId || "No ID"} · {person.email}</h3>
      <input required maxLength={80} value={form.name} onChange={set("name")} />
      <input required maxLength={20} value={form.phone} onChange={set("phone")} />
      <input required maxLength={60} value={form.designation} onChange={set("designation")} />
      <select value={form.departmentId} onChange={set("departmentId")}>
        {options.map((d) => <option key={d}>{d}</option>)}
      </select>
      {error && <p role="alert">{error}</p>}
      <button>Save</button>
      <button type="button" onClick={onClose}>Cancel</button>
    </form>
  );
}