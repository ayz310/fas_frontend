import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { MeetingUserFilters } from "../../components/Meetinguser/MeetingUserFilters";
import { MeetingUserTable } from "../../components/Meetinguser/MeetingUserTable";
import { MeetingUserPagination } from "../../components/Meetinguser/MeetingUserPagination";
import { DeleteConfirmModal } from "../../components/Meetinguser/DeleteConfirmModal";
import {
  useMeetingUsers,
  useSendAlerts,
  useDeleteMeetingUser,
} from "../../hooks/useMeetingUser";
import {
  COLUMNS,
  VISIBILITY_STORAGE_KEY,
  getDefaultVisibility,
  getDefaultFilters,
  getMeetingName,
} from "../../utils/meetingUserUtils";
import "./Meetinguser.css";
import Loader from "../../components/Loader/Loader";

export default function MeetingUser() {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const meetingId = sp.get("meetingId") || null;
  const searchRef = useRef(null);
  const columnMenuRef = useRef(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("departuredatetime");
  const [sortOrder, setSortOrder] = useState("DESC");
  const [filters, setFilters] = useState(getDefaultFilters());
  const [selected, setSelected] = useState(new Set());
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [columnVisible, setColumnVisible] = useState(() => {
    const saved = localStorage.getItem(VISIBILITY_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    return getDefaultVisibility();
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        columnMenuRef.current &&
        !columnMenuRef.current.contains(event.target) &&
        !event.target.closest(".btn-menu")
      ) {
        setColMenuOpen(false);
      }
    };

    if (colMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [colMenuOpen]);

  const queryParams = useMemo(() => {
    const params = {
      page,
      pageSize,
      sortBy,
      sortOrder,
      ...(meetingId && { meetingId }),
    };

    if (search.trim()) params.search = search.trim();

    Object.keys(filters).forEach((key) => {
      if (filters[key]) params[key] = filters[key];
    });

    return params;
  }, [page, pageSize, search, sortBy, sortOrder, filters, meetingId]);

  const { data, isPending, error, isFetching } = useMeetingUsers(queryParams);
  const sendAlertsMutation = useSendAlerts();
  const deleteMutation = useDeleteMeetingUser();

  useEffect(() => {
    localStorage.setItem(VISIBILITY_STORAGE_KEY, JSON.stringify(columnVisible));
  }, [columnVisible]);

  useEffect(() => {
    setPage(1);
  }, [search, filters, sortBy, sortOrder]);

  useEffect(() => {
    setSelected(new Set());
  }, [page]);

  const handleSort = (sortKey) => {
    if (sortBy === sortKey) {
      setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
    } else {
      setSortBy(sortKey);
      setSortOrder("ASC");
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    const currentIds = data?.data?.data?.map((u) => u.Id) || [];
    setSelected((prev) => {
      const next = new Set(prev);
      const allSelected = currentIds.every((id) => next.has(id));
      if (allSelected) {
        currentIds.forEach((id) => next.delete(id));
      } else {
        currentIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const handleSendAlert = () => {
    const selectedIds = Array.from(selected);
    if (selectedIds.length === 0) {
      toast.error("Please select at least one attendee");
      return;
    }
    if (selectedIds.length > 5) {
      toast.error("You can choose only 5 attendees max");
      return;
    }
    sendAlertsMutation.mutate(selectedIds, {
      onSuccess: () => setSelected(new Set()),
    });
  };

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm);
      setDeleteConfirm(null);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setFilters(getDefaultFilters());
    setSortBy("departuredatetime");
    setSortOrder("DESC");
    setPage(1);
    searchRef.current?.focus();
  };

  const meetingName = useMemo(
    () => getMeetingName(data, meetingId),
    [data, meetingId]
  );

  const allSelected = useMemo(() => {
    const currentIds = data?.data?.data?.map((u) => u.Id) || [];
    return currentIds.length > 0 && currentIds.every((id) => selected.has(id));
  }, [data, selected]);

  const tableData = data?.data?.data || [];
  const pagination = data?.data?.pagination || {
    currentPage: 1,
    totalRecords: 0,
    totalPages: 1,
    pageSize: 10,
    hasNextPage: false,
    hasPreviousPage: false,
  };

  if (error) {
    return (
      <div className="error-container">
        <i className="fas fa-exclamation-triangle"></i>
        <h3>Error loading attendees</h3>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <div className="meeting-user-page">
      <div className="attendee-container">
        {sendAlertsMutation.isPending && (
          <Loader
            message="Sending Alerts..."
            subMessage="Processing attendee alerts, please wait"
          />
        )}

        <div className="meeting-header">
          <h2 className="meeting-title">
            <i className="fas fa-users"></i>
            {meetingName}
          </h2>
        </div>

        <div className="attendee-header">
          <div className="attendee-tab">
            <i className="fas fa-user-friends"></i> Attendees (
            {pagination.totalRecords})
          </div>
        </div>

        <div className="attendee-card">
          <MeetingUserFilters
            search={search}
            setSearch={setSearch}
            onClear={handleClearFilters}
            onSendAlert={handleSendAlert}
            selectedCount={selected.size}
            sending={sendAlertsMutation.isPending}
            onAdd={() => navigate("/attendees/add")}
            onColumnToggle={() => setColMenuOpen(!colMenuOpen)}
            searchRef={searchRef}
          />

          {colMenuOpen && (
            <div className="column-menu" ref={columnMenuRef}>
              <div className="menu-header">
                <i className="fas fa-columns"></i> Column Visibility
              </div>
              <div className="menu-content">
                {COLUMNS.map((c) => (
                  <label key={c.key} className="menu-item">
                    <input
                      type="checkbox"
                      checked={!!columnVisible[c.key]}
                      onChange={(e) =>
                        setColumnVisible((prev) => ({
                          ...prev,
                          [c.key]: e.target.checked,
                        }))
                      }
                    />
                    <span>{c.label}</span>
                  </label>
                ))}
              </div>
              <div className="menu-footer">
                <button
                  className="btn-reset"
                  onClick={() => setColumnVisible(getDefaultVisibility())}
                >
                  Reset to Default
                </button>
              </div>
            </div>
          )}

          <MeetingUserTable
            data={tableData}
            columns={COLUMNS}
            columnVisible={columnVisible}
            selected={selected}
            onSelectRow={handleSelectRow}
            onSelectAll={handleSelectAll}
            allSelected={allSelected}
            sortConfig={{ sortBy, sortOrder }}
            onSort={handleSort}
            onDelete={(id) => setDeleteConfirm(id)}
            loading={isFetching}
            filters={filters}
            onFilterChange={handleFilterChange}
          />

          {!isPending && tableData.length > 0 && (
            <MeetingUserPagination
              currentPage={pagination.currentPage}
              pageSize={pageSize}
              totalRecords={pagination.totalRecords}
              totalPages={pagination.totalPages}
              hasNextPage={pagination.hasNextPage}
              hasPreviousPage={pagination.hasPreviousPage}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          )}
        </div>

        {deleteConfirm && (
          <DeleteConfirmModal
            onConfirm={handleDelete}
            onCancel={() => setDeleteConfirm(null)}
          />
        )}
      </div>
    </div>
  );
}
