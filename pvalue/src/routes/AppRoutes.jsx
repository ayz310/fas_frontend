import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Layout from "../layout/Layout";
import ProtectedRoute from "./ProtectedRoute";
import Login from "../pages/Login/Login";
import Loader from "../components/Loader/Loader";
import MeetingUser from "../pages/Meetinguser/MeetingUser";
import AddEditMeetingUser from "../pages/Meetinguser/AddEditMeetingUser";
import Meeting from "../pages/Meeting/Meetings";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import ResetPassword from "../pages/ForgotPassword/ResetPassword";

export default function AppRoutes() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) return <Loader />;

  return (
    <Routes>
      {/* Login page */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/meetings" /> : <Login />}
      />
      {/* Forget password page */}
      <Route
        path="/forgot-password"
        element={
          isAuthenticated ? (
            <Navigate to="/meetings" replace />
          ) : (
            <ForgotPassword />
          )
        }
      />
      {/* Reset password page */}
      <Route
        path="/reset-password"
        element={
          isAuthenticated ? (
            <Navigate to="/meetings" replace />
          ) : (
            <ResetPassword />
          )
        }
      />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/meetings" element={<Meeting />} />
          <Route path="/attendees" element={<MeetingUser />} />
          <Route path="/attendees/add" element={<AddEditMeetingUser />} />
          <Route path="/attendees/edit/:id" element={<AddEditMeetingUser />} />
        </Route>
      </Route>

      {/* Root redirect */}
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? "/meetings" : "/login"} />}
      />

      {/* Fallback */}
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? "/meetings" : "/login"} />}
      />
    </Routes>
  );
}
