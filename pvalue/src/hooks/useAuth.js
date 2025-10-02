import { useMutation } from "@tanstack/react-query";
import { authService } from "../services/authService";
import { toast } from "react-toastify";

export function useAuth() {
  // Login
  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (response) => {
      const token = response.data.token;
      localStorage.setItem("authToken", token);
      localStorage.setItem("pv-user", JSON.stringify(response.data.user));
      toast.success(
        `Welcome Back ${response.data.user.firstName} ${response.data.user.lastName}`
      );
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Login failed");
    },
  });

  // Forgot Password
  const forgotPasswordMutation = useMutation({
    mutationFn: authService.forgotPassword,
    onSuccess: () => {
      toast.success("Password reset link sent to your email");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to send reset link");
    },
  });

  // Reset Password
  const resetPasswordMutation = useMutation({
    mutationFn: ({ token, newPassword }) =>
      authService.resetPassword(token, newPassword),
    onSuccess: () => {
      toast.success("Password reset successfully! Redirecting to login...");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to reset password");
    },
  });

  // Logout
  const logoutMutation = useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      localStorage.removeItem("authToken");
      localStorage.removeItem("pv-user");
      toast.error("Logout!");
    },
  });

  return {
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    forgotPassword: forgotPasswordMutation.mutate,
    resetPassword: resetPasswordMutation.mutate,
    loginLoading: loginMutation.isPending,
    loginError: loginMutation.error,
    forgotPasswordLoading: forgotPasswordMutation.isPending,
    resetPasswordLoading: resetPasswordMutation.isPending,
  };
}
