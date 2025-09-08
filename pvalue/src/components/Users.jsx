// src/pages/Users.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../auth/AuthContext";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../styles/users.css"; // toolbar/table/footer pagination classes shared

const api = axios.create({
  baseURL: "https://localhost:7025",
  withCredentials: true,
});

/* ---- date helpers (handle /Date(…)/, ticks, ISO) ---- */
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
// date → number for sort
const ts = (v) => {
  const t = tryParseDate(v)?.getTime() ?? NaN;
  return Number.isFinite(t) ? t : -Infinity;
};

export default function Users() {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes("Admin");
  const isManager = user?.roles?.includes("Manager");

  const [rawUsers, setRawUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // debounced search (like Meetings.jsx)
  const [searchRaw, setSearchRaw] = useState("");
  const [search, setSearch] = useState("");
  const searchInputRef = useRef(null);
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchRaw), 250);
    return () => clearTimeout(t);
  }, [searchRaw]);

  // pagination (same UX as Meetings.jsx)
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 3-dot row menu (custom, not bootstrap dropdown)
  const [openRowId, setOpenRowId] = useState(null);
  const menuRef = useRef(null);
  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenRowId(null);
    };
    const onEsc = (e) => e.key === "Escape" && setOpenRowId(null);
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  // delete/archive modals
  const [deleteId, setDeleteId] = useState(null);
  const [archiveId, setArchiveId] = useState(null);

  /* ---------- fetch users ---------- */
  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      try {
        const res = await api.get("/Account/UsersReact");
        const arr = Array.isArray(res.data) ? res.data : [];
        // normalize field casing
        const norm = arr.map((u) => ({
          id: u.id ?? u.Id,
          emailID: u.emailID ?? u.EmailID ?? u.email ?? u.Email,
          firstName: u.firstName ?? u.FirstName,
          lastName: u.lastName ?? u.LastName,
          roleNames: u.roleNames ?? u.RoleNames,
          createDate: u.createDate ?? u.CreateDate ?? u.createdAt,
          isArchived: u.isArchived ?? u.IsArchived ?? false,
        }));
        setRawUsers(norm);
      } catch (ex) {
        setErr("Failed to load users");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /* ---------- filter + sort (newest first) ---------- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rawUsers;
    return rawUsers.filter((u) => {
      const str = [
        u?.emailID,
        u?.firstName,
        u?.lastName,
        u?.roleNames,
        fmtDate(u?.createDate),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return str.includes(q);
    });
  }, [rawUsers, search]);

  const filteredSorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => ts(b.createDate) - ts(a.createDate));
    return arr;
  }, [filtered]);

  // pagination data
  const total = filteredSorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageRows = filteredSorted.slice(start, end);

  // page numbers with ellipses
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

  /* ---------- row actions ---------- */
  const handleEdit = (id) => (window.location.href = `/Account/Registration/${id}`);
  const confirmDelete = (id) => setDeleteId(id);
  const closeDelete = () => setDeleteId(null);
  const doDelete = async () => {
    if (!deleteId) return;
    try {
      await api.post("/Account/DeleteUser", { id: deleteId });
      setRawUsers((prev) => prev.filter((x) => x.id !== deleteId));
    } catch {
      alert("Delete failed");
    } finally {
      setDeleteId(null);
    }
  };

  const confirmArchive = (id) => setArchiveId(id);
  const closeArchive = () => setArchiveId(null);
  const doArchive = async () => {
    if (!archiveId) return;
    try {
      await api.get(`/Account/ArchiveUser/${archiveId}`);
      setRawUsers((prev) => prev.map((x) => (x.id === archiveId ? { ...x, isArchived: true } : x)));
    } catch {
      alert("Archive failed");
    } finally {
      setArchiveId(null);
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
                  Users (<span id="searchResultCount">{total}</span>)
                </span>
              </div>
            </li>
          </ul>

          <div className="tab-content">
            <div className="tab-pane active">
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
                      id="usersSearchInTable"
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
                    <label htmlFor="usersSearchInTable" className="floating-hide" />
                  </div>
                </div>

                <div className="actions d-flex align-items-center gap-2 flex-wrap" style={{ justifyContent: "flex-end" }}>
                  <button className="btn btn-secondary" onClick={clearSearch}>
                    Clear Filter
                  </button>
                  {(isAdmin || isManager) && (
                    <a href="/Account/Registration" className="btn btn-secondary">
                      Add User
                    </a>
                  )}
                </div>
              </div>

              {/* Table */}
              <div className="table-responsive mt-2" style={{ minHeight: "14rem" }}>
                {loading ? (
                  <div className="p-4">Loading…</div>
                ) : err ? (
                  <div className="text-danger p-3">{err}</div>
                ) : (
                  <table className="table w-100" id="tblUsersReact">
                    <thead>
                      <tr>
                        <th style={{ width: 260 }}>Email</th>
                        <th style={{ width: 160 }}>First Name</th>
                        <th style={{ width: 160 }}>Last Name</th>
                        <th style={{ width: 220 }}>Roles</th>
                        <th style={{ width: 180 }}>Created</th>
                        <th style={{ width: 12 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {pageRows.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <a className="custom-link" href={`/Account/Registration/${u.id}`} title="Show User">
                              {u.emailID}
                            </a>
                          </td>
                          <td>{u.firstName}</td>
                          <td>{u.lastName}</td>
                          <td>{u.roleNames}</td>
                          <td>{fmtDate(u.createDate)}</td>
                          <td
                            className="text-end action-cell"
                            style={{ width: 12, position: "relative" }}
                            ref={openRowId === u.id ? menuRef : null}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenRowId((prev) => (prev === u.id ? null : u.id));
                              }}
                              aria-label="More"
                            >
                              <i className="fas fa-ellipsis-h fs-22" />
                            </button>

                            {openRowId === u.id && (
                              <ul className="dropdown-menu show dropdown-menu-end" style={{ right: 0 }}>
                                <li>
                                  <a
                                    className="dropdown-item d-flex align-items-center"
                                    href="#"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleEdit(u.id);
                                    }}
                                    title="Edit User"
                                  >
                                    <i className="fas fa-edit mr-2 fs-20" />
                                    <span style={{ marginLeft: 6, fontSize: 15 }} className="mt-1">
                                      Edit
                                    </span>
                                  </a>
                                </li>
                                <li>
                                  <a
                                    className="dropdown-item d-flex align-items-center"
                                    href="#"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      confirmDelete(u.id);
                                      setOpenRowId(null);
                                    }}
                                    title="Delete User"
                                  >
                                    <i className="fas fa-trash-alt mr-2 fs-20" />
                                    <span style={{ marginLeft: 6, fontSize: 15 }} className="mt-1">
                                      Delete
                                    </span>
                                  </a>
                                </li>
                                <li>
                                  <a
                                    className="dropdown-item d-flex align-items-center"
                                    href="#"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      confirmArchive(u.id);
                                      setOpenRowId(null);
                                    }}
                                    title="Archive User"
                                  >
                                    <i className="fas fa-archive mr-2 fs-20" />
                                    <span style={{ marginLeft: 6, fontSize: 15 }} className="mt-1">
                                      Archive
                                    </span>
                                  </a>
                                </li>
                              </ul>
                            )}
                          </td>
                        </tr>
                      ))}

                      {!loading && pageRows.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-4">
                            No users found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Footer (same as Meetings.jsx) */}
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

      {/* Delete Modal */}
      {deleteId !== null && (
        <div className="modal-backdrop-custom">
          <div className="modal-card">
            <h4 className="text-center" style={{ fontSize: 18 }}>Delete?</h4>
            <p className="text-center">Are you sure you want to delete this user?</p>
            <div className="d-flex justify-content-center gap-2">
              <button className="btn btn-secondary" onClick={closeDelete}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={doDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Archive Modal */}
      {archiveId !== null && (
        <div className="modal-backdrop-custom">
          <div className="modal-card">
            <h4 className="text-center" style={{ fontSize: 18 }}>Archive User?</h4>
            <p className="text-center">Are you sure you want to archive this User?</p>
            <div className="d-flex justify-content-center gap-2">
              <button className="btn btn-secondary" onClick={closeArchive}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={doArchive}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
