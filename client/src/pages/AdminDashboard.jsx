import { useEffect, useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import TicketFilters from '../components/TicketFilters';

function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [staff, setStaff] = useState([]);
  const [counts, setCounts] = useState({ open: 0, assigned: 0, in_progress: 0, resolved: 0 });
  const [filters, setFilters] = useState({ status: '', category: '', block: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      if (filters.block.trim()) params.block = filters.block.trim();

      const [ticketsRes, staffRes] = await Promise.all([
        api.get('/tickets', { params }),
        api.get('/staff'),
      ]);
      setTickets(ticketsRes.data.tickets);
      setCounts(ticketsRes.data.counts);
      setStaff(staffRes.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [filters.status, filters.category, filters.block]);

  async function handleAssign(ticketId, staffId) {
    if (!staffId) return;
    setError('');
    try {
      await api.patch(`/tickets/${ticketId}/assign`, { assigned_to: Number(staffId) });
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to assign staff.');
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="subtitle">View all tickets and assign maintenance staff</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card stat-open">
          <span className="stat-label">Open</span>
          <span className="stat-value">{counts.open}</span>
        </div>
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
          <p>No tickets match your filters.</p>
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
                <span>By: {t.created_by_name}</span>
                <select
                  className="assign-select"
                  value={t.assigned_to || ''}
                  onChange={(e) => handleAssign(t.id, e.target.value)}
                >
                  <option value="">Assign staff...</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
