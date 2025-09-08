
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";

import Login from "./components/Login";
import ForgotPassword from "./components/ForgotPassword";

import Layout from "./layout/Layout";
import Meetings from "./components/Meetings";
import Attendees from "./components/Attendees";
import ArchiveMeetings from "./components/ArchiveMeetings";
import ArchiveAttendees from "./components/ArchiveAttendees";
import Users from "./components/Users";
import ArchiveUsers from "./components/ArchiveUsers";
import AttendeeView from "./components/AttendeeView";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
         
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          
          <Route path="/" element={<Navigate to="/meetings" replace />} />

          
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/meetings" element={<Meetings />} />
              <Route path="/attendees" element={<Attendees />} />
              <Route path="/archive-meetings" element={<ArchiveMeetings />} />
              <Route path="/archive-attendees" element={<ArchiveAttendees />} />
              <Route path="/users" element={<Users />} />
              <Route path="/archive-users" element={<ArchiveUsers />} />
              <Route path="/attendees/view/:id" element={<AttendeeView />} />
            </Route>
          </Route>

          
          <Route path="*" element={<Navigate to="/meetings" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}





