import React from "react";

export const MeetingUserPagination = ({
  currentPage,
  pageSize,
  totalRecords,
  totalPages,
  hasNextPage,
  hasPreviousPage,
  onPageChange,
  onPageSizeChange,
}) => {
  const getPageNumbers = () => {
    const maxNumbers = 6;
    if (totalPages <= maxNumbers) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const half = Math.floor(maxNumbers / 2);
    let from = Math.max(1, currentPage - half);
    let to = from + maxNumbers - 1;
    if (to > totalPages) {
      to = totalPages;
      from = to - maxNumbers + 1;
    }
    return Array.from({ length: maxNumbers }, (_, i) => from + i);
  };

  const pageNums = getPageNumbers();

  return (
    <div className="pagination-container">
      <div className="pagination-info">
        <span>Show</span>
        <select
          className="page-size-select"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <span>Entries | Total: {totalRecords}</span>
      </div>

      <div className="pagination-controls">
        <button
          className="page-btn"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </button>

        {pageNums[0] > 1 && (
          <button className="page-btn" onClick={() => onPageChange(1)}>
            1
          </button>
        )}
        {pageNums[0] > 2 && <span className="page-dots">...</span>}

        {pageNums.map((n) => (
          <button
            key={n}
            className={`page-btn ${n === currentPage ? "active" : ""}`}
            onClick={() => onPageChange(n)}
          >
            {n}
          </button>
        ))}

        {pageNums[pageNums.length - 1] < totalPages - 1 && (
          <span className="page-dots">...</span>
        )}
        {pageNums[pageNums.length - 1] < totalPages && (
          <button className="page-btn" onClick={() => onPageChange(totalPages)}>
            {totalPages}
          </button>
        )}

        <button
          className="page-btn"
          disabled={!hasNextPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};
