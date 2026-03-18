import apiClient from "./apiClient";

export const listTargets = async () => {
  const response = await apiClient.get("/api/targets");
  return response.data;
};

export const createTarget = async (payload) => {
  const response = await apiClient.post("/api/targets", payload);
  return response.data;
};

export const updateTarget = async (id, payload) => {
  const response = await apiClient.put(`/api/targets/${id}`, payload);
  return response.data;
};

export const deleteTarget = async (id) => {
  await apiClient.delete(`/api/targets/${id}`);
};
