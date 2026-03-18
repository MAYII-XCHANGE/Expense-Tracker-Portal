import apiClient from "./apiClient";

export const listEarnings = async (start, end, page = 0, size = 200) => {
  const response = await apiClient.get("/api/earnings", {
    params: { start, end, page, size },
  });
  return response.data;
};

export const createEarning = async (payload) => {
  const response = await apiClient.post("/api/earnings", payload);
  return response.data;
};

export const updateEarning = async (id, payload) => {
  const response = await apiClient.put(`/api/earnings/${id}`, payload);
  return response.data;
};

export const deleteEarning = async (id) => {
  await apiClient.delete(`/api/earnings/${id}`);
};
