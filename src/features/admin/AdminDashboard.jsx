import useValue from "../../hooks/useValue";
import StatCard from "../../components/StatCard";
import { dayStartOf, lateMinutes } from "../../utils/time";

export default function AdminDashboard() {
  const staff = useValue("staff");
  const records = useValue("attendance");
  const holidays = useValue("holidays");
  const leaves = useValue("leaveRequests");
  if (!staff || !records || !holidays || !leaves) return <p>Loading...</p>;

  const people = Object.values(staff);
  const all = Object.values(records);
  const day = dayStartOf(Date.now());
  const date = new Date(day).toISOString().slice(0, 10);
  const onLeave = Object.values(leaves).filter((l) =>
  l.status === "approved" && l.type !== "Half day" && l.startDate <= date && l.endDate >= date).length;

  const today = all.filter((r) => r.dayStart === day);
  const open = today.filter((r) => !r.checkOutAt);

  const cards = {
    "Total employees": people.length,
    "Approved": people.filter((s) => s.approved).length,
    "Pending": people.filter((s) => s.status === "pending").length,
    "Present today": today.length,
    "Checked in now": open.length,
    "Onsite (not yet verified)": open.filter((r) => r.workMode === "onsite").length,
    "Work from home": open.filter((r) => r.workMode === "wfh").length,
    "Late today": today.filter((r) => lateMinutes(r, holidays) > 0).length,
    "Missing checkout": all.filter((r) => r.dayStart < day && !r.checkOutAt).length,
  };

  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid">
        {Object.entries(cards).map(([label, value]) => <StatCard key={label} label={label} value={value} />)}
       <StatCard label="On leave" value={onLeave} />
      </div>
    </>
  );
}