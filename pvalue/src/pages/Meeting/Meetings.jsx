import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { MeetingFilters } from "../../components/Meeting/MeetingFilters";
import { MeetingTable } from "../../components/Meeting/MeetingTable";
import { MeetingPagination } from "../../components/Meeting/MeetingPagination";
import { UploadModal } from "../../components/Meeting/UploadModal";
import { BulkEditModal } from "../../components/Meeting/BulkEditModal";
import { ArchiveConfirmModal } from "../../components/Meeting/ArchiveConfirmModal";
import {
  useMeetings,
  useArchiveMeeting,
  useSendAlert,
} from "../../hooks/useMeeting";
import {
  COLUMNS,
  getDefaultFilters,
  buildQueryParams,
} from "../../utils/meetingUtils";
import "./Meetings.css";
import Loader from "../../components/Loader/Loader";

export default function Meeting() {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  // State
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("CreateDate");
  const [sortOrder, setSortOrder] = useState("DESC");
  const [filters, setFilters] = useState(getDefaultFilters());
  const [selected, setSelected] = useState(new Set());
  const [archiveConfirm, setArchiveConfirm] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [showBulkEdit, setShowBulkEdit] = useState(false);

  // Build query params using utility function
  const queryParams = useMemo(
    () =>
      buildQueryParams({ page, pageSize, search, sortBy, sortOrder, filters }),
    [page, pageSize, search, sortBy, sortOrder, filters]
  );

  // API calls
  const { data, isPending, error, isFetching } = useMeetings(queryParams);
  const archiveMutation = useArchiveMeeting();
  const sendAlertMutation = useSendAlert();

  // Reset page on filter change
  useEffect(() => setPage(1), [search, filters, sortBy, sortOrder]);

  // Clear selection on page change
  useEffect(() => setSelected(new Set()), [page]);

  // Handle sort
  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
    } else {
      setSortBy(key);
      setSortOrder("ASC");
    }
  };

  // Handle filter
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  // Handle select row
  const handleSelectRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Handle select all
  const handleSelectAll = () => {
    const ids = data?.data?.meetings?.map((m) => m.Id) || [];
    setSelected((prev) => {
      const next = new Set(prev);
      const allSelected = ids.every((id) => next.has(id));
      if (allSelected) {
        ids.forEach((id) => next.delete(id));
      } else {
        ids.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  // Send alert
  const handleSendAlert = () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return toast.error("Select at least one meeting");
    if (ids.length > 5) return toast.error("Max 5 meetings allowed");
    sendAlertMutation.mutate(ids, { onSuccess: () => setSelected(new Set()) });
  };

  // Archive meeting
  const handleArchive = () => {
    if (archiveConfirm) {
      archiveMutation.mutate(archiveConfirm);
      setArchiveConfirm(null);
    }
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearch("");
    setFilters(getDefaultFilters());
    setSortBy("CreateDate");
    setSortOrder("DESC");
    setPage(1);
    searchRef.current?.focus();
  };

  // Check if all selected
  const allSelected = useMemo(() => {
    const ids = data?.data?.meetings?.map((m) => m.Id) || [];
    return ids.length > 0 && ids.every((id) => selected.has(id));
  }, [data, selected]);

  const tableData = data?.data?.meetings || [];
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
      <div className="meeting-page">
        <div className="error-container">
          <i className="fas fa-exclamation-triangle"></i>
          <h3>Error loading meetings</h3>
          <p>{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="meeting-page">
      <div className="meeting-container">
        {sendAlertMutation.isPending && <Loader message="Sending Alerts..." />}

        <div className="meeting-header">
          <h2 className="meeting-title">
            <i className="fas fa-calendar-alt"></i> All Meetings
          </h2>
        </div>

        <div className="meeting-tab-header">
          <div className="meeting-tab">
            <i className="fas fa-calendar-check"></i> Meetings (
            {pagination.totalRecords || 0})
          </div>
        </div>

        <div className="meeting-card">
          <MeetingFilters
            search={search}
            setSearch={setSearch}
            onClear={handleClearFilters}
            onSendAlert={handleSendAlert}
            selectedCount={selected.size}
            sending={sendAlertMutation.isPending}
            onUpload={() => setShowUpload(true)}
            onBulkEdit={() => setShowBulkEdit(true)}
            searchRef={searchRef}
          />

          <MeetingTable
            data={tableData}
            columns={COLUMNS}
            selected={selected}
            onSelectRow={handleSelectRow}
            onSelectAll={handleSelectAll}
            allSelected={allSelected}
            sortConfig={{ sortBy, sortOrder }}
            onSort={handleSort}
            onArchive={(id) => setArchiveConfirm(id)}
            loading={isFetching}
            filters={filters}
            onFilterChange={handleFilterChange}
          />

          {!isPending && tableData.length > 0 && (
            <MeetingPagination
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

        {archiveConfirm && (
          <ArchiveConfirmModal
            onConfirm={handleArchive}
            onCancel={() => setArchiveConfirm(null)}
          />
        )}

        <UploadModal show={showUpload} onClose={() => setShowUpload(false)} />
        <BulkEditModal
          show={showBulkEdit}
          onClose={() => setShowBulkEdit(false)}
          meetings={tableData}
        />
      </div>
    </div>
  );
}
