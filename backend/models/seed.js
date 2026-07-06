function seedDatabase(db) {
  const count = db.prepare('SELECT COUNT(*) as c FROM portfolio_companies').get();
  if (count.c > 0) return;

  const companies = [
    {
      name: 'GreenWave Capital Fund',
      sector: 'ClimateTech',
      stage: 'Fund',
      mission_tags: JSON.stringify(['sustainability', 'carbon-neutral', 'clean-energy']),
      capital_deployed: 42000000,
      kpis_json: JSON.stringify({ aum: 120000000, irr: 18.2, portfolio_companies: 14, co2_avoided_tons: 45000 }),
      health_score: 88,
      status: 'active',
    },
    {
      name: 'FutureEd Ventures',
      sector: 'EdTech',
      stage: 'Fund',
      mission_tags: JSON.stringify(['education-access', 'skill-development', 'lifelong-learning']),
      capital_deployed: 28000000,
      kpis_json: JSON.stringify({ aum: 75000000, irr: 14.1, portfolio_companies: 9, learners_impacted: 320000 }),
      health_score: 72,
      status: 'active',
    },
    {
      name: 'Solaris Energy',
      sector: 'ClimateTech',
      stage: 'Series B',
      mission_tags: JSON.stringify(['solar', 'distributed-energy', 'grid-resilience']),
      capital_deployed: 15000000,
      kpis_json: JSON.stringify({ revenue: 8200000, yoy_growth: 62, customers: 1840, mw_installed: 34 }),
      health_score: 91,
      status: 'active',
    },
    {
      name: 'HealthBridge AI',
      sector: 'HealthTech',
      stage: 'Series A',
      mission_tags: JSON.stringify(['healthcare-access', 'ai-diagnostics', 'rural-health']),
      capital_deployed: 7500000,
      kpis_json: JSON.stringify({ revenue: 2100000, yoy_growth: 145, patients_served: 89000, diagnostic_accuracy: 94.2 }),
      health_score: 84,
      status: 'active',
    },
    {
      name: 'CarbonLedger',
      sector: 'ClimateTech',
      stage: 'Seed',
      mission_tags: JSON.stringify(['carbon-credits', 'blockchain', 'transparency']),
      capital_deployed: 2500000,
      kpis_json: JSON.stringify({ revenue: 380000, yoy_growth: 210, credits_verified: 12000, enterprise_clients: 8 }),
      health_score: 67,
      status: 'active',
    },
    {
      name: 'SkillForge Platform',
      sector: 'EdTech',
      stage: 'Series A',
      mission_tags: JSON.stringify(['vocational-training', 'job-placement', 'upskilling']),
      capital_deployed: 9000000,
      kpis_json: JSON.stringify({ revenue: 3400000, yoy_growth: 78, learners: 45000, job_placement_rate: 72 }),
      health_score: 79,
      status: 'active',
    },
    {
      name: 'AgriSense Networks',
      sector: 'AgriTech',
      stage: 'Series A',
      mission_tags: JSON.stringify(['precision-agriculture', 'food-security', 'iot']),
      capital_deployed: 6200000,
      kpis_json: JSON.stringify({ revenue: 1800000, yoy_growth: 34, farms_monitored: 2300, yield_improvement: 28 }),
      health_score: 55,
      status: 'watch',
    },
    {
      name: 'Meridian Impact Fund',
      sector: 'Impact Investing',
      stage: 'Fund',
      mission_tags: JSON.stringify(['social-impact', 'sdg-aligned', 'blended-finance']),
      capital_deployed: 35000000,
      kpis_json: JSON.stringify({ aum: 90000000, irr: 11.4, portfolio_companies: 11, lives_impacted: 1200000 }),
      health_score: 76,
      status: 'active',
    },
    {
      name: 'NovaMed Diagnostics',
      sector: 'HealthTech',
      stage: 'Series B',
      mission_tags: JSON.stringify(['point-of-care', 'diagnostics', 'emerging-markets']),
      capital_deployed: 18000000,
      kpis_json: JSON.stringify({ revenue: 12000000, yoy_growth: 41, tests_conducted: 4200000, countries: 7 }),
      health_score: 82,
      status: 'active',
    },
    {
      name: 'WaterWise Technologies',
      sector: 'ClimateTech',
      stage: 'Seed',
      mission_tags: JSON.stringify(['water-conservation', 'smart-infrastructure', 'scarcity']),
      capital_deployed: 1800000,
      kpis_json: JSON.stringify({ revenue: 220000, yoy_growth: 89, cities_piloting: 3, water_saved_liters: 8500000 }),
      health_score: 48,
      status: 'watch',
    },
    {
      name: 'Quantum Talent Academy',
      sector: 'EdTech',
      stage: 'Pre-Seed',
      mission_tags: JSON.stringify(['deep-tech', 'talent-pipeline', 'quantum-computing']),
      capital_deployed: 800000,
      kpis_json: JSON.stringify({ revenue: 95000, yoy_growth: 320, students: 1200, industry_partners: 6 }),
      health_score: 61,
      status: 'active',
    },
    {
      name: 'Circular Supply Co',
      sector: 'ClimateTech',
      stage: 'Series A',
      mission_tags: JSON.stringify(['circular-economy', 'waste-reduction', 'b2b']),
      capital_deployed: 11000000,
      kpis_json: JSON.stringify({ revenue: 6700000, yoy_growth: 55, enterprise_clients: 24, waste_diverted_tons: 18000 }),
      health_score: 85,
      status: 'active',
    },
  ];

  const insertCompany = db.prepare(`
    INSERT INTO portfolio_companies (name, sector, stage, mission_tags, capital_deployed, kpis_json, health_score, status)
    VALUES (@name, @sector, @stage, @mission_tags, @capital_deployed, @kpis_json, @health_score, @status)
  `);

  const insertMany = db.transaction((items) => {
    for (const item of items) insertCompany.run(item);
  });
  insertMany(companies);

  const flows = [
    { from_entity_id: 1, to_entity_id: 3, resource_type: 'capital', amount: 8000000, note: 'Series B lead participation' },
    { from_entity_id: 1, to_entity_id: 5, resource_type: 'capital', amount: 2500000, note: 'Seed round co-investment' },
    { from_entity_id: 1, to_entity_id: 10, resource_type: 'capital', amount: 1800000, note: 'Seed stage entry' },
    { from_entity_id: 1, to_entity_id: 12, resource_type: 'capital', amount: 5000000, note: 'Series A participation' },
    { from_entity_id: 2, to_entity_id: 6, resource_type: 'capital', amount: 4500000, note: 'Series A lead' },
    { from_entity_id: 2, to_entity_id: 11, resource_type: 'capital', amount: 800000, note: 'Pre-Seed grant' },
    { from_entity_id: 8, to_entity_id: 4, resource_type: 'capital', amount: 3000000, note: 'Impact-aligned co-investment' },
    { from_entity_id: 8, to_entity_id: 7, resource_type: 'capital', amount: 2200000, note: 'Series A participation' },
    { from_entity_id: 3, to_entity_id: 5, resource_type: 'knowledge', amount: 0, note: 'Carbon MRV methodology sharing' },
    { from_entity_id: 9, to_entity_id: 4, resource_type: 'knowledge', amount: 0, note: 'Diagnostic protocol co-development' },
    { from_entity_id: 6, to_entity_id: 11, resource_type: 'talent', amount: 0, note: 'Curriculum design advisory' },
    { from_entity_id: 12, to_entity_id: 7, resource_type: 'knowledge', amount: 0, note: 'Supply chain analytics integration' },
    { from_entity_id: 3, to_entity_id: 12, resource_type: 'knowledge', amount: 0, note: 'Energy consumption data for circularity metrics' },
    { from_entity_id: 4, to_entity_id: 9, resource_type: 'talent', amount: 0, note: 'Clinical AI team secondment' },
    { from_entity_id: 1, to_entity_id: 7, resource_type: 'capital', amount: 2800000, note: 'Series A bridge' },
  ];

  const insertFlow = db.prepare(`
    INSERT INTO resource_flows (from_entity_id, to_entity_id, resource_type, amount, note)
    VALUES (@from_entity_id, @to_entity_id, @resource_type, @amount, @note)
  `);
  const insertFlows = db.transaction((items) => {
    for (const item of items) insertFlow.run(item);
  });
  insertFlows(flows);

  const insights = [
    {
      agent_type: 'activation',
      category: 'blind-spot',
      title: 'FinTech Gap in Portfolio',
      body: 'The ecosystem has zero exposure to financial inclusion or FinTech plays despite portfolio companies like HealthBridge AI and SkillForge having clear payment infrastructure needs. An embedded finance company could unlock cross-portfolio network effects.',
      related_entity_ids: JSON.stringify([4, 6]),
      status: 'new',
    },
    {
      agent_type: 'activation',
      category: 'redundancy',
      title: 'Dual ClimateTech Verification Plays',
      body: 'Both CarbonLedger and Solaris Energy are building independent MRV (Measurement, Reporting, Verification) capabilities. Merging or sharing this infrastructure could save ~$1.2M annually and create a more defensible joint standard.',
      related_entity_ids: JSON.stringify([3, 5]),
      status: 'new',
    },
    {
      agent_type: 'seeding',
      category: 'redirect',
      title: 'WaterWise Talent → AgriSense',
      body: 'WaterWise Technologies (health score 48, watch status) has a strong IoT sensor team that would be highly complementary to AgriSense Networks\' precision agriculture roadmap. Consider a structured talent bridge before WaterWise reaches a wind-down decision.',
      related_entity_ids: JSON.stringify([7, 10]),
      status: 'new',
    },
    {
      agent_type: 'activation',
      category: 'underserved',
      title: 'Mental Health Missing from HealthTech Thesis',
      body: 'NovaMed and HealthBridge focus on physical diagnostics. The portfolio has no exposure to mental health, despite WHO projecting a $6T annual burden by 2030. Founder reflections across both companies mention employee burnout as a recurring theme.',
      related_entity_ids: JSON.stringify([4, 9]),
      status: 'actioned',
    },
    {
      agent_type: 'seeding',
      category: 'concentration',
      title: 'ClimateTech Over-Concentration Risk',
      body: '4 of 12 portfolio entities are ClimateTech, representing 47% of deployed capital. While sector fundamentals are strong, regulatory risk concentration (e.g., carbon credit policy changes) could impact multiple holdings simultaneously.',
      related_entity_ids: JSON.stringify([1, 3, 5, 10, 12]),
      status: 'new',
    },
    {
      agent_type: 'activation',
      category: 'opportunity',
      title: 'Quantum Talent × SkillForge Curriculum Partnership',
      body: 'Quantum Talent Academy\'s deep-tech curriculum could be white-labeled into SkillForge Platform\'s enterprise offering, creating a new revenue stream for QTA and expanding SkillForge\'s premium tier without additional R&D cost.',
      related_entity_ids: JSON.stringify([6, 11]),
      status: 'new',
    },
    {
      agent_type: 'seeding',
      category: 'redirect',
      title: 'AgriSense Stagnation — Pivot or Consolidate',
      body: 'AgriSense shows only 34% YoY growth versus a 60%+ cohort median. Founder reflections cite go-to-market friction in smallholder segments. Recommend either pivoting to enterprise agri-corporates or exploring merger with Circular Supply Co\'s logistics infrastructure.',
      related_entity_ids: JSON.stringify([7, 12]),
      status: 'new',
    },
    {
      agent_type: 'activation',
      category: 'blind-spot',
      title: 'No Government / Policy Tech Exposure',
      body: 'Multiple portfolio companies (CarbonLedger, WaterWise, NovaMed) operate in heavily regulated spaces but none has a regulatory intelligence or GovTech product. A policy automation company could create systemic value across 6+ portfolio holdings.',
      related_entity_ids: JSON.stringify([5, 9, 10]),
      status: 'dismissed',
    },
    {
      agent_type: 'activation',
      category: 'opportunity',
      title: 'Cross-Fund Data Sharing Protocol',
      body: 'GreenWave, FutureEd, and Meridian collectively hold KPI data on 34 companies but share no data infrastructure. A unified portfolio intelligence layer would unlock cross-fund pattern detection and improve exit timing accuracy.',
      related_entity_ids: JSON.stringify([1, 2, 8]),
      status: 'new',
    },
    {
      agent_type: 'seeding',
      category: 'concentration',
      title: 'EdTech Fund Geographic Concentration',
      body: 'FutureEd Ventures has 7 of 9 portfolio companies concentrated in South Asia, creating FX risk and market saturation risk as EdTech adoption plateaus post-pandemic. Latin America and Sub-Saharan Africa remain high-growth white spaces.',
      related_entity_ids: JSON.stringify([2, 6, 11]),
      status: 'new',
    },
  ];

  const insertInsight = db.prepare(`
    INSERT INTO insights (agent_type, category, title, body, related_entity_ids, status)
    VALUES (@agent_type, @category, @title, @body, @related_entity_ids, @status)
  `);
  const insertInsights = db.transaction((items) => {
    for (const item of items) insertInsight.run(item);
  });
  insertInsights(insights);

  const reflections = [
    { company_id: 7, content: 'Our biggest challenge is go-to-market in smallholder segments — the buying cycle is unpredictable and CAC is too high. We might need to pivot upmarket to agri-corporates.', source: 'quarterly-call' },
    { company_id: 10, content: 'We have the best sensor tech in the market but cities move slowly. We are burning cash on pilots that never convert. The team is excellent but morale is suffering.', source: 'founder-survey' },
    { company_id: 5, content: 'Carbon markets are messier than we anticipated. Corporates want turnkey solutions not just verification. We\'re building in the right direction but need 18 more months of runway.', source: 'board-meeting' },
    { company_id: 4, content: 'The diagnostic accuracy numbers speak for themselves — 94% is above what any incumbent offers. Our constraint is last-mile distribution in rural clinics, not the product.', source: 'quarterly-call' },
    { company_id: 11, content: 'Revenue is growing fast but we are stretched thin. We only have 2 curriculum designers for 6 specializations. A partnership with an established provider could unlock scale.', source: 'founder-survey' },
    { company_id: 3, content: 'Enterprise sales are closing faster than expected. Q3 pipeline has 12 qualified opportunities. We need to hire 3 more account executives or we\'ll miss the window.', source: 'monthly-update' },
    { company_id: 6, content: 'Job placement rates have improved to 72% which is best-in-class for the vocational segment. We\'re seeing strong inbound from enterprise HR teams wanting cohort hiring programs.', source: 'quarterly-call' },
    { company_id: 12, content: 'The circular economy narrative is resonating strongly with procurement teams under ESG mandates. We\'re seeing 60% shorter sales cycles compared to 18 months ago.', source: 'board-meeting' },
  ];

  const insertReflection = db.prepare(`
    INSERT INTO founder_reflections (company_id, content, source)
    VALUES (@company_id, @content, @source)
  `);
  const insertReflections = db.transaction((items) => {
    for (const item of items) insertReflection.run(item);
  });
  insertReflections(reflections);

  console.log('Database seeded successfully');
}

module.exports = { seedDatabase };
