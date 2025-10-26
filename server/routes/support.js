const express = require('express');
const router = express.Router();
const Support = require('../models/Support');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/support/tickets
// @desc    Create support ticket
// @access  Private
router.post('/tickets', protect, async (req, res) => {
  try {
    const { subject, category, priority, message } = req.body;

    const ticket = await Support.create({
      user: req.user._id,
      subject,
      category,
      priority,
      messages: [{
        sender: req.user._id,
        senderRole: req.user.role,
        message
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Support ticket created successfully',
      data: ticket
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/support/tickets
// @desc    Get user's tickets or all tickets (admin)
// @access  Private
router.get('/tickets', protect, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const tickets = await Support.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/support/tickets/:id
// @desc    Get single ticket
// @access  Private
router.get('/tickets/:id', protect, async (req, res) => {
  try {
    const ticket = await Support.findById(req.params.id)
      .populate('user', 'name email')
      .populate('messages.sender', 'name role');

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && ticket.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this ticket'
      });
    }

    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/support/tickets/:id/messages
// @desc    Add message to ticket
// @access  Private
router.post('/tickets/:id/messages', protect, async (req, res) => {
  try {
    const ticket = await Support.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && ticket.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    ticket.messages.push({
      sender: req.user._id,
      senderRole: req.user.role,
      message: req.body.message
    });

    // Update status if admin replies
    if (req.user.role === 'admin' && ticket.status === 'open') {
      ticket.status = 'in-progress';
    }

    await ticket.save();

    const updatedTicket = await Support.findById(req.params.id)
      .populate('user', 'name email')
      .populate('messages.sender', 'name role');

    res.json({
      success: true,
      message: 'Message added successfully',
      data: updatedTicket
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/support/tickets/:id
// @desc    Update ticket status (Admin only)
// @access  Private/Admin
router.put('/tickets/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, assignedTo } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (status === 'resolved' || status === 'closed') {
      updateData.resolvedAt = new Date();
    }

    const ticket = await Support.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('user', 'name email');

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      data: ticket
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
