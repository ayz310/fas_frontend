import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header({ sidebarOpen, setSidebarOpen }) {
  const { logout, user } = useAuth();

  const getInitials = () => {
    const firstName = user?.firstName || "";
    const lastName = user?.lastName || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <header className="layout-header">
      <nav className="layout-navbar">
        <div className="layout-brand">
          <button
            className="layout-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
            </svg>
          </button>

          <NavLink to="/meetings" className="layout-brand-link">
            <img
              className="layout-logo"
              src="/images/logo-with-text.png"
              alt="P-Value"
            />
          </NavLink>
        </div>

        <div className="layout-header-right">
          <div className="layout-profile">
            <div className="layout-profile-avatar">{getInitials()}</div>
            <div className="layout-profile-info">
              <span className="layout-profile-name">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="layout-profile-role">{user?.roles?.[0]}</span>
            </div>
          </div>

          <button className="layout-logout-btn" onClick={logout}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.59L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
