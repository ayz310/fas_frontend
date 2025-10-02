import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useUploadMeeting } from "../../hooks/useMeeting";
import Loader from "../Loader/Loader";

export function UploadModal({ show, onClose }) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();
  const uploadMut = useUploadMeeting();
  const selectedFile = watch("file");

  const onSubmit = async (data) => {
    if (!data.file?.[0]) return toast.error("Please select a file");

    const formData = new FormData();
    formData.append("formFile", data.file[0]);

    try {
      await uploadMut.mutateAsync(formData);
      toast.success("File uploaded successfully");
      reset();
      onClose();
    } catch (err) {
      toast.error(err.message || "Upload failed");
    }
  };

  if (!show) return null;

  return (
    <>
      {uploadMut.isPending ? (
        <Loader message="Uploading..." />
      ) : (
        <div className="modal-overlay" onClick={onClose}>
          <div
            className="modal-dialog modern-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="modal-header-modern">
              <div className="modal-icon-wrapper upload-icon">
                <i className="fas fa-cloud-upload-alt"></i>
              </div>
              <h3>Upload Meeting Data</h3>
              <p>Import meetings from Excel file</p>
              <button className="close-btn-modern" onClick={onClose}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              {/* Body */}
              <div className="modal-body-modern">
                <div className="upload-area">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    id="file-upload"
                    className="file-input-hidden"
                    {...register("file", {
                      required: "File is required",
                      validate: {
                        type: (f) => {
                          const ext = f?.[0]?.name
                            .split(".")
                            .pop()
                            .toLowerCase();
                          return (
                            ["xlsx", "xls"].includes(ext) ||
                            "Only Excel files (.xlsx, .xls)"
                          );
                        },
                        size: (f) =>
                          f?.[0]?.size <= 10 * 1024 * 1024 ||
                          "File size must be less than 10MB",
                      },
                    })}
                  />
                  <label htmlFor="file-upload" className="upload-label">
                    {selectedFile?.[0] ? (
                      <div className="file-selected">
                        <i className="fas fa-file-excel file-icon"></i>
                        <div className="file-info">
                          <p className="file-name">{selectedFile[0].name}</p>
                          <p className="file-size">
                            {(selectedFile[0].size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="upload-placeholder">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <p>Click to browse or drag & drop</p>
                        <span>Excel files only (.xlsx, .xls) • Max 10MB</span>
                      </div>
                    )}
                  </label>
                  {errors.file && (
                    <p className="error-message">{errors.file.message}</p>
                  )}
                </div>

                <div className="info-box">
                  <i className="fas fa-info-circle"></i>
                  <div>
                    <p className="info-title">Important Notes:</p>
                    <ul className="info-list">
                      <li>Download the sample template first</li>
                      <li>Fill in meeting data as per template</li>
                      <li>Maximum 10MB file size allowed</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="modal-footer-modern">
                <a
                  href="/SampleFile.xlsx"
                  download
                  className="download-sample-link"
                >
                  <i className="fas fa-download"></i> Download Sample Template
                </a>
                <div className="footer-actions">
                  <button
                    type="button"
                    className="btn-secondary-modern"
                    onClick={() => reset()}
                  >
                    <i className="fas fa-redo"></i> Reset
                  </button>
                  <button
                    type="submit"
                    className="btn-primary-modern"
                    disabled={uploadMut.isPending}
                  >
                    <i className="fas fa-upload"></i>{" "}
                    {uploadMut.isPending ? "Uploading..." : "Upload File"}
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
