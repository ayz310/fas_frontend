// src/pages/ArchiveAttendee.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import axios from "axios";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../styles/attendees.css"; // SAME look as Attendees tab
import apiClient from "../config/api";

const api = axios.create({
  baseURL: "https://localhost:7025",
  withCredentials: true,
});

/* ---------------- Date helpers ---------------- */
function tryParseDate(d) {
  if (!d) return null;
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
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(s))
      s = s.replace(" ", "T");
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

/* ---------------- Columns (same as Attendees.jsx) ---------------- */
const COLS = [
  { key: "fullName", label: "Full Name" },
  { key: "meetingName", label: "Meeting Name" },
  { key: "phoneNumber", label: "Phone Number" },
  { key: "attendeeType", label: "Attendee Type" },
  { key: "flightLabel", label: "Flight Label" },
  { key: "flightNumber", label: "Flight Number" },
  { key: "departureDateTimeIso", label: "Departure DateTime" },
  { key: "arrivalDateTimeIso", label: "Arrival DateTime" },
  { key: "originAirport", label: "Origin Airport" },
  { key: "destinationAirport", label: "Destination Airport" },
  { key: "createdBy", label: "Created By" },
  { key: "lastSyncDateTimeIso", label: "LastSync DateTime" },
  { key: "emailId", label: "Email ID" },
  { key: "carrierName", label: "Carrier Name" },
];

const VISIBILITY_STORAGE_KEY = "archive_attendees_column_visibility_v1";

/* ---------------- Component ---------------- */
export default function ArchiveAttendee() {
  // route: /archive/attendee/:id  -> backend expects ?id=
  const { id } = useParams();
  const meetingId = Number(id) || 0;

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // search + flight status filter
  const [search, setSearch] = useState("");
  const searchRef = useRef(null);
  const [flightStatus, setFlightStatus] = useState("");

  // selection
  const [selected, setSelected] = useState(new Set());
  const [openRowId, setOpenRowId] = useState(null);

  // pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // column visibility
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

  /* ---------------- FETCH + Normalize (archive endpoint) ---------------- */
  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      setSelected(new Set());
      setOpenRowId(null);
      setPage(1);

      try {
        const res = await apiClient.get(
          `/api/meetingusers/archived/${meetingId}`
        );
        const payload = res?.data?.data ?? res?.data ?? [];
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

            phoneNumber: x.PhoneNumber ?? x.phoneNumber ?? "",
            attendeeType: x.AttendeeType ?? x.attendeeType ?? "",
            flightLabel: x.FlightType ?? x.flightType ?? "",
            flightNumber:
              x.DepartureFlightNumber ?? x.departureFlightNumber ?? "",

            originAirport: x.OriginAirport ?? x.originAirport ?? "",
            destinationAirport:
              x.DestinationAirport ?? x.destinationAirport ?? "",

            createdBy: x.CreatedBy ?? x.createdBy ?? "",
            emailId: x.EmailId ?? x.emailId ?? x.Email ?? x.email ?? "",
            carrierName: x.CarrierName ?? x.carrierName ?? "",

            // dates normalized to ISO (same as Attendees.jsx)
            departureDateTimeIso: toIso(
              x.DepartureDateTime ?? x.departureDateTime
            ),
            arrivalDateTimeIso: toIso(x.ArrivalDateTime ?? x.arrivalDateTime),
            lastSyncDateTimeIso: toIso(
              x.LastSyncDateTime ?? x.lastSyncDateTime
            ),
          };
        });

        setRows(norm);
      } catch (e) {
        console.error("ARCHIVE fetch error:", e);
        setErr(
          e.response?.data?.message ||
            e.message ||
            "Failed to load archive attendees"
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [meetingId]);

  /* ---------------- Derived state (same as Attendees) ---------------- */
  const titleText = useMemo(() => {
    if (rows.length === 0) return "All Attendee";
    const set = new Set(
      rows.map((r) => (r.meetingName || "").trim().toLowerCase())
    );
    if (set.size === 1) return rows[0].meetingName || "All Attendee";
    return "All Attendee";
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (flightStatus) {
        if (flightStatus === "Delayed") {
          if (
            !String(r.flightStatus || "")
              .toLowerCase()
              .includes("delayed")
          )
            return false;
        } else if ((r.flightStatus || "") !== flightStatus) {
          return false;
        }
      }
      if (!q) return true;
      const hay =
        `${r.fullName} ${r.meetingName} ${r.emailId} ${r.state} ${r.attendeeType} ${r.originAirport} ${r.destinationAirport}`.toLowerCase();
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
    if (totalPages <= maxNumbers)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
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

  return (
    <div className="container-fluid px-3 archive-attendee">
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

        {/* Filters bar (same layout as Attendees) */}
        <div className="table-filter-listing mt-2">
          <div className="d-flex">
            {/* LEFT: Search + Flight Status */}
            <div className="d-flex">
              <div className="form-floating search-input">
                <img
                  src="/images/icon-search.svg"
                  className="input-icon left-icon"
                  alt="search"
                />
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
            </div>

            {/* RIGHT: Clear + Columns */}
            <div className="d-flex">
              <button className="btn btn-secondary" onClick={clearFilters}>
                Clear Filter
              </button>
            </div>
          </div>
        </div>

        {/* TABLE with horizontal scroller */}
        <div className="table-responsive">
          <table className="table w-100">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={toggleAll}
                  />
                </th>
                {COLS.map((c) =>
                  colVisible[c.key] ? <th key={c.key}>{c.label}</th> : null
                )}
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
                    {colVisible.phoneNumber && <td>{r.phoneNumber}</td>}
                    {colVisible.attendeeType && <td>{r.attendeeType}</td>}
                    {colVisible.flightLabel && <td>{r.flightLabel}</td>}
                    {colVisible.flightNumber && <td>{r.flightNumber}</td>}
                    {colVisible.departureDateTimeIso && (
                      <td className="text-nowrap">
                        {fmtLocal(r.departureDateTimeIso)}
                      </td>
                    )}
                    {colVisible.arrivalDateTimeIso && (
                      <td className="text-nowrap">
                        {fmtLocal(r.arrivalDateTimeIso)}
                      </td>
                    )}
                    {colVisible.originAirport && <td>{r.originAirport}</td>}
                    {colVisible.destinationAirport && (
                      <td>{r.destinationAirport}</td>
                    )}
                    {colVisible.createdBy && <td>{r.createdBy}</td>}
                    {colVisible.lastSyncDateTimeIso && (
                      <td className="text-nowrap">
                        {fmtLocal(r.lastSyncDateTimeIso)}
                      </td>
                    )}
                    {colVisible.emailId && <td>{r.emailId}</td>}
                    {colVisible.carrierName && <td>{r.carrierName}</td>}
                  </tr>
                ))}

              {loading && (
                <tr>
                  <td colSpan={999}>Loading…</td>
                </tr>
              )}
              {!loading && pageRows.length === 0 && (
                <tr>
                  <td colSpan={999}>No records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer (pagination) */}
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
              <li
                className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
              </li>

              {/* leading … */}
              {pageNums[0] > 1 && (
                <>
                  <li
                    className={`page-item ${currentPage === 1 ? "active" : ""}`}
                  >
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
                <li
                  key={n}
                  className={`page-item ${n === currentPage ? "active" : ""}`}
                >
                  <button className="page-link" onClick={() => setPage(n)}>
                    {n}
                  </button>
                </li>
              ))}

              {/* trailing … */}
              {pageNums[pageNums.length - 1] < totalPages && (
                <>
                  {pageNums[pageNums.length - 1] < totalPages - 1 && (
                    <li className="page-item disabled">
                      <span className="page-link">…</span>
                    </li>
                  )}
                  <li
                    className={`page-item ${
                      currentPage === totalPages ? "active" : ""
                    }`}
                  >
                    <button
                      className="page-link"
                      onClick={() => setPage(totalPages)}
                    >
                      {totalPages}
                    </button>
                  </li>
                </>
              )}

              <li
                className={`page-item ${
                  currentPage === totalPages ? "disabled" : ""
                }`}
              >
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
      </div>
    </div>
  );
}
