import PublicRoutes from "./PublicRoutes";
import PrivateRoutes from "./PrivateRoutes";

// ...
<Routes>
  <Route path="/" element={<Navigate to="/meetings" replace />} />
  <Route path="/*" element={<PublicRoutes />} />
  <Route path="/*" element={<PrivateRoutes />} />
</Routes>
