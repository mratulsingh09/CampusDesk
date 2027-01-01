const pool = require('../db/pool');

const VALID_CATEGORIES = ['wifi', 'projector', 'water', 'hostel', 'other'];
const VALID_STATUSES = ['open', 'assigned', 'in_progress', 'resolved'];
const STAFF_ALLOWED_STATUSES = ['in_progress', 'resolved'];

async function createTicket(req, res) {
  try {
    const { title, description, category, block, floor } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ error: 'Description is required' });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }
    if (!block || !block.trim()) {
      return res.status(400).json({ error: 'Block is required' });
    }
    if (!floor || !floor.trim()) {
      return res.status(400).json({ error: 'Floor is required' });
    }

    const [result] = await pool.query(
      `INSERT INTO tickets (title, description, category, block, floor, status, created_by)
       VALUES (?, ?, ?, ?, ?, 'open', ?)`,
      [title.trim(), description.trim(), category, block.trim(), floor.trim(), req.user.id]
    );

    const [rows] = await pool.query(
      `SELECT t.*, u.name AS created_by_name, s.name AS assigned_to_name
       FROM tickets t
       JOIN users u ON t.created_by = u.id
       LEFT JOIN users s ON t.assigned_to = s.id
       WHERE t.id = ?`,
      [result.insertId]
    );

    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Create ticket error:', err.message);
    return res.status(500).json({ error: 'Failed to create ticket' });
  }
}

async function getTickets(req, res) {
  try {
    const { status, category, block } = req.query;
    const conditions = [];
    const params = [];

    // Scope results by role
    if (req.user.role === 'student') {
      conditions.push('t.created_by = ?');
      params.push(req.user.id);
    } else if (req.user.role === 'staff') {
      conditions.push('t.assigned_to = ?');
      params.push(req.user.id);
    }

    // Optional filters
    if (status && VALID_STATUSES.includes(status)) {
      conditions.push('t.status = ?');
      params.push(status);
    }
    if (category && VALID_CATEGORIES.includes(category)) {
      conditions.push('t.category = ?');
      params.push(category);
    }
    if (block && block.trim()) {
      conditions.push('t.block = ?');
      params.push(block.trim());
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [tickets] = await pool.query(
      `SELECT t.*, u.name AS created_by_name, s.name AS assigned_to_name
       FROM tickets t
       JOIN users u ON t.created_by = u.id
       LEFT JOIN users s ON t.assigned_to = s.id
       ${whereClause}
       ORDER BY t.created_at DESC`,
      params
    );

    // Count tickets by status (scoped to the user's role, ignoring current filter)
    let countWhere = '';
    const countParams = [];
    if (req.user.role === 'student') {
      countWhere = 'WHERE created_by = ?';
      countParams.push(req.user.id);
    } else if (req.user.role === 'staff') {
      countWhere = 'WHERE assigned_to = ?';
      countParams.push(req.user.id);
    }

    const [countRows] = await pool.query(
      `SELECT status, COUNT(*) AS count FROM tickets ${countWhere} GROUP BY status`,
      countParams
    );

    const counts = { open: 0, assigned: 0, in_progress: 0, resolved: 0 };
    for (const row of countRows) {
      counts[row.status] = Number(row.count);
    }

    return res.json({ tickets, counts });
  } catch (err) {
    console.error('Get tickets error:', err.message);
    return res.status(500).json({ error: 'Failed to load tickets' });
  }
}

async function getStaff(req, res) {
  try {
    const [staff] = await pool.query(
      `SELECT id, name, email FROM users WHERE role = 'staff' ORDER BY name ASC`
    );
    return res.json(staff);
  } catch (err) {
    console.error('Get staff error:', err.message);
    return res.status(500).json({ error: 'Failed to load staff list' });
  }
}

async function assignTicket(req, res) {
  try {
    const ticketId = Number(req.params.id);
    const staffId = Number(req.body.assigned_to);

    if (!ticketId || !staffId) {
      return res.status(400).json({ error: 'Valid ticket ID and staff ID are required' });
    }

    const [staffRows] = await pool.query(
      `SELECT id, name FROM users WHERE id = ? AND role = 'staff'`,
      [staffId]
    );
    if (staffRows.length === 0) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    const [ticketRows] = await pool.query(
      `SELECT id FROM tickets WHERE id = ?`,
      [ticketId]
    );
    if (ticketRows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await pool.query(
      `UPDATE tickets SET assigned_to = ?, status = 'assigned' WHERE id = ?`,
      [staffId, ticketId]
    );

    const [updated] = await pool.query(
      `SELECT t.*, u.name AS created_by_name, s.name AS assigned_to_name
       FROM tickets t
       JOIN users u ON t.created_by = u.id
       LEFT JOIN users s ON t.assigned_to = s.id
       WHERE t.id = ?`,
      [ticketId]
    );

    return res.json(updated[0]);
  } catch (err) {
    console.error('Assign ticket error:', err.message);
    return res.status(500).json({ error: 'Failed to assign ticket' });
  }
}

async function updateTicketStatus(req, res) {
  try {
    const ticketId = Number(req.params.id);
    const { status } = req.body;

    if (!ticketId) {
      return res.status(400).json({ error: 'Invalid ticket ID' });
    }
    if (!STAFF_ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Status must be in_progress or resolved' });
    }

    const [ticketRows] = await pool.query(
      `SELECT id, assigned_to FROM tickets WHERE id = ?`,
      [ticketId]
    );
    if (ticketRows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (ticketRows[0].assigned_to !== req.user.id) {
      return res.status(403).json({ error: 'You can only update tickets assigned to you' });
    }

    if (status === 'resolved') {
      await pool.query(
        `UPDATE tickets SET status = ?, resolved_at = NOW() WHERE id = ?`,
        [status, ticketId]
      );
    } else {
      await pool.query(
        `UPDATE tickets SET status = ?, resolved_at = NULL WHERE id = ?`,
        [status, ticketId]
      );
    }

    const [updated] = await pool.query(
      `SELECT t.*, u.name AS created_by_name, s.name AS assigned_to_name
       FROM tickets t
       JOIN users u ON t.created_by = u.id
       LEFT JOIN users s ON t.assigned_to = s.id
       WHERE t.id = ?`,
      [ticketId]
    );

    return res.json(updated[0]);
  } catch (err) {
    console.error('Update status error:', err.message);
    return res.status(500).json({ error: 'Failed to update ticket status' });
  }
}

module.exports = {
  createTicket,
  getTickets,
  getStaff,
  assignTicket,
  updateTicketStatus,
};
