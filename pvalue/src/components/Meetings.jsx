// src/pages/Meetings.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../auth/AuthContext";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../styles/meetings.css";

const api = axios.create({
  baseURL: "https://localhost:7025",
  withCredentials: true,
});

const MAX_SELECTION = 5;

export default function Meetings() {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes("Admin");
  const isManager = user?.roles?.includes("Manager");

  const { id: routeId } = useParams();
  const effectiveId = routeId ?? "0";

  const [rawMeetings, setRawMeetings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  // debounced search
  const [searchRaw, setSearchRaw] = useState("");
  const [search, setSearch] = useState("");
  const searchInputRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchRaw), 250);
    return () => clearTimeout(t);
  }, [searchRaw]);

  // 3-dot row menu
  const [openRowId, setOpenRowId] = useState(null);
  const menuRef = useRef(null);
  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenRowId(null);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setOpenRowId(null);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  // pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // selection
  const [selected, setSelected] = useState(new Set());

  // ---- fetch ----
  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      setMsg("");
      setSelected(new Set());
      setOpenRowId(null);
      setPage(1);
      try {
        const res = await api.get("/api/meetings");
        const arr = Array.isArray(res.data) ? res.data : [];
        const normalized = arr.map((m) => ({
          id: m.Id ?? m.id,
          meetingName: (m.MeetingName ?? m.meetingName ?? "").trim(),
          createDate: m.CreateDate ?? m.createDate ?? null,
          createdBy: m.CreatedBy ?? m.createdBy ?? "",
        }));
        setRawMeetings(normalized);
      } catch (e) {
        setErr(e.response?.data?.message || e.message || "Failed to load meetings");
      } finally {
        setLoading(false);
      }
    })();
  }, [effectiveId]);

  // distinct by meetingName (case-insensitive)
  const uniqueMeetings = useMemo(() => {
    const map = new Map();
    for (const m of rawMeetings) {
      const key = (m.meetingName || "").toLowerCase();
      if (!key) continue;
      if (!map.has(key)) map.set(key, m);
    }
    return Array.from(map.values());
  }, [rawMeetings]);

  // date → number (invalid/null = -Infinity)
  const ts = (v) => {
    const t = new Date(v).getTime();
    return Number.isFinite(t) ? t : -Infinity;
  };

  // filter
  const filteredUnique = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return uniqueMeetings;
    return uniqueMeetings.filter(
      (m) =>
        (m.meetingName || "").toLowerCase().includes(q) ||
        (m.createdBy || "").toLowerCase().includes(q)
    );
  }, [search, uniqueMeetings]);

  // ✅ sort newest first (by createDate)
  const filteredSorted = useMemo(() => {
    const arr = [...filteredUnique];
    arr.sort((a, b) => ts(b.createDate) - ts(a.createDate)); // DESC
    return arr;
  }, [filteredUnique]);

  // selection helpers
  const allChecked = useMemo(
    () =>
      filteredSorted.length > 0 &&
      selected.size === Math.min(filteredSorted.length, MAX_SELECTION),
    [filteredSorted, selected]
  );

  const toggleRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        return next;
      }
      if (next.size >= MAX_SELECTION) {
        setMsg(`You can select only ${MAX_SELECTION} meetings.`);
        return next;
      }
      next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (allChecked) {
      setSelected(new Set());
    } else {
      const ids = filteredSorted.slice(0, MAX_SELECTION).map((m) => m.id);
      setSelected(new Set(ids));
      if (filteredSorted.length > MAX_SELECTION) {
        setMsg(`Only the first ${MAX_SELECTION} visible meetings were selected.`);
      }
    }
  };

  const clearSearch = () => {
    setSearchRaw("");
    setPage(1);
    searchInputRef.current?.focus();
  };

  // pagination data
  const total = filteredSorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageRows = filteredSorted.slice(start, end);

  // page numbers
  const buildPages = () => {
    const maxNumbers = 6;
    if (totalPages <= maxNumbers) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const half = Math.floor(maxNumbers / 2);
    let from = Math.max(1, currentPage - half);
    let to = from + maxNumbers - 1;
    if (to > totalPages) {
      to = totalPages;
      from = to - maxNumbers + 1;
    }
    return Array.from({ length: maxNumbers }, (_, i) => from + i);
  };
  const pageNums = buildPages();

  // date formatting
  const fmtDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    let hh = d.getHours();
    const ampm = hh >= 12 ? "PM" : "AM";
    hh = hh % 12 || 12;
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${mm}/${dd}/${d.getFullYear()} ${String(hh).padStart(2, "0")}:${min} ${ampm}`;
  };

  const selectedIdsCsv = () => Array.from(selected).join(",");

  // ACTIONS
  const [actionBusy, setActionBusy] = useState(false);

  const handleSendAlert = async () => {
    setErr("");
    setMsg("");
    const ids = selectedIdsCsv();
    if (!ids) {
      setMsg("Please select at least one meeting.");
      return;
    }
    try {
      setActionBusy(true);
      const res = await api.get("/Meetings/SendAlert", { params: { meetingId: ids } });
      if (res.data?.isSuccess || res.data?.IsSuccess) {
        setMsg(res.data?.message || res.data?.Message || "Flight status alerts sent.");
      } else {
        setErr(res.data?.message || res.data?.Message || "Failed to send alerts.");
      }
    } catch (e) {
      setErr(e.response?.data?.message || e.message || "Failed to send alerts.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleArchiveMeetings = async () => {
    setErr("");
    setMsg("");
    const ids = selectedIdsCsv();
    if (!ids) {
      setMsg("Please select at least one meeting.");
      return;
    }
    try {
      setActionBusy(true);
      const res = await api.get("/MeetingUser/ArchiveMeetings", {
        params: { id: ids },
      });
      if (res.data?.isSuccess || res.data?.IsSuccess) {
        setMsg(res.data?.message || res.data?.Message || "Archived successfully.");
        const fresh = await api.get("/api/meetings");
        const arr = Array.isArray(fresh.data) ? fresh.data : [];
        const normalized = arr.map((m) => ({
          id: m.Id ?? m.id,
          meetingName: (m.MeetingName ?? m.meetingName ?? "").trim(),
          createDate: m.CreateDate ?? m.createDate ?? null,
          createdBy: m.CreatedBy ?? m.createdBy ?? "",
        }));
        setRawMeetings(normalized);
        setSelected(new Set());
      } else {
        setErr(res.data?.message || res.data?.Message || "Failed to archive.");
      }
    } catch (e) {
      setErr(e.response?.data?.message || e.message || "Failed to archive.");
    } finally {
      setActionBusy(false);
    }
  };

  // ===== Upload modal state/logic =====
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const [uploadMsg, setUploadMsg] = useState("");

  const openUpload = () => {
    setUploadErr("");
    setUploadMsg("");
    setUploadFile(null);
    setShowUpload(true);
  };
  const closeUpload = () => {
    if (!uploadBusy) setShowUpload(false);
  };

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") closeUpload();
    };
    if (showUpload) document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [showUpload, uploadBusy]);

  const handleUploadReset = () => {
    setUploadFile(null);
    setUploadErr("");
    setUploadMsg("");
  };

  const handleUploadSubmit = async (e) => {
    e?.preventDefault?.();

    if (!uploadFile) {
      setUploadErr("Please choose a file.");
      return;
    }

    try {
      setUploadBusy(true);
      setUploadErr("");
      setUploadMsg("");

      // If no checkbox is selected, send 0 so server can default.
      const selectedMeetingId = Array.from(selected)[0] ?? 0;

      const form = new FormData();
      form.append("formFile", uploadFile);               // IFormFile formFile
      form.append("selectedMeeting", selectedMeetingId); // int selectedMeeting (0 if none)

      // Call the React endpoint
      const res = await api.post("/Meetings/ImportDataReact", form, {
        // DO NOT set Content-Type; browser sets proper multipart boundary
        validateStatus: (s) => s >= 200 && s < 500,
        withCredentials: true,
      });

      if (res.status >= 200 && res.status < 300) {
        setUploadMsg(
          res.data?.message || res.data?.Message || "Import complete."
        );

        // refetch
        try {
          const fresh = await api.get("/api/meetings");
          const arr = Array.isArray(fresh.data) ? fresh.data : [];
          const normalized = arr.map((m) => ({
            id: m.Id ?? m.id,
            meetingName: (m.MeetingName ?? m.meetingName ?? "").trim(),
            createDate: m.CreateDate ?? m.createDate ?? null,
            createdBy: m.CreatedBy ?? m.createdBy ?? "",
          }));
          setRawMeetings(normalized);
          setSelected(new Set());
        } catch {}
        setTimeout(() => closeUpload(), 700);
      } else {
        setUploadErr(res.data?.message || res.data?.Message || "Import failed.");
      }
    } catch (ex) {
      setUploadErr(ex.response?.data?.message || ex.message || "Import failed.");
    } finally {
      setUploadBusy(false);
    }
  };
  // ===== /Upload modal state/logic =====

  // header checkbox indeterminate
  const headerCbRef = useRef(null);
  useEffect(() => {
    if (!headerCbRef.current) return;
    const totalVisible = Math.min(filteredSorted.length, MAX_SELECTION);
    headerCbRef.current.indeterminate =
      selected.size > 0 && selected.size < totalVisible;
  }, [filteredSorted.length, selected]);
  

  return (
    <div className="container-fluid px-3">
      <div className="tab-container-one">
        {/* Tab */}
        <ul className="nav nav-tabs">
          <li className="nav-item active">
            <div className="nav-link active">
              <span>
                Meetings (<span id="searchResultCount">{total}</span>)
              </span>
            </div>
          </li>
        </ul>

        {/* Toolbar */}
        <div
          className="toolbar mt-2 d-flex align-items-center gap-2 flex-wrap"
          style={{ justifyContent: "space-between" }}
        >
          <div className="search-wrap" style={{ minWidth: 260, flex: "1 1 320px", maxWidth: 520 }}>
            <div className="form-floating search-input">
              <img src="/images/icon-search.svg" className="input-icon left-icon" alt="search" />
              <input
                ref={searchInputRef}
                type="search"
                className="form-control"
                id="meetingSearchInTable"
                placeholder="Search Meeting"
                value={searchRaw}
                onChange={(e) => {
                  setSearchRaw(e.target.value);
                  setPage(1);
                }}
              />
              {searchRaw && (
                <img
                  src="/images/icon-close-dark.svg"
                  className="input-icon right-icon"
                  alt="clear"
                  onClick={clearSearch}
                  role="button"
                />
              )}
              <label htmlFor="meetingSearchInTable" className="floating-hide" />
            </div>
          </div>

          <div
            className="actions d-flex align-items-center gap-2 flex-wrap"
            style={{ justifyContent: "flex-end" }}
          >
            <button className="btn btn-secondary" onClick={clearSearch}>
              Clear Filter
            </button>

            <button
              className="btn btn-primary"
              onClick={handleArchiveMeetings}
              disabled={selected.size === 0 || actionBusy}
              title={selected.size === 0 ? "Select meetings first" : "Archive"}
            >
              {actionBusy ? "Archiving..." : "Archive Meeting"}
            </button>

            <button
              className="btn btn-secondary"
              onClick={handleSendAlert}
              disabled={selected.size === 0 || actionBusy}
              title={selected.size === 0 ? "Select meetings first" : "Send Alert"}
            >
              {actionBusy ? "Sending..." : "Send Alert"}
            </button>

            <>
              {/* Upload no longer depends on checkbox */}
              <button
                className="btn btn-primary"
                disabled={actionBusy}
                onClick={openUpload}
                title="Upload"
              >
                Upload
              </button>
              <button className="btn btn-secondary" disabled={actionBusy}>
                Bulk Edit
              </button>
            </>
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive mt-2">
          <table className="table w-100">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input
                    ref={headerCbRef}
                    type="checkbox"
                    title="Select All (max 5)"
                    checked={allChecked}
                    onChange={toggleAll}
                  />
                </th>
                <th style={{ width: 240 }}>Meeting name</th>
                <th style={{ width: 160 }}>Created on</th>
                <th style={{ width: 160 }}>Created by</th>
                <th style={{ width: 8 }} />
              </tr>
            </thead>
            <tbody>
              {!loading &&
                pageRows.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.has(m.id)}
                        onChange={() => toggleRow(m.id)}
                      />
                    </td>
                    <td>
                      <NavLink className="custom-link" to={`/attendees?meetingId=${m.id}`}>
                        {m.meetingName}
                      </NavLink>
                    </td>
                    <td>{fmtDate(m.createDate)}</td>
                    <td>{m.createdBy}</td>
                    <td
                      className="text-end action-cell"
                      style={{ width: 12, position: "relative" }}
                      ref={openRowId === m.id ? menuRef : null}
                    >
                      <button
                        className="p-0 more-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenRowId((prev) => (prev === m.id ? null : m.id));
                        }}
                        aria-label="More"
                      >
                        <i className="fas fa-ellipsis-h fs-22" />
                      </button>

                      {openRowId === m.id && (
                        <ul className="dropdown-menu show dropdown-menu-end" style={{ right: 0 }}>
                          <li>
                            <NavLink
                              className="dropdown-item d-flex align-items-center"
                              to={`/attendees?meetingId=${m.id}`}
                            >
                              <i className="fas fa-eye mr-2 fs-20" />
                              <span style={{ marginLeft: 6, fontSize: 15 }} className="mt-1">
                                View Details
                              </span>
                            </NavLink>
                          </li>
                          <li>
                            <NavLink
                              className="dropdown-item d-flex align-items-center"
                              to={`/meetings/update/${m.id}`}
                            >
                              <i className="fas fa-edit mr-2 fs-20" />
                              <span style={{ marginLeft: 6, fontSize: 15 }} className="mt-1">
                                Update Meeting
                              </span>
                            </NavLink>
                          </li>
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}

              {loading && (
                <tr>
                  <td colSpan={5}>Loading…</td>
                </tr>
              )}

              {!loading && pageRows.length === 0 && (
                <tr>
                  <td colSpan={5}>No meetings found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && total > 0 && (
          <div className="tbl-footer d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <span>Show</span>
              <select
                className="form-select show-select"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
              >
                {[10, 25, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <span>Entries</span>
            </div>

            <ul className="pagination dt-pagination">
              <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  Previous
                </button>
              </li>

              {pageNums[0] > 1 && (
                <>
                  <li className={`page-item ${currentPage === 1 ? "active" : ""}`}>
                    <button className="page-link" onClick={() => setPage(1)}>
                      1
                    </button>
                  </li>
                  {pageNums[0] > 2 && (
                    <li className="page-item disabled">
                      <span className="page-link">…</span>
                    </li>
                  )}
                </>
              )}

              {pageNums.map((n) => (
                <li key={n} className={`page-item ${n === currentPage ? "active" : ""}`}>
                  <button className="page-link" onClick={() => setPage(n)}>
                    {n}
                  </button>
                </li>
              ))}

              {pageNums[pageNums.length - 1] < totalPages && (
                <>
                  {pageNums[pageNums.length - 1] < totalPages - 1 && (
                    <li className="page-item disabled">
                      <span className="page-link">…</span>
                    </li>
                  )}
                  <li className={`page-item ${currentPage === totalPages ? "active" : ""}`}>
                    <button className="page-link" onClick={() => setPage(totalPages)}>
                      {totalPages}
                    </button>
                  </li>
                </>
              )}

              <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </li>
            </ul>
          </div>
        )}

        {(err || msg) && (
          <div className={`alert ${err ? "alert-danger" : "alert-success"}`} role="alert" style={{ marginTop: 10 }}>
            {err || msg}
          </div>
        )}
      </div>

      {/* ===== Upload Modal (styled) ===== */}
      {showUpload && (
        <div
          className="modal-backdrop-custom"
          onClick={(e) => {
            if (e.target.classList.contains("modal-backdrop-custom")) closeUpload();
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
        >
          <div className="modal-dialog-custom" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="modal-header-custom">
              <h4>Upload Meeting Data</h4>
              <button type="button" className="close-btn" onClick={closeUpload} disabled={uploadBusy}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            {/* Body */}
            <div className="modal-body-custom">
              <label className="form-label fw-semibold mb-2">Select a file to upload:</label>
              <div className="upload-file-box">
                <input
                  type="file"
                  className="form-control"
                  accept=".xlsx,.csv"
                  onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                  disabled={uploadBusy}
                />
              </div>
              {uploadErr && <div className="alert alert-danger py-2 mt-3">{uploadErr}</div>}
              {uploadMsg && <div className="alert alert-success py-2 mt-3">{uploadMsg}</div>}
            </div>

            {/* Footer */}
            <div className="modal-footer-custom">
              <a
                className="download-link"
                onClick={() => (window.location.href = "/Meetings/DownloadSampleFile")}
              >
                <i className="fas fa-cloud-download-alt"></i>
                Download Sample File
              </a>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={handleUploadReset}
                  disabled={uploadBusy}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleUploadSubmit}
                  disabled={uploadBusy || !uploadFile}
                >
                  {uploadBusy ? "Uploading..." : "Upload"}
                </button>
              </div>
            </div>

            <div className="upload-footnote px-3 pb-3">
              * Please use this file format to ensure successful upload.
            </div>
          </div>
        </div>
      )}
      {/* ===== /Upload Modal ===== */}
    </div>
  );
}
