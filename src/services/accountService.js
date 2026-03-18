import apiClient from "./apiClient";

export const listAccounts = async () => {
  const response = await apiClient.get("/api/accounts");
  return response.data;
};

export const createAccount = async (payload) => {
  const response = await apiClient.post("/api/accounts", payload);
  return response.data;
};
