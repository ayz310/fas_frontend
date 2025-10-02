import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { toast } from "react-toastify";
import "../Login/Login.css";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const { resetPassword, resetPasswordLoading } = useAuth();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const newPassword = watch("newPassword");

  useEffect(() => {
    if (!token) {
      toast.error("Invalid or missing reset token");
      navigate("/forgot-password");
    }
  }, [token, navigate]);

  const onSubmit = (data) => {
    resetPassword(
      { token, newPassword: data.newPassword },
      {
        onSuccess: () => {
          setTimeout(() => navigate("/login"), 5000);
        },
      }
    );
  };

  return (
    <div className="page">
      <div className="wrap">
        <div className="card">
          <div className="logoWrap">
            <img src="/images/logo.png" alt="p-value" className="logo" />
          </div>

          <h1 className="title">Reset Password</h1>
          <p className="subtitle">Enter your new password below</p>

          <form className="form" onSubmit={handleSubmit(onSubmit)}>
            <div className="field">
              <input
                className={`input ${errors.newPassword ? "input-error" : ""}`}
                type="password"
                placeholder="New Password"
                autoComplete="new-password"
                {...register("newPassword", {
                  required: "New password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                    message:
                      "Password must contain uppercase, lowercase, and number",
                  },
                })}
              />
              {errors.newPassword && (
                <span className="error-message">
                  {errors.newPassword.message}
                </span>
              )}
            </div>

            <div className="field">
              <input
                className={`input ${
                  errors.confirmPassword ? "input-error" : ""
                }`}
                type="password"
                placeholder="Confirm Password"
                autoComplete="new-password"
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) =>
                    value === newPassword || "Passwords do not match",
                })}
              />
              {errors.confirmPassword && (
                <span className="error-message">
                  {errors.confirmPassword.message}
                </span>
              )}
            </div>

            <button
              className="btn"
              type="submit"
              disabled={resetPasswordLoading}
            >
              {resetPasswordLoading ? "Resetting…" : "Reset Password"}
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
