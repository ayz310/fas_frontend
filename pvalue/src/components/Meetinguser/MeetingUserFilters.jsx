export const MeetingUserFilters = ({
  search,
  setSearch,
  onClear,
  onSendAlert,
  selectedCount,
  sending,
  onAdd,
  onColumnToggle,
  searchRef,
}) => {
  return (
    <div className="filters-section">
      <div className="filters-top-row">
        <div className="search-container">
          <i className="fas fa-search search-icon"></i>
          <input
            ref={searchRef}
            type="text"
            className="search-input"
            placeholder="Search Attendees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters-buttons">
          <button className="btn-clear" onClick={onClear}>
            <i className="fas fa-times"></i> Clear
          </button>
          <button
            className="btn-send-alert"
            onClick={onSendAlert}
            disabled={selectedCount === 0 || sending}
          >
            <i className="fas fa-bell"></i>
            Send Alert ({selectedCount})
          </button>
          <button className="btn-add" onClick={onAdd}>
            <i className="fas fa-plus"></i> Add Attendee
          </button>
          <button className="btn-menu" onClick={onColumnToggle}>
            <i className="fas fa-ellipsis-v"></i>
          </button>
        </div>
      </div>
    </div>
  );
};
