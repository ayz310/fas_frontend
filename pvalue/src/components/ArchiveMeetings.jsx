// src/pages/ArchiveMeetings.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import axios from "axios";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../styles/meetings.css"; // reuse same CSS
import apiClient from "../config/api";

const api = axios.create({
  baseURL: "https://localhost:7025",
  withCredentials: true,
});

export default function ArchiveMeetings() {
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

  // pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // fetch archived meetings
  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      setMsg("");
      setPage(1);
      try {
        const res = await apiClient.get("/api/meetings/list/archived");
        const arr = Array.isArray(res.data.data) ? res.data.data : [];
        const normalized = arr.map((m) => ({
          id: m.Id ?? m.id,
          meetingName: (m.MeetingName ?? m.meetingName ?? "").trim(),
          createDate: m.CreateDate ?? m.createDate ?? null,
          createdBy: m.CreatedBy ?? m.createdBy ?? "",
        }));
        setRawMeetings(normalized);
      } catch (e) {
        setErr(
          e.response?.data?.message ||
            e.message ||
            "Failed to load archive meetings"
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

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

  // sort newest first
  const filteredSorted = useMemo(() => {
    const arr = [...filteredUnique];
    arr.sort((a, b) => ts(b.createDate) - ts(a.createDate));
    return arr;
  }, [filteredUnique]);

  // pagination data
  const total = filteredSorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageRows = filteredSorted.slice(start, end);

  const buildPages = () => {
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
  };
  const pageNums = buildPages();

  // date formatting (MM/dd/yyyy hh:mm tt)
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
    return `${mm}/${dd}/${d.getFullYear()} ${String(hh).padStart(
      2,
      "0"
    )}:${min} ${ampm}`;
  };

  const clearSearch = () => {
    setSearchRaw("");
    setPage(1);
    searchInputRef.current?.focus();
  };

  return (
    <div className="container-fluid px-3">
      <div className="tab-container-one">
        {/* Tab */}
        <ul className="nav nav-tabs">
          <li className="nav-item active">
            <div className="nav-link active">
              <span>
                Archive Meetings (<span id="searchResultCount">{total}</span>)
              </span>
            </div>
          </li>
        </ul>

        {/* Toolbar */}
        <div
          className="toolbar mt-2 d-flex align-items-center gap-2 flex-wrap"
          style={{ justifyContent: "space-between" }}
        >
          <div
            className="search-wrap"
            style={{ minWidth: 260, flex: "1 1 320px", maxWidth: 520 }}
          >
            <div className="form-floating search-input">
              <img
                src="/images/icon-search.svg"
                className="input-icon left-icon"
                alt="search"
              />
              <input
                ref={searchInputRef}
                type="search"
                className="form-control"
                id="archiveMeetingSearchInTable"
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
              <label
                htmlFor="archiveMeetingSearchInTable"
                className="floating-hide"
              />
            </div>
          </div>

          <div
            className="actions d-flex align-items-center gap-2 flex-wrap"
            style={{ justifyContent: "flex-end" }}
          >
            <button className="btn btn-secondary" onClick={clearSearch}>
              Clear Filter
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive mt-2">
          <table className="table w-100">
            <thead>
              <tr>
                <th style={{ width: 260 }}>Meeting name</th>
                <th style={{ width: 170 }}>Created on</th>
                <th style={{ width: 170 }}>Created by</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                pageRows.map((m) => (
                  <tr key={m.id}>
                    <td>
                      {/* Server MVC page (as in Razor): */}
                      <Link
                        className="custom-link"
                        to={`/archive-attendees/${m.id}`}
                        title="Show Attendee"
                      >
                        {m.meetingName}
                      </Link>
                      {/* <a
                        className="custom-link"
                        href={`/archive-attendees/${m.id}`}
                        title="Show Attendee"
                      >
                        {m.meetingName}
                      </a> */}
                      {/* If you build a React archive-attendees page later:
                          <NavLink to={`/archive/attendees?meetingId=${m.id}`} className="custom-link">
                            {m.meetingName}
                          </NavLink>
                      */}
                    </td>
                    <td>{fmtDate(m.createDate)}</td>
                    <td>{m.createdBy}</td>
                  </tr>
                ))}

              {loading && (
                <tr>
                  <td colSpan={4}>Loading…</td>
                </tr>
              )}

              {!loading && pageRows.length === 0 && (
                <tr>
                  <td colSpan={4}>No archived meetings found.</td>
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

              {/* dynamic page numbers */}
              {pageNums.map((n, i) => (
                <li
                  key={i}
                  className={`page-item ${n === currentPage ? "active" : ""}`}
                >
                  <button className="page-link" onClick={() => setPage(n)}>
                    {n}
                  </button>
                </li>
              ))}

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

        {(err || msg) && (
          <div
            className={`alert ${err ? "alert-danger" : "alert-success"}`}
            role="alert"
            style={{ marginTop: 10 }}
          >
            {err || msg}
          </div>
        )}
      </div>
    </div>
  );
}
