import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

export const predictEmail = (text) => api.post("/predict/", { text });

export const getPredictions = (params) => api.get("/predictions/", { params });

export const getAnalytics = () => api.get("/analytics/stats");

export const getTimeline = (params = {}) =>
  api.get("/analytics/timeline", { params });

export const getConfidenceDistribution = () =>
  api.get("/analytics/confidence");

export default api;
