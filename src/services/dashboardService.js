import apiClient from "./apiClient";

export const getDashboardSummary = async (start, end) => {
  const response = await apiClient.get("/api/dashboard/summary", {
    params: { start, end },
  });
  return response.data;
};
