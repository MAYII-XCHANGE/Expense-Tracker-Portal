import apiClient from "./apiClient";

export const listCategories = async () => {
  const response = await apiClient.get("/api/categories");
  return response.data;
};

export const createCategory = async (payload) => {
  const response = await apiClient.post("/api/categories", payload);
  return response.data;
};

export const updateCategory = async (id, payload) => {
  const response = await apiClient.put(`/api/categories/${id}`, payload);
  return response.data;
};

export const deleteCategory = async (id) => {
  await apiClient.delete(`/api/categories/${id}`);
};
