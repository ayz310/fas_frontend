// src/pages/ForgotPassword.jsx
import { useState } from "react";
import axios from "axios";
import "../styles/login.css"; // reuse same styles

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(""); setMsg(""); setLoading(true);

    try {
      // TODO: change to your real API endpoint
      const res = await axios.post("https://localhost:7025/api/forgotpassword", {
        EmailID: email,
      });
      if (res.status === 200) {
        setMsg("If the email exists, a reset link has been sent.");
      } else {
        setErr(res.data?.message || "Something went wrong");
      }
    } catch (ex) {
      setErr(ex.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap">
        <div className="card">
          <div className="logoWrap">
            <img src="/images/logo.png" alt="p-value" className="logo" />
          </div>

          <h1 className="title">Forgot password</h1>
          <p className="subtitle">
            Enter an email address associated with your account so that we can
            send the OTP via email to reset your password.
          </p>

          <form className="form" onSubmit={onSubmit}>
            <div className="field">
              <input
                className="input"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {err && <div className="err" role="alert">{err}</div>}
            {msg && <div className="ok" role="status">{msg}</div>}

            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Submitting…" : "Submit"}
            </button>

            <div style={{ marginTop: 12 }}>
              <a href="/login" className="link small">← Back to Login</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
