/*import { NavLink, Outlet } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import "./layout.css";

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    // optionally navigate("/login")
  };

  return (
    <div className={`app ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <header className="header">
        <nav className="navbar">
          <div className="brand">
            <button
              className="menu-btn"
              onClick={() => setSidebarOpen((s) => !s)}
              aria-label="Toggle menu"
            >
              <img src="/images/icon-menu.svg" alt="menu" />
            </button>
            <NavLink to="/meetings" className="brand-link" aria-label="Home">
              <img
                className="logo"
                src="/images/logo-with-text.png"
                alt="P-Value"
              />
            </NavLink>
          </div>

          

          <ul className="right-nav">
            <li className="profile">
              <div className="profile-name" title={user?.fullName || ""}>
                <span>{user?.fullName}</span>
              </div>
              <button className="logout" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </ul>
        </nav>
      </header>

      <aside id="sidebarMenu" className="sidebar">
        <ul className="nav">
          <li>
            <NavLink
              to="/meetings"
              className={({ isActive }) =>
                "nav-link" + (isActive ? " active" : "")
              }
            >
              <i className="fas fa-calendar-alt" /> <span>Meetings</span>
            </NavLink>
          </li>
        </ul>
      </aside>

      <main id="after-login" className="content">
        <Outlet />
      </main>
    </div>
  );
} */
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import { useAuth } from "../auth/AuthContext";
import "./layout.css";

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const isAdmin   = user?.roles?.includes("Admin");
  const isManager = user?.roles?.includes("Manager");

  const handleLogout = async () => {
    // server logout call (optional):
    // await axios.get("https://localhost:7025/Login/Logout", { withCredentials: true });
    logout();
    navigate("/login", { replace: true });
  };

  // optional: dynamic page title (can be used in header later)
  const pageTitle = useMemo(() => "P-Value", []);

  return (
    <div className={`app ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <header className="header">
        <nav className="navbar">
          <div className="brand">
            <button
              className="menu-btn"
              onClick={() => setSidebarOpen((s) => !s)}
              aria-label="Toggle menu"
            >
              <img src="/images/icon-menu.svg" alt="menu" />
            </button>
            <NavLink to="/meetings" className="brand-link" aria-label="Home">
              <img className="logo" src="/images/logo-with-text.png" alt="P-Value" />
            </NavLink>
          </div>

          <ul className="right-nav">
            <li className="profile">
              <div className="profile-name" title={user?.fullName || ""}>
                <span>{user?.fullName}</span>
              </div>
              <button className="logout" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </ul>
        </nav>
      </header>

      <aside id="sidebarMenu" className="sidebar">
        <ul className="nav">
          {/* Meetings */}
          <li>
            <NavLink
              to="/meetings"
              className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
            >
              <i className="fas fa-calendar-alt" /> <span>Meetings</span>
            </NavLink>
          </li>

          {/* Attendees */}
          <li>
            <NavLink
              to="/attendees"
              className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
            >
              <i className="fas fa-users" /> <span>Attendees</span>
            </NavLink>
          </li>

          {/* Archive Meetings (Admin/Manager) */}
          
            <li>
              <NavLink
                to="/archive-meetings"
                className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
              >
                <i className="fas fa-archive" /> <span>Archive Meetings</span>
              </NavLink>
            </li>
          

          {/* Archive Attendees (Admin/Manager) */}
          
            <li>
              <NavLink
                to="/archive-attendees"
                className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
              >
                <i className="fas fa-user-clock" /> <span>Archive Attendees</span>
              </NavLink>
            </li>
          

          {/* Users (Admin) */}
          
            <li>
              <NavLink
                to="/users"
                className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
              >
                <i className="fas fa-user-cog" /> <span>Users</span>
              </NavLink>
            </li>
          

          {/* Archive Users (Admin) */}
          
            <li>
              <NavLink
                to="/archive-users"
                className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
              >
                <i className="fas fa-hdd" /> <span>Archive Users</span>
              </NavLink>
            </li>
         
        </ul>
      </aside>

      <main id="after-login" className="content">
        <Outlet />
      </main>
    </div>
  );
}

