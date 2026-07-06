const express = require('express');
const router = express.Router();
const resourceFlow = require('../models/resourceFlow');

router.get('/flows', (req, res) => {
  try {
    const flows = resourceFlow.getAll(req.app.locals.db);
    res.json({ data: flows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch resource flows' });
  }
});

router.post('/flows', (req, res) => {
  try {
    const { fromEntityId, toEntityId, resourceType, amount, note } = req.body;
    if (!fromEntityId || !toEntityId || !resourceType) {
      return res.status(400).json({ error: 'fromEntityId, toEntityId, and resourceType are required' });
    }
    if (!['capital', 'knowledge', 'talent'].includes(resourceType)) {
      return res.status(400).json({ error: 'resourceType must be capital, knowledge, or talent' });
    }
    if (fromEntityId === toEntityId) {
      return res.status(400).json({ error: 'Source and target cannot be the same entity' });
    }
    const flow = resourceFlow.create(req.app.locals.db, { fromEntityId, toEntityId, resourceType, amount, note });
    res.status(201).json({ data: flow });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create resource flow' });
  }
});

router.delete('/flows/:id', (req, res) => {
  try {
    resourceFlow.remove(req.app.locals.db, req.params.id);
    res.json({ data: { success: true } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete flow' });
  }
});

module.exports = router;
