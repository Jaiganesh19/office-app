import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import { LogOut, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { logout } from "../services/authService";
import Tracker from "../features/employee/Tracker";
import { menus } from "./menus";
import { Bell } from "../features/Notifications";

export default function DashboardLayout() {
  const { role, profile, user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <h2>Office Manager</h2>
        {menus[role].map(({ path, label, icon: Icon }) => (
          <NavLink key={label} to={`/${role}${path ? `/${path}` : ""}`} end
            onClick={() => setOpen(false)}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
        <button className="logout" onClick={logout}><LogOut size={18} /> Logout</button>
      </aside>

      <div className="content">
        <header className="topbar">
          <button className="menu" aria-label="Menu" onClick={() => setOpen(!open)}>
            <Menu size={20} />
          </button>
          <strong>{role === "admin" ? "Admin Portal" : "Employee Portal"}</strong>
          <Bell />
          <span>{profile?.name || user.email}</span>
        </header>
        <main className="page">
          {role === "employee" && <Tracker />}
          <Outlet />
        </main>
      </div>
    </div>
  );
}