import { useState } from "react";
import { ref, set } from "firebase/database";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";

export default function Profile() {
  const { user, profile } = useAuth();
  const [phone, setPhone] = useState(profile.phone);
  const [message, setMessage] = useState("");

  async function save(e) {
    e.preventDefault();
    try {
      await set(ref(db, `staff/${user.uid}/phone`), phone.trim());
      setMessage("Saved.");
    } catch {
      setMessage("Could not save.");
    }
  }

  return (
    <form className="card" onSubmit={save}>
      <h1>{profile.name}</h1>
      <p>{profile.employeeId} · {profile.email}</p>
      <p>{profile.designation} · {profile.departmentId}</p>
      <input required maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} />
      <button>Update phone</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}