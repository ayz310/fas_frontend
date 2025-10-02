import { createElement } from "react";
import { NavLink } from "react-router-dom";

// Column definitions
export const COLUMNS = [
  {
    key: "MeetingName",
    label: "Meeting Name",
    sortable: true,
    filterable: true,
    sortKey: "MeetingName",
    filterKey: "filterMeetingName",
    filterType: "text",
    align: "left",
    render: (row) =>
      createElement(
        NavLink,
        {
          to: `/attendees?meetingId=${row.Id}`,
          className: "meeting-name-link",
        },
        row.MeetingName
      ),
  },
  {
    key: "CreateDate",
    label: "Created On",
    sortable: true,
    filterable: true,
    sortKey: "CreateDate",
    filterKey: "filterCreateDate",
    filterType: "date",
    align: "center",
    render: (row) => formatDate(row.CreateDate),
  },
  {
    key: "CreatedBy",
    label: "Created By",
    sortable: true,
    filterable: true,
    sortKey: "CreatedBy",
    filterKey: "filterCreatedBy",
    filterType: "text",
    align: "center",
  },
];

// Get default filters
export function getDefaultFilters() {
  return {
    filterMeetingName: "",
    filterCreateDate: "",
    filterCreatedBy: "",
  };
}

// Format date: DD/MM/YYYY HH:MM AM/PM
export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  let hh = d.getHours();
  const ap = hh >= 12 ? "PM" : "AM";
  hh = hh % 12 || 12;
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${String(hh).padStart(2, "0")}:${min} ${ap}`;
}

// Convert date input (YYYY-MM-DD) to DD/MM/YYYY format for API
export function formatDateForAPI(dateString) {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
}

// Build query params with proper date formatting
export function buildQueryParams({
  page,
  pageSize,
  search,
  sortBy,
  sortOrder,
  filters,
}) {
  const params = { page, pageSize, sortBy, sortOrder };

  if (search.trim()) params.search = search.trim();

  Object.keys(filters).forEach((key) => {
    if (filters[key]) {
      // Convert date filter format
      if (key === "filterCreateDate") {
        params[key] = formatDateForAPI(filters[key]);
      } else {
        params[key] = filters[key];
      }
    }
  });

  return params;
}
