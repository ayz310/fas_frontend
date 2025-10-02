import { useState } from "react";
import { Outlet } from "react-router-dom";
import "./Layout.css";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div
      className={`layout-app ${
        sidebarOpen ? "layout-sidebar-open" : "layout-sidebar-closed"
      }`}
    >
      <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <Sidebar sidebarOpen={sidebarOpen} />

      <main className="layout-main-content">
        <div className="layout-content-wrapper">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
