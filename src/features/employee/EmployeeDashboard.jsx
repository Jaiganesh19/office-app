import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";

export default function EmployeeDashboard() {
  const { profile } = useAuth();
  return (
    <>
      <h1>Welcome, {profile.name}</h1>
      <p>{profile.designation} · {profile.departmentId}</p>
      <div className="grid">
        {["Today's status", "Work mode", "Check-in time", "Distance from office"].map((label) => (
          <StatCard key={label} label={label} />
        ))}
      </div>
    </>
  );
}