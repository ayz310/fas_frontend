import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { meetingService } from "../services/meetingService";
import { toast } from "react-toastify";

// Get all meetings
export const useGetMeetings = () => {
  return useQuery({
    queryKey: ["meeting"],
    queryFn: meetingService.getAll,
  });
};

// Get paginated meetings
export const useMeetings = (params) => {
  return useQuery({
    queryKey: ["meetings", params],
    queryFn: () => meetingService.getPaginated(params),
  });
};

// Archive meeting
export const useArchiveMeeting = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: meetingService.archive,
    onSuccess: () => {
      queryClient.invalidateQueries(["meetings"]);
      toast.success("Meeting archived");
    },
    onError: (err) => toast.error(err.message || "Archive failed"),
  });
};

// Send alert
export const useSendAlert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: meetingService.sendAlert,
    onSuccess: () => {
      queryClient.invalidateQueries(["meetings"]);
      toast.success("Alerts sent successfully");
    },
    onError: (err) => toast.error(err.message || "Send alert failed"),
  });
};

// Upload meeting
export const useUploadMeeting = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: meetingService.uploadFile,
    onSuccess: () => {
      queryClient.invalidateQueries(["meetings"]);
    },
  });
};

// Bulk edit
export const useBulkEdit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: meetingService.bulkEdit,
    onSuccess: () => {
      queryClient.invalidateQueries(["meetings"]);
    },
  });
};

// Download meeting Excel
export const useDownloadMeetingExcel = () => {
  return useMutation({
    mutationFn: meetingService.downloadMeetingExcel,
    onError: (err) => toast.error(err.message || "Download failed"),
  });
};
