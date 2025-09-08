// src/components/Attendees.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../auth/AuthContext";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../styles/attendees.css";

const api = axios.create({
  baseURL: "https://localhost:7025",
  withCredentials: true,
});

/* ---------------- Date helpers: normalize everything to ISO ---------------- */
function tryParseDate(d) {
  if (!d) return null;

  // /Date(1716451200000)/  (old .NET)
  if (typeof d === "string") {
    const msMatch = d.match(/\/Date\((\d+)\)\//);
    if (msMatch) {
      const dt = new Date(Number(msMatch[1]));
      return isNaN(dt) ? null : dt;
    }
  }

  if (typeof d === "number") {
    const dt = new Date(d);
    return isNaN(dt) ? null : dt;
  }

  if (typeof d === "string") {
    let s = d.trim();

    // "yyyy-MM-dd HH:mm:ss" -> "yyyy-MM-ddTHH:mm:ss"
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(s)) {
      s = s.replace(" ", "T");
    }

    // "MM/dd/yyyy hh:mm tt"
    const us = s.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2}) ?([APap][Mm])$/
    );
    if (us) {
      let [_, mm, dd, yyyy, hh, min, ampm] = us;
      mm = mm.padStart(2, "0");
      dd = dd.padStart(2, "0");
      let H = Number(hh) % 12;
      if (ampm.toLowerCase() === "pm") H += 12;
      const dt = new Date(
        `${yyyy}-${mm}-${dd}T${String(H).padStart(2, "0")}:${min}:00`
      );
      return isNaN(dt) ? null : dt;
    }

    const dt = new Date(s);
    if (!isNaN(dt)) return dt;
  }

  return null;
}
function toIso(d) {
  const dt = tryParseDate(d);
  return dt ? dt.toISOString() : null;
}
function fmtLocal(isoOrStr) {
  if (!isoOrStr) return "";
  const dt = new Date(isoOrStr);
  if (isNaN(dt)) return String(isoOrStr);
  return dt.toLocaleString(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

/* ---------------- Column definitions (toggle-able) ---------------- */
const COLS = [
  { key: "fullName", label: "Full Name" },
  { key: "meetingName", label: "Meeting Name" },
  { key: "flightStatus", label: "Flight Status" },
  { key: "state", label: "State" },
  { key: "phoneNumber", label: "Phone Number" },
  { key: "attendeeType", label: "Attendee Type" },
  { key: "flightLabel", label: "Flight Label" },
  { key: "flightNumber", label: "Flight Number" },
  { key: "departureDateTimeIso", label: "Departure DateTime" },
  { key: "arrivalDateTimeIso", label: "Arrival DateTime" },
  { key: "originAirport", label: "Origin Airport" },
  { key: "destinationAirport", label: "Destination Airport" },
  { key: "createdBy", label: "Created By" },
  // ✅ matches body/render field
  { key: "lastSyncDateTimeIso", label: "LastSync DateTime" },
  { key: "emailId", label: "Email ID" },
  { key: "carrierName", label: "Carrier Name" },
];

const VISIBILITY_STORAGE_KEY = "attendees_column_visibility_v1";

export default function Attendees() {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes("Admin");
  const isManager = user?.roles?.includes("Manager");

  const [sp] = useSearchParams();
  const meetingId = sp.get("meetingId") || "0";

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // ✅ new: sending + success message
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState("");

  // search + flight status filter
  const [search, setSearch] = useState("");
  const searchRef = useRef(null);
  const [flightStatus, setFlightStatus] = useState("");

  // selection
  const [selected, setSelected] = useState(new Set());

  // pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // row action menu
  const [openRowId, setOpenRowId] = useState(null);

  // column visibility (persist)
  const [colVisible, setColVisible] = useState(() => {
    const saved = localStorage.getItem(VISIBILITY_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    const initial = {};
    COLS.forEach((c) => (initial[c.key] = true));
    return initial;
  });
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const colMenuRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(VISIBILITY_STORAGE_KEY, JSON.stringify(colVisible));
  }, [colVisible]);

  useEffect(() => {
    const onDoc = (e) => {
      if (!colMenuRef.current) return;
      if (!colMenuRef.current.contains(e.target)) setColMenuOpen(false);
    };
    document.addEventListener("click", onDoc, true);
    document.addEventListener("scroll", onDoc, true);
    return () => {
      document.removeEventListener("click", onDoc, true);
      document.removeEventListener("scroll", onDoc, true);
    };
  }, []);

  /* ---------------- FETCH + Normalize ---------------- */
  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      setMsg("");
      setSelected(new Set());
      setOpenRowId(null);
      setPage(1);
      try {
        const idNum = Number(meetingId) || 0;
        const res = await api.get(`/api/attenddes`, { params: { id: idNum } });

        // payload can be: [ ... ] or { data: [...] } or { Data: [...] }
        const payload = res?.data?.Data ?? res?.data?.data ?? res?.data;
        const arr = Array.isArray(payload) ? payload : [];

        const norm = arr.map((x) => {
          const meetingName = x.MeetingName ?? x.meetingName ?? "";
          const fullName =
            (x.FullName ?? x.fullName ?? "").trim() ||
            [x.FirstName ?? x.firstName, x.LastName ?? x.lastName]
              .filter(Boolean)
              .join(" ")
              .trim();

        return {
            id: x.Id ?? x.id,
            meetingId: x.MeetingID ?? x.meetingID ?? x.meetingId ?? 0,
            meetingName,
            fullName,

            // status rule (complete like MVC)
            flightStatus: computeFlightStatus(x),

            state: x.State ?? x.state ?? "",
            phoneNumber: x.PhoneNumber ?? x.phoneNumber ?? "",
            attendeeType: x.AttendeeType ?? x.attendeeType ?? "",
            flightLabel: x.FlightType ?? x.flightType ?? "",
            flightNumber: x.DepartureFlightNumber ?? x.departureFlightNumber ?? "",

            originAirport: x.OriginAirport ?? x.originAirport ?? "",
            destinationAirport: x.DestinationAirport ?? x.destinationAirport ?? "",

            createdBy: x.CreatedBy ?? x.createdBy ?? "",
            emailId: x.EmailId ?? x.emailId ?? "",
            carrierName: x.CarrierName ?? x.carrierName ?? "",

            // ✅ normalize dates to ISO now
            departureDateTimeIso: toIso(x.DepartureDateTime ?? x.departureDateTime),
            arrivalDateTimeIso: toIso(x.ArrivalDateTime ?? x.arrivalDateTime),
            lastSyncDateTimeIso: toIso(x.LastSyncDateTime ?? x.lastSyncDateTime),
          };
        });

        setRows(norm);
      } catch (e) {
        console.error("ATTENDEES fetch error:", e);
        setErr(e.response?.data?.message || e.message || "Failed to load attendees");
      } finally {
        setLoading(false);
      }
    })();
  }, [meetingId]);

  /* ---------------- Derived UI state ---------------- */
  const titleText = useMemo(() => {
    if (rows.length === 0) return "All Attendee";
    const set = new Set(rows.map((r) => (r.meetingName || "").trim().toLowerCase()));
    if (set.size === 1) return rows[0].meetingName || "All Attendee";
    return "All Attendee";
  }, [rows]);

  const flightOptions = useMemo(() => {
    const set = new Set();
    for (const r of rows) {
      const fs = (r.flightStatus || "").trim();
      if (!fs) continue;
      set.add(fs.toLowerCase().includes("delayed") ? "Delayed" : fs);
    }
    const list = Array.from(set).sort((a, b) => a.localeCompare(b));
    const idx = list.indexOf("Incomplete information");
    if (idx > -1) {
      list.splice(idx, 1);
      list.push("Incomplete information");
    }
    return list;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (flightStatus) {
        if (flightStatus === "Delayed") {
          if (!String(r.flightStatus || "").toLowerCase().includes("delayed")) return false;
        } else if ((r.flightStatus || "") !== flightStatus) {
          return false;
        }
      }
      if (!q) return true;
      const hay = (
        `${r.fullName} ${r.meetingName} ${r.emailId} ${r.state} ${r.attendeeType} ${r.originAirport} ${r.destinationAirport}`
      ).toLowerCase();
      return hay.includes(q);
    });
  }, [rows, search, flightStatus]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);

  const pageNums = useMemo(() => {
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
  }, [currentPage, totalPages]);

  const allChecked = useMemo(
    () => pageRows.length > 0 && pageRows.every((r) => selected.has(r.id)),
    [pageRows, selected]
  );

  const toggleRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allChecked) pageRows.forEach((r) => next.delete(r.id));
      else pageRows.forEach((r) => next.add(r.id));
      return next;
    });
  };

  const clearFilters = () => {
    setSearch("");
    setFlightStatus("");
    setPage(1);
    searchRef.current?.focus();
  };

  /* ---------------- Send Alerts (manual) ---------------- */
  async function sendAlerts() {
    if (selected.size === 0) {
      setErr("Please select at least one attendee to send alerts.");
      return;
    }
    const ids = Array.from(selected).join(","); // e.g., "12,45,78"

    setSending(true);
    setErr("");
    setMsg("");

    try {
      // Your MVC action signature: SendAlert(..., string Id)
      // Adjust path if your controller route differs.
      const res = await api.post("/MeetingUser/SendAlert", null, {
        params: { Id: ids },
      });

      const data = res?.data?.Data ?? res?.data?.data ?? res?.data ?? {};
      const isSuccess = data.IsSuccess ?? data.isSuccess ?? false;
      const message =
        data.Message ?? data.message ?? (isSuccess ? "Alerts sent successfully." : "Failed to send alerts.");

      if (isSuccess) {
        setMsg(message);
        // Optionally clear selection
        // setSelected(new Set());
      } else {
        setErr(message);
      }
    } catch (e) {
      setErr(e.response?.data?.message || e.message || "Failed to send alerts.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="container-fluid px-3">
      <div className="tab-container-one">
        <ul className="nav nav-tabs">
          <li className="nav-item active">
            <div className="nav-link active">
              <span>
                {titleText} (<span id="searchResultCount">{total}</span>)
              </span>
            </div>
          </li>
        </ul>

        {/* Filters bar */}
        <div className="table-filter-listing mt-2">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            {/* LEFT: Search + Flight Status */}
            <div className="d-flex flex-wrap align-items-center gap-2">
              {/* Search */}
              <div className="form-floating search-input" style={{ minWidth: 260, maxWidth: 520 }}>
                <img src="/images/icon-search.svg" className="input-icon left-icon" alt="search" />
                <input
                  ref={searchRef}
                  type="search"
                  className="form-control"
                  placeholder="Search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              {/* Flight Status */}
              <select
                className="form-select"
                value={flightStatus}
                onChange={(e) => {
                  setFlightStatus(e.target.value);
                  setPage(1);
                }}
                style={{ minWidth: 200 }}
              >
                <option value="">Flight Status</option>
                {flightOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* RIGHT: Clear + Columns + Actions */}
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button className="btn btn-secondary" onClick={clearFilters}>
                Clear Filter
              </button>

              <button
                className="btn btn-secondary"
                onClick={sendAlerts}
                disabled={selected.size === 0 || sending}
                title={selected.size === 0 ? "Select at least one attendee" : "Send flight alerts"}
              >
                {sending ? "Sending…" : `Send Alert${selected.size ? ` (${selected.size})` : ""}`}
              </button>

              {(isAdmin || isManager) && (
                <>
                  {/* Columns dropdown */}
                  <div className="position-relative" ref={colMenuRef}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => setColMenuOpen((s) => !s)}
                      aria-expanded={colMenuOpen}
                    >
                      Columns
                    </button>
                    {colMenuOpen && (
                      <div className="dropdown-menu show" style={{ right: 0, left: "auto", minWidth: 260 }}>
                        <div className="p-2 column-toggler">
                          {COLS.map((c) => (
                            <label key={c.key} className="d-block mb-1">
                              <input
                                type="checkbox"
                                className="me-2"
                                checked={!!colVisible[c.key]}
                                onChange={(e) =>
                                  setColVisible((prev) => ({ ...prev, [c.key]: e.target.checked }))
                                }
                              />
                              {c.label}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <NavLink to="/attendees/add" className="btn btn-primary">
                    Add Attendee
                  </NavLink>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive mt-2">
          <table className="table w-100">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input type="checkbox" checked={allChecked} onChange={toggleAll} />
                </th>
                {COLS.map((c) => (colVisible[c.key] ? <th key={c.key}>{c.label}</th> : null))}
                <th style={{ width: 60 }} />
              </tr>
            </thead>
            <tbody>
              {!loading &&
                pageRows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.has(r.id)}
                        onChange={() => toggleRow(r.id)}
                      />
                    </td>

                    {colVisible.fullName && <td>{r.fullName}</td>}
                    {colVisible.meetingName && <td>{r.meetingName}</td>}
                    {colVisible.flightStatus && (
                      <td style={{ color: colorForStatus(r.flightStatus) }}>
                        {r.flightStatus || ""}
                      </td>
                    )}
                    {colVisible.state && <td>{r.state}</td>}
                    {colVisible.phoneNumber && <td>{r.phoneNumber}</td>}
                    {colVisible.attendeeType && <td>{r.attendeeType}</td>}
                    {colVisible.flightLabel && <td>{r.flightLabel}</td>}
                    {colVisible.flightNumber && <td>{r.flightNumber}</td>}
                    {colVisible.departureDateTimeIso && (
                      <td className="text-nowrap">{fmtLocal(r.departureDateTimeIso)}</td>
                    )}
                    {colVisible.arrivalDateTimeIso && (
                      <td className="text-nowrap">{fmtLocal(r.arrivalDateTimeIso)}</td>
                    )}
                    {colVisible.originAirport && <td>{r.originAirport}</td>}
                    {colVisible.destinationAirport && <td>{r.destinationAirport}</td>}
                    {colVisible.createdBy && <td>{r.createdBy}</td>}
                    {colVisible.lastSyncDateTimeIso && (
                      <td className="text-nowrap">{fmtLocal(r.lastSyncDateTimeIso)}</td>
                    )}
                    {colVisible.emailId && <td>{r.emailId}</td>}
                    {colVisible.carrierName && <td>{r.carrierName}</td>}

                    <td className="text-end position-relative">
                      <button
                        onClick={() => setOpenRowId((p) => (p === r.id ? null : r.id))}
                        aria-label="More"
                      >
                        <i className="fas fa-ellipsis-h fs-22" />
                      </button>
                      {openRowId === r.id && (
                        <ul
                          className="dropdown-menu show"
                          style={{ right: 0, left: "auto", minWidth: 220 }}
                        >
                          <li>
                                <NavLink className="dropdown-item" to={`/attendees/view/${r.id}`}>
  <i className="fas fa-eye me-2"></i> View details
</NavLink>
                          </li>
                          {(isAdmin || isManager) && (
                            <>
                              <li>
                                <NavLink className="dropdown-item" to={`/attendees/edit/${r.id}`}>
                                  <i className="fas fa-edit me-2"></i> Edit
                                </NavLink>
                              </li>
                              <li>
                                <button
                                  className="dropdown-item"
                                  onClick={() => alert("Delete flow here")}
                                >
                                  <i className="fas fa-trash me-2"></i> Delete
                                </button>
                              </li>
                            </>
                          )}
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}
              {loading && (
                <tr>
                  <td colSpan={999}>Loading…</td>
                </tr>
              )}
              {!loading && pageRows.length === 0 && (
                <tr>
                  <td colSpan={999}>No attendees found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && total > 0 && (
          <div className="tbl-footer">
            <div className="footer-left">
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
                    <button className="page-link" onClick={() => setPage(1)}>1</button>
                  </li>
                  {pageNums[0] > 2 && (
                    <li className="page-item disabled"><span className="page-link">…</span></li>
                  )}
                </>
              )}

              {pageNums.map((n) => (
                <li key={n} className={`page-item ${n === currentPage ? "active" : ""}`}>
                  <button className="page-link" onClick={() => setPage(n)}>{n}</button>
                </li>
              ))}

              {pageNums[pageNums.length - 1] < totalPages && (
                <>
                  {pageNums[pageNums.length - 1] < totalPages - 1 && (
                    <li className="page-item disabled"><span className="page-link">…</span></li>
                  )}
                  <li className={`page-item ${currentPage === totalPages ? "active" : ""}`}>
                    <button className="page-link" onClick={() => setPage(totalPages)}>
                      {totalPages}
                    </button>
                  </li>
                </>
              )}

              <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                  Next
                </button>
              </li>
            </ul>
          </div>
        )}

        {/* Messages */}
        {msg && <div className="alert alert-success mt-2">{msg}</div>}
        {err && <div className="alert alert-danger mt-2">{err}</div>}
      </div>
    </div>
  );
}

/* ---------------- Helpers ---------------- */
function computeFlightStatus(x) {
  // Same logic as your Razor view
  const missing =
    !(x?.DepartureFlightNumber ?? x?.departureFlightNumber) ||
    !(x?.CarrierCode ?? x?.carrierCode) ||
    !(x?.AttendeeType ?? x?.attendeeType) ||
    !(x?.OriginAirport ?? x?.originAirport) ||
    !(x?.DestinationAirport ?? x?.destinationAirport);

  if (missing) return "Incomplete information";

  const raw = (x?.FlightStatus ?? x?.flightStatus ?? "").trim();
  if (!raw) return "";

  if (raw.toLowerCase() === "ontime") return "OnTime";
  return raw.toLowerCase().includes("delayed") ? "Delayed" : raw;
}
function colorForStatus(s) {
  if (!s) return undefined;
  if (s === "OnTime") return "green";
  return "red";
}
