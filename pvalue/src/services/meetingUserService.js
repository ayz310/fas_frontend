import { apiClient } from "../config/api";

export const meetingUserService = {
  getPaginated: async (params) => {
    const response = await apiClient.get("/api/meetingusers/paginated", {
      params,
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/api/meetingusers/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await apiClient.post("/api/meetingusers", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await apiClient.put(`/api/meetingusers/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/api/meetingusers/${id}`);
    return response.data;
  },

  sendAlerts: async (userIds) => {
    const response = await apiClient.post("/api/meetingusers/send-alert", {
      userIds,
    });
    return response.data;
  },
};
