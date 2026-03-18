import apiClient from "./apiClient";

export const listExpenses = async (start, end, page = 0, size = 500) => {
  const response = await apiClient.get("/api/expenses", {
    params: { start, end, page, size },
  });
  return response.data;
};

export const createExpense = async (payload) => {
  const response = await apiClient.post("/api/expenses", payload);
  return response.data;
};

export const updateExpense = async (id, payload) => {
  const response = await apiClient.put(`/api/expenses/${id}`, payload);
  return response.data;
};

export const deleteExpense = async (id) => {
  await apiClient.delete(`/api/expenses/${id}`);
};
