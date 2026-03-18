import apiClient from "./apiClient";

export const getMe = async () => {
  const response = await apiClient.get("/api/users/me");
  return response.data;
};
