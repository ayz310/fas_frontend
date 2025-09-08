import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../components/Login";
import ForgotPassword from "../components/ForgotPassword";

export default function PublicRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/" element={<Navigate to="/meetings" replace />} />
    </Routes>
  );
}
