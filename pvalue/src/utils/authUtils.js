// Get auth token
export const getAuthToken = () => localStorage.getItem("authToken");

// Get user data
export const getUserData = () => {
  try {
    const userData = localStorage.getItem("pv-user");
    return userData ? JSON.parse(userData) : null;
  } catch {
    return null;
  }
};

// Check if authenticated
export const isAuthenticated = () => !!getAuthToken();

// Clear auth data
export const clearAuthData = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("pv-user");
};

// Set auth data
export const setAuthData = (token, user) => {
  localStorage.setItem("authToken", token);
  localStorage.setItem("pv-user", JSON.stringify(user));
};
