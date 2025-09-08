import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/login.css";
import { Link, useNavigate } from "react-router-dom";   // ✅ add
import { useAuth } from "../auth/AuthContext";  
 


export default function Login() {
  const [email, setEmail] = useState("apoorv.sharma@galaxyweblinks.com");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
    const navigate = useNavigate();   // ✅ add
  const { login } = useAuth(); 


  const onSubmit = async (e) => {
    e?.preventDefault?.();
    setErr("");
    setLoading(true);
    try {
      const loginData = { EmailID: email, Password: password };
      const response = await axios.post("https://localhost:7025/api/login", loginData);

      if (response.status === 200) {
        debugger;
        console.log("Login successful:", response.data);

        const u = response.data.user;

      const payload = {
        fullName: `${u.firstName} ${u.lastName}`.trim(),
        email: u.emailID,
        id: u.id,
        roles: ["User"],   // ✅ roles नहीं आ रहे तो default
        token: response.data?.token || "" // अगर future में token मिले
      };

        login(payload);                           // ✅ auth state set
        navigate("/meetings", { replace: true }); 
        
      } else {
        console.log("Login failed:", response.data.message);
      }
    } catch (error) {
      console.error("Error during login:", error.response?.data || error.message);
      setErr(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchHealthStatus = async () => {
      try {
        const response = await axios.get("https://localhost:7025/meetinguser/health");
        console.log("Health check response:", response.data);
      } catch (error) {
        console.error("Error fetching health status:", error);
      }
    };
    fetchHealthStatus();
  }, []);

  return (
    <div className="page">
      <div className="wrap">
        <div className="card">
          <div className="logoWrap">
            {/* Put the logo at public/images/logo.png */}
            <img src="/images/logo.png" alt="p-value" className="logo" />
          </div>

          <h1 className="title">Login</h1>
          <p className="subtitle">Login to your account</p>

          <form onSubmit={onSubmit} className="form">
            <div className="field">
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                autoComplete="email"
                required
              />
            </div>

            <div className="field pwdbox">
              <input
                className="input"
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="eye"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow((s) => !s)}
              >
                {show ? "🙈" : "👁"}
              </button>
            </div>

            <div className="row">
                <Link to="/forgot-password" className="link small">Forgot password?</Link>
            </div>

            {err && <div className="err" role="alert">{err}</div>}

            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Logging in…" : "Login"}
            </button>

            <p className="terms">
              <a href="#" className="link">Terms Of Services</a> &nbsp;&amp;&nbsp;
              <a href="#" className="link">Privacy Policy</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
