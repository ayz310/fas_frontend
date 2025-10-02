import { apiClient } from "../config/api";

export const authService = {
  // Login user
  login: async (credentials) => {
    const { data } = await apiClient.post("/api/auth/login", credentials);
    return data;
  },

  // Forgot Password
  forgotPassword: async (email) => {
    const { data } = await apiClient.post("/api/auth/forgot-password", {
      emailID: email,
    });
    return data;
  },

  // Reset Password
  resetPassword: async (token, newPassword) => {
    const { data } = await apiClient.post("/api/auth/reset-password", {
      token,
      newPassword,
    });
    return data;
  },
};
