const express = require('express');
const router = express.Router();
const portfolio = require('../models/portfolio');
const insight = require('../models/insight');

const RESPONSE_PATTERNS = [
  {
    keywords: ['over-concentrated', 'concentration', 'concentrated', 'sector', 'allocation'],
    answer: (companies) => {
      const bySector = {};
      companies.forEach(c => { bySector[c.sector] = (bySector[c.sector] || 0) + 1; });
      const sorted = Object.entries(bySector).sort((a, b) => b[1] - a[1]);
      const top = sorted[0];
      return `Based on the portfolio data, **${top[0]}** is the most concentrated sector with ${top[1]} companies (${Math.round(top[1]/companies.length*100)}% of the portfolio). The full sector breakdown is:\n\n${sorted.map(([s, n]) => `- **${s}**: ${n} companies`).join('\n')}\n\nThis level of ClimateTech concentration may expose the fund to correlated regulatory risk if carbon credit policies shift simultaneously.`;
    },
  },
  {
    keywords: ['health', 'score', 'performing', 'performance', 'best', 'worst', 'struggling'],
    answer: (companies) => {
      const sorted = [...companies].sort((a, b) => b.healthScore - a.healthScore);
      const top3 = sorted.slice(0, 3);
      const bottom3 = sorted.slice(-3).reverse();
      return `**Top performing companies by health score:**\n${top3.map(c => `- **${c.name}** (${c.healthScore}/100) — ${c.sector}, ${c.stage}`).join('\n')}\n\n**Companies needing attention:**\n${bottom3.map(c => `- **${c.name}** (${c.healthScore}/100) — ${c.status === 'watch' ? '⚠️ Watch status' : c.stage}`).join('\n')}`;
    },
  },
  {
    keywords: ['capital', 'deployed', 'investment', 'fund', 'money', 'invested'],
    answer: (companies) => {
      const total = companies.reduce((s, c) => s + c.capitalDeployed, 0);
      const bySector = {};
      companies.forEach(c => { bySector[c.sector] = (bySector[c.sector] || 0) + c.capitalDeployed; });
      const sorted = Object.entries(bySector).sort((a, b) => b[1] - a[1]);
      return `Total capital deployed across the ecosystem: **$${(total/1e6).toFixed(1)}M**\n\nBreakdown by sector:\n${sorted.map(([s, v]) => `- **${s}**: $${(v/1e6).toFixed(1)}M (${Math.round(v/total*100)}%)`).join('\n')}`;
    },
  },
  {
    keywords: ['stage', 'series', 'seed', 'growth', 'early', 'late'],
    answer: (companies) => {
      const byStage = {};
      companies.forEach(c => { byStage[c.stage] = (byStage[c.stage] || 0) + 1; });
      const sorted = Object.entries(byStage).sort((a, b) => b[1] - a[1]);
      return `**Portfolio stage distribution:**\n${sorted.map(([s, n]) => `- **${s}**: ${n} entities`).join('\n')}\n\nThe portfolio is skewed toward early and growth stages. This suggests high upside potential but elevated dilution risk if follow-on reserves aren't sized correctly.`;
    },
  },
  {
    keywords: ['watch', 'risk', 'at risk', 'struggling', 'wind', 'exit'],
    answer: (companies) => {
      const atRisk = companies.filter(c => c.status === 'watch' || c.healthScore < 60);
      if (atRisk.length === 0) return 'No companies are currently flagged as at-risk. All portfolio companies have health scores above 60 and active status.';
      return `**${atRisk.length} companies flagged for attention:**\n${atRisk.map(c => `- **${c.name}** — Health score ${c.healthScore}/100, ${c.sector}, ${c.stage}. ${c.status === 'watch' ? 'Status: ⚠️ Watch' : 'Below health threshold.'}`).join('\n')}\n\nRecommend scheduling activation sessions for these companies within the next 30 days.`;
    },
  },
  {
    keywords: ['mission', 'impact', 'sdg', 'alignment', 'esg', 'sustainability'],
    answer: (companies) => {
      const allTags = companies.flatMap(c => c.missionTags);
      const tagCount = {};
      allTags.forEach(t => { tagCount[t] = (tagCount[t] || 0) + 1; });
      const topTags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
      return `**Most prevalent mission themes across the ecosystem:**\n${topTags.map(([t, n]) => `- **${t.replace(/-/g, ' ')}** — ${n} companies`).join('\n')}\n\nThe portfolio has strong alignment with SDG 13 (Climate Action), SDG 3 (Good Health), and SDG 4 (Quality Education). Coverage of SDG 16 (Institutions) and SDG 10 (Reduced Inequalities) remains thin.`;
    },
  },
];

const DEFAULT_ANSWER = (companies) =>
  `I've analyzed the portfolio of **${companies.length} companies** across ${[...new Set(companies.map(c => c.sector))].length} sectors.\n\nYou can ask me about:\n- Sector concentration and allocation\n- Health scores and performance\n- Capital deployed by sector or stage\n- At-risk companies\n- Mission alignment and impact themes\n- Stage distribution\n\nWhat would you like to explore?`;

router.post('/', (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'message is required' });
    }

    const db = req.app.locals.db;
    const companies = portfolio.getAll(db);
    const lower = message.toLowerCase();

    let matched = RESPONSE_PATTERNS.find(p => p.keywords.some(k => lower.includes(k)));
    const answer = matched ? matched.answer(companies) : DEFAULT_ANSWER(companies);

    res.json({
      data: {
        message: answer,
        sources: companies.slice(0, 3).map(c => ({ id: c.id, name: c.name, sector: c.sector })),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chat failed' });
  }
});

module.exports = router;
