import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import "./Login.css";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, loginLoading } = useAuth();

  // Login Form State
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // Handle login submit
  const onSubmit = (data) => {
    const loginData = {
      emailID: data.email,
      password: data.password,
    };
    login(loginData);
  };

  return (
    <div className="page">
      <div className="wrap">
        <div className="card">
          <div className="logoWrap ">
            <img src="/images/logo.png" alt="p-value" className="logo h-[100px]" />
          </div>

          <h1 className="title">Login</h1>
          <p className="subtitle">Login to your account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="form">
            {/* Email input */}
            <div className="field">
              <input
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Enter valid email",
                  },
                })}
                className="input"
                type="email"
                placeholder="Email"
                autoComplete="email"
                disabled={loginLoading}
              />
              {errors.email && (
                <div className="err">{errors.email.message}</div>
              )}
            </div>

            {/* Password input */}
            <div className="field pwdbox">
              <input
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password too short",
                  },
                })}
                className="input"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                autoComplete="current-password"
                disabled={loginLoading}
              />

              {/* Show/Hide Password */}
              <button
                type="button"
                className="eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>

              {errors.password && (
                <div className="err">{errors.password.message}</div>
              )}
            </div>

            <div className="row">
              <Link to="/forgot-password" className="link small">
                Forgot password?
              </Link>
            </div>

            <button
              className="btn flex items-center justify-center gap-2"
              type="submit"
              disabled={loginLoading}
            >
              {loginLoading && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              )}
              {loginLoading ? "Logging in..." : "Login"}
            </button>

            <p className="terms">
              <a href="#" className="link">
                Terms Of Services
              </a>{" "}
              &nbsp;&amp;&nbsp;{" "}
              <a href="#" className="link">
                Privacy Policy
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
