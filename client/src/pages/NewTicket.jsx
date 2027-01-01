import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function NewTicket() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'wifi',
    block: '',
    floor: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/tickets', form);
      navigate('/student');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create ticket.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container narrow">
      <div className="page-header">
        <div>
          <h1>Report a Problem</h1>
          <p className="subtitle">Provide details so maintenance can fix it quickly</p>
        </div>
        <Link to="/student" className="btn btn-outline">Back</Link>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              required
              placeholder="e.g. WiFi not working in Room 204"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={4}
              required
              placeholder="Describe the issue clearly..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="wifi">WiFi</option>
                <option value="projector">Projector</option>
                <option value="water">Water</option>
                <option value="hostel">Hostel</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="block">Block</label>
              <input
                id="block"
                type="text"
                required
                placeholder="e.g. A, B, Hostel-2"
                value={form.block}
                onChange={(e) => setForm({ ...form, block: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="floor">Floor</label>
              <input
                id="floor"
                type="text"
                required
                placeholder="e.g. Ground, 2nd"
                value={form.floor}
                onChange={(e) => setForm({ ...form, floor: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default NewTicket;
