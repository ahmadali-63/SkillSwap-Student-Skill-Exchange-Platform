const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../utils/db');

/**
 * GET /api/swaps
 * Returns all incoming requests, outgoing proposals, scheduled sessions, and dashboard summary stats.
 */
router.get('/', (req, res) => {
  const db = readDB();

  const pendingIncoming = db.incomingRequests.filter((r) => r.status !== 'Accepted').length;
  const activeSwaps = db.scheduledSessions.length + 1;

  res.json({
    incomingRequests: db.incomingRequests,
    outgoingProposals: db.outgoingProposals,
    scheduledSessions: db.scheduledSessions,
    stats: {
      activeSwaps,
      pendingIncoming,
      hoursExchanged: 34,
      rating: '4.90 / 5.0'
    }
  });
});

/**
 * POST /api/swaps
 * Creates a new outgoing swap proposal and persists it to db.json.
 */
router.post('/', (req, res) => {
  const { targetStudent, myOffer, learningSkill, venue, date, message } = req.body;

  if (!targetStudent || !myOffer || !learningSkill) {
    return res.status(400).json({ error: 'Partner, offered skill, and desired skill are required.' });
  }

  const db = readDB();
  const matchedStudent = db.students.find((s) =>
    s.name.toLowerCase() === targetStudent.trim().toLowerCase()
  );

  const newProposal = {
    id: `out-${Date.now()}`,
    targetStudent: targetStudent.trim(),
    targetAvatar: matchedStudent?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(targetStudent)}&background=2563eb&color=fff`,
    myOffer: myOffer.trim(),
    learningSkill: learningSkill.trim(),
    venue: venue ? venue.trim() : 'Campus Central Library',
    date: date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    message: message ? message.trim() : 'Looking forward to our skill exchange session!',
    status: 'Pending',
    isNew: true
  };

  db.outgoingProposals.unshift(newProposal);
  writeDB(db);

  res.status(201).json({
    message: `Swap proposal sent to ${newProposal.targetStudent}!`,
    proposal: newProposal
  });
});

/**
 * PATCH /api/swaps/incoming/:id/accept
 * Accepts an incoming swap request and adds it to scheduled sessions.
 */
router.patch('/incoming/:id/accept', (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const request = db.incomingRequests.find((r) => r.id === id);
  if (!request) {
    return res.status(404).json({ error: 'Incoming swap request not found.' });
  }

  request.status = 'Accepted';

  // Add to scheduled sessions if not already added
  const sessionExists = db.scheduledSessions.some((s) => s.sourceRequestId === id);
  let createdSession = null;

  if (!sessionExists) {
    createdSession = {
      id: `ses-${Date.now()}`,
      sourceRequestId: id,
      badgeText: 'Newly Confirmed',
      badgeType: 'primary',
      title: `${request.teachSkill} 🔄 ${request.learnSkill}`,
      partner: request.fromName,
      duration: '1 Hour',
      time: request.timeSlot,
      location: request.venue,
      isOnline: request.venue.toLowerCase().includes('online') || request.venue.toLowerCase().includes('meet')
    };
    db.scheduledSessions.unshift(createdSession);
  }

  writeDB(db);

  res.json({
    message: `Swap with ${request.fromName} accepted!`,
    request,
    createdSession
  });
});

/**
 * DELETE /api/swaps/incoming/:id
 * Declines and removes an incoming swap request.
 */
router.delete('/incoming/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const index = db.incomingRequests.findIndex((r) => r.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Incoming swap request not found.' });
  }

  db.incomingRequests.splice(index, 1);
  writeDB(db);

  res.json({ message: 'Swap request declined.' });
});

/**
 * DELETE /api/swaps/outgoing/:id
 * Withdraws an outgoing proposal.
 */
router.delete('/outgoing/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const index = db.outgoingProposals.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Outgoing proposal not found.' });
  }

  db.outgoingProposals.splice(index, 1);
  writeDB(db);

  res.json({ message: 'Outgoing proposal withdrawn.' });
});

module.exports = router;
