import apiClient from "./apiClient";

export const listUsers = async (page = 0, size = 100) => {
  const response = await apiClient.get("/api/admin/users", {
    params: { page, size },
  });
  return response.data;
};

export const listUserExpenses = async (
  userId,
  { start, end, page = 0, size = 500, sort = "occurredAt,desc" } = {},
) => {
  const response = await apiClient.get(`/api/admin/users/${userId}/expenses`, {
    params: { start, end, page, size, sort },
  });
  return response.data;
};

export const listUserEarnings = async (
  userId,
  { start, end, page = 0, size = 500, sort = "occurredAt,desc" } = {},
) => {
  const response = await apiClient.get(`/api/admin/users/${userId}/earnings`, {
    params: { start, end, page, size, sort },
  });
  return response.data;
};

export const listUserTargets = async (userId) => {
  const response = await apiClient.get(`/api/admin/users/${userId}/targets`);
  return response.data;
};

export const listUserCategories = async (userId) => {
  const response = await apiClient.get(`/api/admin/users/${userId}/categories`);
  return response.data;
};
