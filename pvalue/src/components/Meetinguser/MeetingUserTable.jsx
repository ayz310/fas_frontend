import React, { useState, useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import {
  getUniqueValues,
  getCellValue,
  getBadgeClass,
} from "../../utils/meetingUserUtils";

export const MeetingUserTable = ({
  data,
  columns,
  columnVisible,
  selected,
  onSelectRow,
  onSelectAll,
  allSelected,
  sortConfig,
  onSort,
  onDelete,
  loading,
  filters,
  onFilterChange,
}) => {
  const [openFilter, setOpenFilter] = useState(null);
  const [openActionMenu, setOpenActionMenu] = useState(null);
  const filterRef = useRef(null);
  const actionMenuRef = useRef(null);

  // Close filter dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setOpenFilter(null);
      }
    };

    if (openFilter) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openFilter]);

  // Close action menu on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target)
      ) {
        setOpenActionMenu(null);
      }
    };

    if (openActionMenu !== null) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openActionMenu]);

  const getSortIcon = (col) => {
    if (sortConfig.sortBy !== col.sortKey) {
      return <i className="fas fa-sort sort-icon"></i>;
    }
    return sortConfig.sortOrder === "ASC" ? (
      <i className="fas fa-sort-up sort-icon active"></i>
    ) : (
      <i className="fas fa-sort-down sort-icon active"></i>
    );
  };

  const toggleFilter = (key, event) => {
    event.stopPropagation();
    setOpenFilter(openFilter === key ? null : key);
  };

  const toggleActionMenu = (userId, event) => {
    event.stopPropagation();
    setOpenActionMenu(openActionMenu === userId ? null : userId);
  };

  const renderFilterDropdown = (col) => {
    if (!col.filterable) return null;

    const isOpen = openFilter === col.key;
    const uniqueValues =
      col.filterType === "select" ? getUniqueValues(data, col.key) : [];

    return (
      <div className="column-filter" ref={isOpen ? filterRef : null}>
        <button
          className={`filter-toggle ${filters[col.filterKey] ? "active" : ""}`}
          onClick={(e) => toggleFilter(col.key, e)}
        >
          <i className="fas fa-filter"></i>
        </button>

        {isOpen && (
          <div className="filter-dropdown">
            <div className="filter-dropdown-header">
              <span>Filter {col.label}</span>
              <button
                className="filter-close"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenFilter(null);
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="filter-dropdown-content">
              {col.filterType === "select" ? (
                uniqueValues.length > 0 ? (
                  <div className="filter-options">
                    <label className="filter-option">
                      <input
                        type="radio"
                        name={col.key}
                        checked={!filters[col.filterKey]}
                        onChange={() => {
                          onFilterChange(col.filterKey, "");
                          setOpenFilter(null);
                        }}
                      />
                      <span>All</span>
                    </label>
                    {uniqueValues.map((value) => (
                      <label key={value} className="filter-option">
                        <input
                          type="radio"
                          name={col.key}
                          checked={filters[col.filterKey] === value}
                          onChange={() => {
                            onFilterChange(col.filterKey, value);
                            setOpenFilter(null);
                          }}
                        />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="filter-empty">No options available</div>
                )
              ) : col.filterType === "date" ? (
                <input
                  type="date"
                  className="filter-dropdown-input"
                  value={filters[col.filterKey] || ""}
                  onChange={(e) => {
                    onFilterChange(col.filterKey, e.target.value);
                  }}
                />
              ) : (
                <input
                  type="text"
                  className="filter-dropdown-input"
                  placeholder={`Filter ${col.label}...`}
                  value={filters[col.filterKey] || ""}
                  onChange={(e) =>
                    onFilterChange(col.filterKey, e.target.value)
                  }
                  onKeyDown={(e) => e.key === "Enter" && setOpenFilter(null)}
                  autoFocus
                />
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderCell = (user, col) => {
    const value = getCellValue(user, col.key);

    if (col.key === "status") {
      return <span className={getBadgeClass("status", value)}>{value}</span>;
    }

    if (col.key === "state") {
      return <span className={getBadgeClass("state", value)}>{value}</span>;
    }

    return value;
  };

  return (
    <div className="table-wrapper">
      <div className="table-container min-h-[400px]">
        {loading ? (
          <div className="table-loading-overlay h-screen flex items-center ">
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <table className="attendee-table">
            <thead>
              <tr>
                <th className="checkbox-col">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={onSelectAll}
                    className="table-checkbox"
                  />
                </th>
                {columns.map((col) =>
                  columnVisible[col.key] ? (
                    <th key={col.key} className="table-header">
                      <div className="header-content">
                        <span
                          className="header-text"
                          onClick={() => col.sortable && onSort(col.sortKey)}
                          style={{
                            cursor: col.sortable ? "pointer" : "default",
                          }}
                        >
                          {col.label}
                        </span>
                        <div className="header-actions">
                          {col.sortable && (
                            <span
                              onClick={() => onSort(col.sortKey)}
                              style={{ cursor: "pointer" }}
                            >
                              {getSortIcon(col)}
                            </span>
                          )}
                          {renderFilterDropdown(col)}
                        </div>
                      </div>
                    </th>
                  ) : null
                )}
                <th className="action-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && !loading ? (
                <tr>
                  <td colSpan="999" className="empty-cell">
                    <div className="empty-state">
                      <i className="fas fa-users-slash"></i>
                      <p>No attendees found</p>
                      <small>Try adjusting your search or filters</small>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((user) => (
                  <tr key={user.Id} className="table-row">
                    <td className="checkbox-col">
                      <input
                        type="checkbox"
                        checked={selected.has(user.Id)}
                        onChange={() => onSelectRow(user.Id)}
                        className="table-checkbox"
                      />
                    </td>
                    {columns.map((col) =>
                      columnVisible[col.key] ? (
                        <td key={col.key}>{renderCell(user, col)}</td>
                      ) : null
                    )}
                    <td className="action-col">
                      <div
                        className="action-dropdown"
                        ref={openActionMenu === user.Id ? actionMenuRef : null}
                      >
                        <button
                          className="action-btn"
                          onClick={(e) => toggleActionMenu(user.Id, e)}
                        >
                          <i className="fas fa-ellipsis-v"></i>
                        </button>

                        {openActionMenu === user.Id && (
                          <div className="action-menu action-menu-open">
                            <NavLink
                              className="menu-item"
                              to={`/attendees/view/${user.Id}`}
                              onClick={() => setOpenActionMenu(null)}
                            >
                              <i className="fas fa-eye"></i> View Details
                            </NavLink>
                            <NavLink
                              className="menu-item"
                              to={`/attendees/edit/${user.Id}`}
                              onClick={() => setOpenActionMenu(null)}
                            >
                              <i className="fas fa-edit"></i> Edit
                            </NavLink>
                            <button
                              className="menu-item danger"
                              onClick={() => {
                                onDelete(user.Id);
                                setOpenActionMenu(null);
                              }}
                            >
                              <i className="fas fa-trash"></i> Archive
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
