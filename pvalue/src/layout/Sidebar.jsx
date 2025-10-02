import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const menuItems = [
  { path: "/meetings", icon: "fas fa-calendar-alt", label: "Meetings" },
  { path: "/attendees", icon: "fas fa-users", label: "Attendees" },
  {
    path: "/archive-meetings",
    icon: "fas fa-archive",
    label: "Archive Meetings",
  },
  {
    path: "/archive-attendees/0",
    icon: "fas fa-user-clock",
    label: "Archive Attendees",
  },
  { path: "/users", icon: "fas fa-user-cog", label: "Users" },
  { path: "/archive-users", icon: "fas fa-hdd", label: "Archive Users" },
];

export default function Sidebar({ sidebarOpen }) {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <aside
      className={`layout-sidebar ${
        sidebarOpen
          ? "layout-sidebar-open-state"
          : "layout-sidebar-closed-state"
      }`}
    >
      <div className="layout-sidebar-content">
        <ul className="layout-nav-menu">
          {menuItems.map((item) => (
            <li key={item.path} className="layout-nav-item">
              <NavLink
                to={item.path}
                className={`layout-nav-link ${
                  location.pathname === item.path
                    ? "layout-nav-link-active"
                    : ""
                }`}
              >
                <div className="layout-nav-icon">
                  <i className={item.icon} />
                </div>
                <span className="layout-nav-label">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
