import { useEffect, useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import TicketFilters from '../components/TicketFilters';

function StaffDashboard() {
  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState({ open: 0, assigned: 0, in_progress: 0, resolved: 0 });
  const [filters, setFilters] = useState({ status: '', category: '', block: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadTickets() {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      if (filters.block.trim()) params.block = filters.block.trim();

      const { data } = await api.get('/tickets', { params });
      setTickets(data.tickets);
      setCounts(data.counts);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load assigned tickets.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, [filters.status, filters.category, filters.block]);

  async function handleStatusChange(ticketId, status) {
    setError('');
    try {
      await api.patch(`/tickets/${ticketId}/status`, { status });
      loadTickets();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update ticket status.');
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Assigned Tickets</h1>
          <p className="subtitle">Update progress and mark resolved tickets</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card stat-assigned">
          <span className="stat-label">Assigned</span>
          <span className="stat-value">{counts.assigned}</span>
        </div>
        <div className="card stat-card stat-in_progress">
          <span className="stat-label">In Progress</span>
          <span className="stat-value">{counts.in_progress}</span>
        </div>
        <div className="card stat-card stat-resolved">
          <span className="stat-label">Resolved</span>
          <span className="stat-value">{counts.resolved}</span>
        </div>
      </div>

      <TicketFilters filters={filters} onChange={setFilters} />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <div className="card empty-state">
          <p>No assigned tickets match your filters.</p>
        </div>
      ) : (
        <div className="ticket-grid">
          {tickets.map((t) => (
            <div key={t.id} className="card ticket-card">
              <div className="ticket-top">
                <h3>{t.title}</h3>
                <StatusBadge status={t.status} />
              </div>
              <p className="ticket-desc">{t.description}</p>
              <div className="ticket-meta">
                <span><strong>Category:</strong> {t.category}</span>
                <span><strong>Block:</strong> {t.block}</span>
                <span><strong>Floor:</strong> {t.floor}</span>
              </div>
              <div className="ticket-footer">
                <span>Reported by: {t.created_by_name}</span>
                <div className="actions">
                  {t.status !== 'in_progress' && t.status !== 'resolved' && (
                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => handleStatusChange(t.id, 'in_progress')}
                    >
                      Mark In Progress
                    </button>
                  )}
                  {t.status !== 'resolved' && (
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleStatusChange(t.id, 'resolved')}
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StaffDashboard;
