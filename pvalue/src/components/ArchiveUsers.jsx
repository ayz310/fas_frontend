// src/pages/ArchiveUsers.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../auth/AuthContext";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../styles/users.css"; // same toolbar/table CSS

const api = axios.create({
  baseURL: "https://localhost:7025",
  withCredentials: true,
});

/* ---- date helpers ---- */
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
  const dt = new Date(d);
  return isNaN(dt) ? null : dt;
}
function fmtDate(d) {
  const dt = tryParseDate(d);
  if (!dt) return "";
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  const yyyy = dt.getFullYear();
  let hh = dt.getHours();
  const ampm = hh >= 12 ? "PM" : "AM";
  hh = hh % 12 || 12;
  const hhStr = String(hh).padStart(2, "0");
  const min = String(dt.getMinutes()).padStart(2, "0");
  return `${mm}/${dd}/${yyyy} ${hhStr}:${min} ${ampm}`;
}
// date → number (invalid/null = -Infinity)
const ts = (v) => {
  const t = tryParseDate(v)?.getTime() ?? NaN;
  return Number.isFinite(t) ? t : -Infinity;
};

export default function ArchiveUsers() {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes("Admin");
  const isManager = user?.roles?.includes("Manager");

  const [rawUsers, setRawUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // debounced search (same as Meetings)
  const [searchRaw, setSearchRaw] = useState("");
  const [search, setSearch] = useState("");
  const searchInputRef = useRef(null);
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchRaw), 250);
    return () => clearTimeout(t);
  }, [searchRaw]);

  // pagination (same API as Meetings)
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // unarchive modal
  const [unarchiveId, setUnarchiveId] = useState(null);

  // fetch
  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      try {
        const res = await api.get("/Account/ArchiveUsersReact");
        const arr = Array.isArray(res.data) ? res.data : [];
        // normalize id casing if needed
        const norm = arr.map((u) => ({
          id: u.id ?? u.Id,
          emailID: u.emailID ?? u.EmailID ?? u.email ?? u.Email,
          firstName: u.firstName ?? u.FirstName,
          lastName: u.lastName ?? u.LastName,
          roleNames: u.roleNames ?? u.RoleNames,
          createDate: u.createDate ?? u.CreateDate ?? u.createdAt,
        }));
        setRawUsers(norm);
      } catch (ex) {
        console.error(ex);
        setErr("Failed to load archived users");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // filter + sort (newest first by createDate)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rawUsers;
    return rawUsers.filter((u) => {
      const blob = [
        u?.emailID,
        u?.firstName,
        u?.lastName,
        u?.roleNames,
        fmtDate(u?.createDate),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blob.includes(q);
    });
  }, [rawUsers, search]);

  const filteredSorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => ts(b.createDate) - ts(a.createDate)); // DESC
    return arr;
  }, [filtered]);

  // pagination data (exactly like Meetings)
  const total = filteredSorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageRows = filteredSorted.slice(start, end);

  // build page numbers with ellipses (same as Meetings)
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

  const clearSearch = () => {
    setSearchRaw("");
    setPage(1);
    searchInputRef.current?.focus();
  };

  const confirmUnarchive = (id) => setUnarchiveId(id);
  const closeUnarchive = () => setUnarchiveId(null);

  const doUnarchive = async () => {
    if (!unarchiveId) return;
    try {
      await api.get(`/Account/ActivateUser/${unarchiveId}`);
      // remove locally
      setRawUsers((prev) => prev.filter((x) => x.id !== unarchiveId));
    } catch (e) {
      console.error(e);
      alert("Unarchive failed");
    } finally {
      setUnarchiveId(null);
    }
  };

  return (
    <main className="ms-sm-auto after-login" id="after-login">
      <div className="container-fluid">
        <div className="tab-container-one">
          <ul className="nav nav-tabs">
            <li className="nav-item active">
              <div className="nav-link active">
                <span>
                  Archive Users (<span id="searchResultCount">{total}</span>)
                </span>
              </div>
            </li>
          </ul>

          <div className="tab-content">
            <div className="tab-pane active">
              {/* Toolbar (same layout as Meetings) */}
              <div
                className="toolbar mt-2 d-flex align-items-center gap-2 flex-wrap"
                style={{ justifyContent: "space-between" }}
              >
                <div
                  className="search-wrap"
                  style={{ minWidth: 260, flex: "1 1 320px", maxWidth: 520 }}
                >
                  <div className="form-floating search-input">
                    <img src="/images/icon-search.svg" className="input-icon left-icon" alt="search" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      className="form-control"
                      id="archUsersSearch"
                      placeholder="Search users"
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
                    <label htmlFor="archUsersSearch" className="floating-hide" />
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
              <div className="table-responsive mt-2" style={{ minHeight: "12rem" }}>
                {loading ? (
                  <div className="p-4">Loading…</div>
                ) : err ? (
                  <div className="text-danger p-3">{err}</div>
                ) : (
                  <table className="table w-100" id="tblArchiveUsersReact">
                    <thead>
                      <tr>
                        <th style={{ width: 260 }}>Email</th>
                        <th style={{ width: 160 }}>First Name</th>
                        <th style={{ width: 160 }}>Last Name</th>
                        <th style={{ width: 200 }}>Roles</th>
                        <th style={{ width: 180 }}>Created</th>
                        <th style={{ width: 60 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {pageRows.map((u) => (
                        <tr key={u.id}>
                          <td>{u.emailID}</td>
                          <td>{u.firstName}</td>
                          <td>{u.lastName}</td>
                          <td>{u.roleNames}</td>
                          <td>{fmtDate(u.createDate)}</td>
                          <td>
                            {(isAdmin || isManager) && (
                              <div className="form-floating p-0 m-0">
                                <div className="dropdown min-w-inherit">
                                  <a
                                    className="nav-link no-underline"
                                    href="#"
                                    id={`dropdown-${u.id}`}
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                  >
                                    <i className="icon-more fs-22" />
                                  </a>
                                  <ul className="dropdown-menu" aria-labelledby={`dropdown-${u.id}`}>
                                    <li>
                                      <a
                                        className="dropdown-item d-flex align-items-center"
                                        href="#"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          confirmUnarchive(u.id);
                                        }}
                                        title="Unarchive User"
                                      >
                                        <i className="fas fa-archive mr-2 fs-20" />
                                        <span style={{ marginLeft: 6, fontSize: 15 }} className="mt-1">
                                          Unarchive User
                                        </span>
                                      </a>
                                    </li>
                                  </ul>
                                </div>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}

                      {!loading && pageRows.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-4">
                            No archived users found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Footer (same as Meetings) */}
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
                      <button className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                        Next
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Unarchive Modal */}
      {unarchiveId !== null && (
        <div className="modal-backdrop-custom">
          <div className="modal-card">
            <h4 className="text-center" style={{ fontSize: 18 }}>
              Unarchive User?
            </h4>
            <p className="text-center">Are you sure you want to Unarchive this User?</p>
            <div className="d-flex justify-content-center gap-2">
              <button className="btn btn-secondary" onClick={closeUnarchive}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={doUnarchive}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
