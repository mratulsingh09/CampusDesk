const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createTicket,
  getTickets,
  getStaff,
  assignTicket,
  updateTicketStatus,
} = require('../controllers/ticketController');

const router = express.Router();

router.post('/tickets', authenticate, authorize('student'), createTicket);
router.get('/tickets', authenticate, getTickets);
router.get('/staff', authenticate, authorize('admin'), getStaff);
router.patch('/tickets/:id/assign', authenticate, authorize('admin'), assignTicket);
router.patch('/tickets/:id/status', authenticate, authorize('staff'), updateTicketStatus);

module.exports = router;
