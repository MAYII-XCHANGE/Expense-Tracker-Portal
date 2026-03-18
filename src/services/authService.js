import apiClient from "./apiClient";
import { clearTokens, setTokens } from "./tokenStorage";

export const login = async (email, password) => {
  const response = await apiClient.post("/api/auth/login", { email, password });
  const { accessToken, refreshToken, user } = response.data;
  setTokens(accessToken, refreshToken);
  return user;
};

export const register = async (email, password, displayName) => {
  const response = await apiClient.post("/api/auth/register", {
    email,
    password,
    displayName,
  });
  const { accessToken, refreshToken, user } = response.data;
  setTokens(accessToken, refreshToken);
  return user;
};

export const logout = async () => {
  clearTokens();
  try {
    await apiClient.post("/api/auth/logout");
  } catch (error) {
    // ignore logout failures
  }
};

export const requestPasswordReset = async (email) => {
  await apiClient.post("/api/auth/password-reset", { email });
};

export const confirmPasswordReset = async (token, newPassword) => {
  await apiClient.post("/api/auth/password-reset/confirm", {
    token,
    newPassword,
  });
};
