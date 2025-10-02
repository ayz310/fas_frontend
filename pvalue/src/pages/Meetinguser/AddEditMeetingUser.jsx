import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  useMeetingUser,
  useCreateMeetingUser,
  useUpdateMeetingUser,
} from "../../hooks/useMeetingUser";
import Loader from "../../components/Loader/Loader";
import { validateFormData } from "../../utils/meetingUserUtils";
import "./AddEditMeetingUser.css";
import { useAuth } from "../../context/AuthContext";
import { useGetMeetings } from "../../hooks/useMeeting";

export default function AttendeeForm() {
  // State
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const { data: userData, isPending } = useMeetingUser(id);
  const { data: meetingsData, isPending: loadingMeetings } = useGetMeetings();
  const meetings = meetingsData?.data || meetingsData || [];
  const attendee = userData?.data || {};
  const createMutation = useCreateMeetingUser();
  const updateMutation = useUpdateMeetingUser();

  // Form Data
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  // Edit data set
  useEffect(() => {
    if (isEdit && attendee) {
      // Set meeting ID first
      if (attendee.meetingID || attendee.MeetingID) {
        setValue("meetingID", attendee.meetingID || attendee.MeetingID);
      }

      // Set other fields
      Object.entries(attendee).forEach(([key, value]) => {
        setValue(key, value);
      });

      // Handle date/time fields
      const splitDateTime = (dt = "") =>
        dt ? [dt.substr(0, 10), dt.substr(11, 5)] : ["", ""];
      const [arrivalDate, arrivalTime] = splitDateTime(
        attendee.arrivalDateTime
      );
      const [departureDate, departureTime] = splitDateTime(
        attendee.departureDateTime
      );

      setValue("arrivalDate", arrivalDate);
      setValue("arrivalTime", arrivalTime);
      setValue("departureDate", departureDate);
      setValue("departureTime", departureTime);
    }
  }, [attendee, isEdit, setValue]);

  // Handle submit
  const onSubmit = async (data) => {
    const errorsFound = validateFormData(data);
    if (errorsFound) {
      for (const [field, message] of Object.entries(errorsFound)) {
        setError(field, { type: "manual", message });
      }
      return;
    }

    const payload = {
      MeetingID: parseInt(data.meetingID),
      FirstName: data.firstName,
      LastName: data.lastName,
      EmailId: data.emailId,
      PhoneNumber: data.phoneNumber,
      AttendeeType: data.attendeeType,
      CarrierCode: data.carrierCode,
      FlightLabel: data.flightLabel || "",
      DepartureFlightNumber: data.departureFlightNumber,
      ArrivalDateTime:
        data.arrivalDate && data.arrivalTime
          ? `${data.arrivalDate}T${data.arrivalTime}:00`
          : null,
      DepartureDateTime:
        data.departureDate && data.departureTime
          ? `${data.departureDate}T${data.departureTime}:00`
          : null,
      OriginAirport: data.originAirport || "",
      DestinationAirport: data.destinationAirport || "",
      CreatedBy: `${user.firstName} ${user.lastName}`,
    };

    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      navigate(-1);
    } catch (e) {
      setError("root", {
        type: "manual",
        message: e?.response?.data?.message || e.message || "Submission failed",
      });
    }
  };

  // Loader
  if (isEdit && isPending) return <Loader message="Loading attendee data..." />;
  if (loadingMeetings) return <Loader message="Loading meetings..." />;

  return (
    <div className="add-edit-meeting-user">
      <div className="attendee-container">
        <div className="form-header">
          <h2>{isEdit ? "Edit Attendee" : "Add Attendee"}</h2>
          {isEdit && attendee?.MeetingName && (
            <div className="form-meeting-name">
              <i className="fas fa-calendar-alt" /> {attendee.MeetingName}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="form-main">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Meeting Name<span className="required">*</span>
              </label>
              <select
                {...register("meetingID", { required: "Meeting is required" })}
                className={`form-select ${errors.meetingID ? "error" : ""}`}
              >
                <option value="">Select a meeting</option>
                {meetings.map((m) => (
                  <option key={m.id || m.Id} value={m.id || m.Id}>
                    {m.meetingName || m.MeetingName}
                  </option>
                ))}
              </select>
              {errors.meetingID && (
                <p className="error-message">{errors.meetingID.message}</p>
              )}
            </div>

            {[
              "firstName",
              "lastName",
              "emailId",
              "phoneNumber",
              "attendeeType",
              "carrierCode",
              "flightLabel",
              "departureFlightNumber",
              "arrivalDate",
              "arrivalTime",
              "departureDate",
              "departureTime",
              "originAirport",
              "destinationAirport",
            ].map((field) => (
              <div className="form-group" key={field}>
                <label className="form-label">
                  {field
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (str) => str.toUpperCase())
                    .replace("Id", "ID")}
                  {[
                    "firstName",
                    "lastName",
                    "emailId",
                    "phoneNumber",
                    "attendeeType",
                    "carrierCode",
                    "flightLabel",
                    "flightType",
                    "departureFlightNumber",
                    "arrivalDate",
                    "arrivalTime",
                    "departureDate",
                    "departureTime",
                  ].includes(field) && <span className="required">*</span>}
                </label>
                <input
                  type={
                    ["arrivalDate", "departureDate"].includes(field)
                      ? "date"
                      : ["arrivalTime", "departureTime"].includes(field)
                      ? "time"
                      : ["emailId"].includes(field)
                      ? "email"
                      : "text"
                  }
                  {...register(field)}
                  placeholder={`Enter ${field.replace(/([A-Z])/g, " $1")}`}
                  className={`form-input ${errors[field] ? "error" : ""}`}
                />
                {errors[field] && (
                  <p className="error-message">{errors[field].message}</p>
                )}
              </div>
            ))}
          </div>
          {errors.root && (
            <p className="error-message">{errors.root.message}</p>
          )}
          <div className="form-actions">
            <button
              type="button"
              disabled={isSubmitting}
              className="btn-back"
              onClick={() => navigate(-1)}
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-submit"
            >
              {isSubmitting
                ? isEdit
                  ? "Updating..."
                  : "Creating..."
                : isEdit
                ? "Update"
                : "Submit"}
            </button>
            {isSubmitting && <Loader message="Submitting data..." />}
          </div>
        </form>
      </div>
    </div>
  );
}
