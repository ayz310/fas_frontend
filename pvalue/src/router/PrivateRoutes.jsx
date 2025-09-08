import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../auth/ProtectedRoute";
import Layout from "../layout/Layout";

import Meetings from "../components/Meetings";
import Attendees from "../components/Attendees";
import ArchiveMeetings from "../components/ArchiveMeetings";
import ArchiveAttendees from "../components/ArchiveAttendees";
import Users from "../components/Users";
import ArchiveUsers from "../components/ArchiveUsers";

export default function PrivateRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/attendees" element={<Attendees />} />
          <Route path="/archive-meetings" element={<ArchiveMeetings />} />
          <Route path="/archive-attendees" element={<ArchiveAttendees />} />
          <Route path="/users" element={<Users />} />
          <Route path="/archive-users" element={<ArchiveUsers />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/meetings" replace />} />
    </Routes>
  );
}
