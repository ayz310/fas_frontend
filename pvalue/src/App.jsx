import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import QueryProvider from "./providers/QueryProvider";
import AuthProvider from "./context/AuthContext";
import AppRoutes from "./routes/AppRoutes";
import "react-toastify/dist/ReactToastify.css";

export default function App() {
  return (
    <QueryProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            closeOnClick
            pauseOnHover
            theme="light"
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryProvider>
  );
}
