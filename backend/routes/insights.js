const express = require('express');
const router = express.Router();
const insight = require('../models/insight');

router.get('/', (req, res) => {
  try {
    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.agentType) filters.agentType = req.query.agentType;
    const data = insight.getAll(req.app.locals.db, filters);
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const item = insight.getById(req.app.locals.db, req.params.id);
    if (!item) return res.status(404).json({ error: 'Insight not found' });
    res.json({ data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch insight' });
  }
});

router.patch('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const existing = insight.getById(db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Insight not found' });
    const { status } = req.body;
    if (status && !['new', 'actioned', 'dismissed'].includes(status)) {
      return res.status(400).json({ error: 'status must be new, actioned, or dismissed' });
    }
    const updated = insight.update(db, req.params.id, req.body);
    res.json({ data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update insight' });
  }
});

module.exports = router;
