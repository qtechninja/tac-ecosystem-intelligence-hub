const express = require('express');
const router = express.Router();
const insight = require('../models/insight');
const portfolio = require('../models/portfolio');
const founderReflection = require('../models/founderReflection');

const ANALYSIS_TEMPLATES = [
  {
    category: 'blind-spot',
    title: 'Cross-Sector Integration Gap',
    body: (sector) => `The portfolio has significant ${sector} exposure but lacks bridge companies connecting this sector to adjacent markets. Portfolio-level integration could unlock $2-5M in synergy value through shared infrastructure and customer introductions.`,
  },
  {
    category: 'redundancy',
    title: 'Duplicated Technical Infrastructure',
    body: () => 'Multiple portfolio companies are independently building similar data pipelines and analytics infrastructure. A shared data platform could reduce combined burn by 15-20% while accelerating product roadmaps.',
  },
  {
    category: 'opportunity',
    title: 'Talent Network Leverage',
    body: () => 'The ecosystem has a deep bench of specialized talent across companies at various growth stages. A structured alumni and secondment program could reduce hiring costs by 30% and accelerate early-stage company growth.',
  },
  {
    category: 'underserved',
    title: 'Regulatory Navigation Support Gap',
    body: (sector) => `${sector} companies in the portfolio face common regulatory hurdles but navigate them independently. A shared regulatory intelligence function would reduce compliance overhead and improve policy influence.`,
  },
  {
    category: 'concentration',
    title: 'Geographic Market Concentration',
    body: () => 'Portfolio growth is concentrated in 2-3 markets. Emerging market diversification, particularly in Southeast Asia and Sub-Saharan Africa, could reduce systemic risk and open high-growth opportunities.',
  },
];

router.post('/analyze', (req, res) => {
  try {
    const { companyIds, reflectionText, analysisType } = req.body;
    if (!companyIds || !Array.isArray(companyIds) || companyIds.length === 0) {
      return res.status(400).json({ error: 'companyIds array is required' });
    }

    const db = req.app.locals.db;
    const companies = companyIds.map(id => portfolio.getById(db, id)).filter(Boolean);
    if (companies.length === 0) {
      return res.status(400).json({ error: 'No valid companies found' });
    }

    const sectors = [...new Set(companies.map(c => c.sector))];
    const primarySector = sectors[0];

    const newInsights = [];
    const numInsights = Math.min(3 + Math.floor(companies.length / 2), 5);
    const shuffled = [...ANALYSIS_TEMPLATES].sort(() => 0.5 - Math.random()).slice(0, numInsights);

    for (const template of shuffled) {
      const relatedIds = companies.slice(0, 3).map(c => c.id);
      const created = insight.create(db, {
        agentType: 'activation',
        category: template.category,
        title: template.title,
        body: typeof template.body === 'function' ? template.body(primarySector) : template.body,
        relatedEntityIds: relatedIds,
        status: 'new',
      });
      newInsights.push(created);
    }

    const summary = {
      companiesAnalyzed: companies.length,
      sectorsRepresented: sectors,
      totalCapital: companies.reduce((sum, c) => sum + c.capitalDeployed, 0),
      avgHealthScore: Math.round(companies.reduce((sum, c) => sum + c.healthScore, 0) / companies.length),
      reflectionProvided: !!reflectionText,
    };

    res.json({ data: { insights: newInsights, summary } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

module.exports = router;
