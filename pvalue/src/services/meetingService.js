import { apiClient } from "../config/api";

export const meetingService = {
  // Get all meetings
  getAll: async () => {
    const { data } = await apiClient.get("/api/meetings");
    return data?.data || data || [];
  },

  // Get paginated meetings
  getPaginated: async (params) => {
    const { data } = await apiClient.get("/api/meetings/paginated", { params });
    return data;
  },

  // Archive meeting
  archive: async (id) => {
    const { data } = await apiClient.put(`/api/meetings/archive/${id}`);
    if (!data?.success) throw new Error(data?.message || "Archive failed");
    return data;
  },

  // Send alert
  sendAlert: async (meetingIds) => {
    const { data } = await apiClient.post(
      "/api/meetings/send-alert",
      { meetingIds },
      { timeout: 300000 }
    );
    if (!data?.success) throw new Error(data?.message || "Send alert failed");
    return data;
  },

  // Upload file
  uploadFile: async (formData) => {
    const { data } = await apiClient.post("/api/excel/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60000,
    });
    if (!data?.success) throw new Error(data?.message || "Upload failed");
    return data;
  },

  // Bulk edit
  bulkEdit: async (formData) => {
    const { data } = await apiClient.post("/api/excel/bulk-edit", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 120000,
    });
    if (!data?.success) throw new Error(data?.message || "Bulk edit failed");
    return data;
  },

  // Download meeting Excel
  downloadMeetingExcel: async (meetingId) => {
    const response = await apiClient.get(`/api/excel/download/${meetingId}`, {
      responseType: "blob",
    });
    return response;
  },
};
