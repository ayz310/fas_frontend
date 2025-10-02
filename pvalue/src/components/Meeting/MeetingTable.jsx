import { useState, useRef, useEffect } from "react";

export function MeetingTable({
  data,
  columns,
  selected,
  onSelectRow,
  onSelectAll,
  allSelected,
  sortConfig,
  onSort,
  onArchive,
  loading,
  filters,
  onFilterChange,
}) {
  const [openMenuId, setOpenMenuId] = useState(null);
  const [openFilterCol, setOpenFilterCol] = useState(null);
  const menuRef = useRef(null);
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setOpenMenuId(null);
      if (filterRef.current && !filterRef.current.contains(e.target))
        setOpenFilterCol(null);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="table-container min-h-[400px]">
      <table className="attendee-table">
        <thead>
          <tr className="table-header">
            <th className="checkbox-col">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onSelectAll}
                className="table-checkbox"
              />
            </th>

            {columns.map((col) => (
              <th key={col.key} style={{ textAlign: col.align || "center" }}>
                <div
                  className={`header-content ${
                    col.align === "left" ? "header-left" : "header-center"
                  }`}
                >
                  <div
                    className="header-text"
                    onClick={() => col.sortable && onSort(col.sortKey)}
                  >
                    {col.label}
                  </div>
                  <div className="header-actions">
                    {col.sortable && (
                      <i
                        className={`fas fa-sort-${
                          sortConfig.sortBy === col.sortKey
                            ? sortConfig.sortOrder === "ASC"
                              ? "up"
                              : "down"
                            : "amount-down"
                        } sort-icon ${
                          sortConfig.sortBy === col.sortKey ? "active" : ""
                        }`}
                        onClick={() => onSort(col.sortKey)}
                      ></i>
                    )}
                    {col.filterable && (
                      <div className="column-filter">
                        <button
                          className={`filter-toggle ${
                            filters[col.filterKey] ? "active" : ""
                          }`}
                          onClick={() =>
                            setOpenFilterCol(
                              openFilterCol === col.key ? null : col.key
                            )
                          }
                        >
                          <i className="fas fa-filter"></i>
                        </button>
                        {openFilterCol === col.key && (
                          <div className="filter-dropdown" ref={filterRef}>
                            <div className="filter-dropdown-header">
                              Filter {col.label}
                              <button
                                className="filter-close"
                                onClick={() => setOpenFilterCol(null)}
                              >
                                ×
                              </button>
                            </div>
                            {col.filterType === "date" ? (
                              <input
                                type="date"
                                value={filters[col.filterKey] || ""}
                                onChange={(e) =>
                                  onFilterChange(col.filterKey, e.target.value)
                                }
                                className="filter-dropdown-input"
                                autoFocus
                              />
                            ) : (
                              <input
                                type="text"
                                placeholder={`Filter ${col.label}`}
                                value={filters[col.filterKey] || ""}
                                onChange={(e) =>
                                  onFilterChange(col.filterKey, e.target.value)
                                }
                                className="filter-dropdown-input"
                                autoFocus
                              />
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </th>
            ))}

            <th className="action-col">Actions</th>
          </tr>
        </thead>

        <tbody>
          {loading && (
            <tr>
              <td colSpan={columns.length + 2} className="loading-cell">
                <div className="loading-spinner"></div>
                <p>Loading meetings...</p>
              </td>
            </tr>
          )}

          {!loading && data.length === 0 && (
            <tr>
              <td colSpan={columns.length + 2} className="empty-cell">
                <div className="empty-state">
                  <i className="fas fa-inbox"></i>
                  <p>No meetings found</p>
                  <small>Try adjusting your filters</small>
                </div>
              </td>
            </tr>
          )}

          {!loading &&
            data.map((row) => (
              <tr key={row.Id}>
                <td className="checkbox-col">
                  <input
                    type="checkbox"
                    checked={selected.has(row.Id)}
                    onChange={() => onSelectRow(row.Id)}
                    className="table-checkbox"
                  />
                </td>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    style={{ textAlign: col.align || "center" }}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
                <td className="action-col">
                  <div className="action-dropdown">
                    <button
                      className="action-btn"
                      onClick={() =>
                        setOpenMenuId(openMenuId === row.Id ? null : row.Id)
                      }
                    >
                      <i className="fas fa-ellipsis-v"></i>
                    </button>
                    {openMenuId === row.Id && (
                      <div
                        className="action-menu action-menu-open"
                        ref={menuRef}
                      >
                        <button
                          className="menu-item"
                          onClick={() => onArchive(row.Id)}
                        >
                          <i className="fas fa-archive"></i> Archive
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
