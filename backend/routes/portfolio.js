const express = require('express');
const router = express.Router();
const portfolio = require('../models/portfolio');
const founderReflection = require('../models/founderReflection');

router.get('/', (req, res) => {
  try {
    const data = portfolio.getAll(req.app.locals.db);
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch portfolio companies' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const company = portfolio.getById(db, req.params.id);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    const reflections = founderReflection.getAll(db, req.params.id);
    res.json({ data: { ...company, reflections } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, sector, stage, missionTags, capitalDeployed, kpis, healthScore, status } = req.body;
    if (!name || !sector || !stage) {
      return res.status(400).json({ error: 'name, sector, and stage are required' });
    }
    const company = portfolio.create(req.app.locals.db, { name, sector, stage, missionTags, capitalDeployed, kpis, healthScore, status });
    res.status(201).json({ data: company });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create company' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const existing = portfolio.getById(db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Company not found' });
    const company = portfolio.update(db, req.params.id, req.body);
    res.json({ data: company });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update company' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const existing = portfolio.getById(db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Company not found' });
    portfolio.remove(db, req.params.id);
    res.json({ data: { success: true } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

module.exports = router;
