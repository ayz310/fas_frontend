export function MeetingFilters({
  search,
  setSearch,
  onClear,
  onSendAlert,
  selectedCount,
  sending,
  onUpload,
  onBulkEdit,
  searchRef,
}) {
  return (
    <div className="filters-section">
      <div className="filters-top-row">
        {/* Left: Search */}
        <div className="search-container">
          <i className="fas fa-search search-icon"></i>
          <input
            ref={searchRef}
            type="search"
            placeholder="Search meetings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Right: Buttons */}
        <div className="filters-buttons">
          <button className="btn-clear" onClick={onClear}>
            <i className="fas fa-filter-circle-xmark"></i> Clear Filters
          </button>

          <button
            className="btn-send-alert"
            onClick={onSendAlert}
            disabled={selectedCount === 0 || sending}
          >
            <i className="fas fa-paper-plane"></i>
            Send Alert {selectedCount > 0 && `(${selectedCount})`}
          </button>

          <button className="btn-add" onClick={onUpload}>
            <i className="fas fa-upload"></i> Upload
          </button>

          <button className="btn-add" onClick={onBulkEdit}>
            <i className="fas fa-edit"></i> Bulk Edit
          </button>
        </div>
      </div>
    </div>
  );
}
