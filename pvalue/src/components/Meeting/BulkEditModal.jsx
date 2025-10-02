import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useBulkEdit, useDownloadMeetingExcel } from "../../hooks/useMeeting";
import Loader from "../Loader/Loader";

export function BulkEditModal({ show, onClose, meetings }) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();
  const bulkMut = useBulkEdit();
  const downloadMut = useDownloadMeetingExcel();
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const selectedMeetingId = watch("meeting");
  const selectedFile = watch("file");

  // Get selected meeting object
  const selectedMeeting = meetings.find(
    (m) => m.Id === parseInt(selectedMeetingId)
  );

  // Filter meetings based on search
  const filteredMeetings = meetings.filter((m) =>
    (m.MeetingName || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectMeeting = (meeting) => {
    setValue("meeting", meeting.Id);
    setSearchTerm(meeting.MeetingName);
    setShowDropdown(false);
  };

  // Manual download on button click
  const handleDownloadFile = () => {
    if (!selectedMeetingId) {
      return toast.error("Please select a meeting first");
    }

    downloadMut.mutate(selectedMeetingId, {
      onSuccess: (response) => {
        const blob = new Blob([response.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${selectedMeeting?.MeetingName || "meeting"}_data.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success("File downloaded successfully");
      },
    });
  };

  const onSubmit = async (data) => {
    if (!data.meeting || !data.file?.[0])
      return toast.error("Select meeting and file");

    const formData = new FormData();
    formData.append("formFile", data.file[0]);
    formData.append("selectedMeeting", data.meeting);

    try {
      await bulkMut.mutateAsync(formData);
      toast.success("Bulk edit completed successfully");
      reset();
      setSearchTerm("");
      onClose();
    } catch (err) {
      toast.error(err.message || "Bulk edit failed");
    }
  };

  if (!show) return null;

  return (
    <>
      {bulkMut.isPending || downloadMut.isPending ? (
        <Loader
          message={
            downloadMut.isPending ? "Downloading..." : "Processing bulk edit..."
          }
        />
      ) : (
        <div className="modal-overlay" onClick={onClose}>
          <div
            className="modal-dialog modern-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="modal-header-modern">
              <div className="modal-icon-wrapper edit-icon">
                <i className="fas fa-edit"></i>
              </div>
              <h3>Bulk Edit Meeting Data</h3>
              <p>Update multiple meeting records at once</p>
              <button className="close-btn-modern" onClick={onClose}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              {/* Body */}
              <div className="modal-body-modern">
                {/* Meeting Search with Autocomplete */}
                <div className="form-group-modern">
                  <label className="form-label-modern">
                    <i className="fas fa-search"></i> Select Meeting
                  </label>
                  <div className="autocomplete-wrapper">
                    <input
                      type="text"
                      className="autocomplete-input"
                      placeholder="Search for a meeting..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setShowDropdown(true);
                        setValue("meeting", "");
                      }}
                      onFocus={() => setShowDropdown(true)}
                    />
                    <input
                      type="hidden"
                      {...register("meeting", {
                        required: "Meeting is required",
                      })}
                    />

                    {showDropdown && filteredMeetings.length > 0 && (
                      <div className="autocomplete-dropdown">
                        {filteredMeetings.map((m) => (
                          <div
                            key={m.Id}
                            className="autocomplete-item"
                            onClick={() => handleSelectMeeting(m)}
                          >
                            <i className="fas fa-calendar-alt"></i>
                            <div className="item-details">
                              <p className="item-name">{m.MeetingName}</p>
                              <small className="item-meta">
                                Created by {m.CreatedBy}
                              </small>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {showDropdown &&
                      searchTerm &&
                      filteredMeetings.length === 0 && (
                        <div className="autocomplete-dropdown">
                          <div className="autocomplete-empty">
                            <i className="fas fa-inbox"></i>
                            <p>No meetings found</p>
                          </div>
                        </div>
                      )}
                  </div>
                  {errors.meeting && (
                    <p className="error-message">{errors.meeting.message}</p>
                  )}
                </div>

                {/* File Upload */}
                <div className="form-group-modern">
                  <label className="form-label-modern">
                    <i className="fas fa-file-excel"></i> Upload Updated Excel
                    File
                  </label>
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    id="bulk-file-upload"
                    className="file-input-hidden"
                    {...register("file", {
                      required: "File is required",
                      validate: (f) => {
                        const ext = f?.[0]?.name.split(".").pop().toLowerCase();
                        return (
                          ["xlsx", "xls"].includes(ext) || "Only Excel files"
                        );
                      },
                    })}
                  />
                  <label htmlFor="bulk-file-upload" className="file-upload-btn">
                    {selectedFile?.[0] ? (
                      <div className="file-selected-compact">
                        <i className="fas fa-file-excel"></i>
                        <span>{selectedFile[0].name}</span>
                      </div>
                    ) : (
                      <>
                        <i className="fas fa-paperclip"></i> Choose File
                      </>
                    )}
                  </label>
                  {errors.file && (
                    <p className="error-message">{errors.file.message}</p>
                  )}
                </div>

                <div className="info-box">
                  <i className="fas fa-exclamation-circle"></i>
                  <div>
                    <p className="info-title">Important:</p>
                    <p className="info-text">
                      Select a meeting first, download its data, edit it, then
                      upload the updated file.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="modal-footer-modern">
                {/* Download File Button - Enabled only when meeting selected */}
                <button
                  type="button"
                  className="download-file-btn"
                  onClick={handleDownloadFile}
                  disabled={!selectedMeetingId || downloadMut.isPending}
                >
                  <i className="fas fa-download"></i>
                  {downloadMut.isPending ? "Downloading..." : "Download File"}
                </button>

                <div className="footer-actions">
                  <button
                    type="button"
                    className="btn-secondary-modern"
                    onClick={() => {
                      reset();
                      setSearchTerm("");
                    }}
                  >
                    <i className="fas fa-redo"></i> Reset
                  </button>
                  <button
                    type="submit"
                    className="btn-primary-modern"
                    disabled={bulkMut.isPending}
                  >
                    <i className="fas fa-check"></i>{" "}
                    {bulkMut.isPending ? "Processing..." : "Submit"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
