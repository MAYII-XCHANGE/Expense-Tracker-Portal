import apiClient from "./apiClient";

export const getAnalyticsSummary = async (start, end) => {
  const response = await apiClient.get("/api/analytics/summary", {
    params: { start, end },
  });
  return response.data;
};
