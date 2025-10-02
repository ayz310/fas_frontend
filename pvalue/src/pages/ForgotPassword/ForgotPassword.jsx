import { useForm } from "react-hook-form";
import { useAuth } from "../../hooks/useAuth";
import "../Login/Login.css";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const { forgotPassword, forgotPasswordLoading } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const onSubmit = (data) => {
    forgotPassword(data.email, {
      onSuccess: () => reset(),
    });
  };

  return (
    <div className="page">
      <div className="wrap">
        <div className="card">
          <div className="logoWrap">
            <img src="/images/logo.png" alt="p-value" className="logo" />
          </div>

          <h1 className="title">Forgot Password</h1>
          <p className="subtitle">
            Enter your email address to receive a password reset link.
          </p>

          <form className="form" onSubmit={handleSubmit(onSubmit)}>
            <div className="field">
              <input
                className={`input ${errors.email ? "input-error" : ""}`}
                type="email"
                placeholder="Email"
                autoComplete="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
              />
              {errors.email && (
                <span className="error-message">{errors.email.message}</span>
              )}
            </div>

            <button
              className="btn"
              type="submit"
              disabled={forgotPasswordLoading}
            >
              {forgotPasswordLoading ? "Sending…" : "Send Reset Link"}
            </button>

            <div style={{ marginTop: 12 }}>
              <Link to="/login" className="link small">
                ← Back to Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
