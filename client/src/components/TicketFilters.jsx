function TicketFilters({ filters, onChange }) {
  return (
    <div className="filters">
      <select
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
      >
        <option value="">All Statuses</option>
        <option value="open">Open</option>
        <option value="assigned">Assigned</option>
        <option value="in_progress">In Progress</option>
        <option value="resolved">Resolved</option>
      </select>

      <select
        value={filters.category}
        onChange={(e) => onChange({ ...filters, category: e.target.value })}
      >
        <option value="">All Categories</option>
        <option value="wifi">WiFi</option>
        <option value="projector">Projector</option>
        <option value="water">Water</option>
        <option value="hostel">Hostel</option>
        <option value="other">Other</option>
      </select>

      <input
        type="text"
        placeholder="Filter by block (e.g. A, Hostel-1)"
        value={filters.block}
        onChange={(e) => onChange({ ...filters, block: e.target.value })}
      />

      {(filters.status || filters.category || filters.block) && (
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onChange({ status: '', category: '', block: '' })}
        >
          Clear
        </button>
      )}
    </div>
  );
}

export default TicketFilters;
