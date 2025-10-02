import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { meetingUserService } from "../services/meetingUserService";
import { toast } from "react-toastify";

// Get all meeting user pagiantion,filter,search,sort
export const useMeetingUsers = (queryParams) => {
  return useQuery({
    queryKey: ["meetingUsers", queryParams],
    queryFn: () => meetingUserService.getPaginated(queryParams),
    placeholderData: keepPreviousData,
    staleTime: 30000,
    cacheTime: 300000,
  });
};

// Get meeting user by id
export const useMeetingUser = (id) => {
  return useQuery({
    queryKey: ["meetingUser", id],
    queryFn: () => meetingUserService.getById(id),
    enabled: !!id,
  });
};

// Create meeting user
export const useCreateMeetingUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => meetingUserService.create(data),
    onSuccess: () => {
      toast.success("Attendee created successfully!");
      queryClient.invalidateQueries(["meetingUsers"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create attendee");
    },
  });
};

// Edit meeting user
export const useUpdateMeetingUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => meetingUserService.update(id, data),
    onSuccess: () => {
      toast.success("Attendee updated successfully!");
      queryClient.invalidateQueries(["meetingUsers"]);
      queryClient.invalidateQueries(["meetingUser"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update attendee");
    },
  });
};

// Delete meeting user
export const useDeleteMeetingUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => meetingUserService.delete(id),
    onSuccess: () => {
      toast.success("Attendee deleted successfully");
      queryClient.invalidateQueries(["meetingUsers"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete attendee");
    },
  });
};

// Send alert for meeting user
export const useSendAlerts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userIds) => meetingUserService.sendAlerts(userIds),
    onSuccess: (data) => {
      toast.success(
        `🎉 Alert sent successfully!\n📊 Users: ${
          data.data.usersProcessed || 0
        } | Alerts: ${data.data.alertsCreated || 0}`,
        { autoClose: 6000 }
      );
      queryClient.invalidateQueries(["meetingUsers"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to send alerts");
    },
  });
};
