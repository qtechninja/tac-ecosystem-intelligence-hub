function getAll(db) {
  return db.prepare('SELECT * FROM portfolio_companies ORDER BY health_score DESC').all().map(parse);
}

function getById(db, id) {
  const row = db.prepare('SELECT * FROM portfolio_companies WHERE id = ?').get(id);
  return row ? parse(row) : null;
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO portfolio_companies (name, sector, stage, mission_tags, capital_deployed, kpis_json, health_score, status)
    VALUES (@name, @sector, @stage, @mission_tags, @capital_deployed, @kpis_json, @health_score, @status)
  `);
  const result = stmt.run({
    name: data.name,
    sector: data.sector,
    stage: data.stage,
    mission_tags: JSON.stringify(data.missionTags || []),
    capital_deployed: data.capitalDeployed || 0,
    kpis_json: JSON.stringify(data.kpis || {}),
    health_score: data.healthScore || 50,
    status: data.status || 'active',
  });
  return getById(db, result.lastInsertRowid);
}

function update(db, id, data) {
  const fields = [];
  const values = {};
  if (data.name !== undefined) { fields.push('name = @name'); values.name = data.name; }
  if (data.sector !== undefined) { fields.push('sector = @sector'); values.sector = data.sector; }
  if (data.stage !== undefined) { fields.push('stage = @stage'); values.stage = data.stage; }
  if (data.missionTags !== undefined) { fields.push('mission_tags = @mission_tags'); values.mission_tags = JSON.stringify(data.missionTags); }
  if (data.capitalDeployed !== undefined) { fields.push('capital_deployed = @capital_deployed'); values.capital_deployed = data.capitalDeployed; }
  if (data.kpis !== undefined) { fields.push('kpis_json = @kpis_json'); values.kpis_json = JSON.stringify(data.kpis); }
  if (data.healthScore !== undefined) { fields.push('health_score = @health_score'); values.health_score = data.healthScore; }
  if (data.status !== undefined) { fields.push('status = @status'); values.status = data.status; }
  if (!fields.length) return getById(db, id);
  values.id = id;
  db.prepare(`UPDATE portfolio_companies SET ${fields.join(', ')} WHERE id = @id`).run(values);
  return getById(db, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM portfolio_companies WHERE id = ?').run(id);
}

function parse(row) {
  return {
    id: row.id,
    name: row.name,
    sector: row.sector,
    stage: row.stage,
    missionTags: JSON.parse(row.mission_tags || '[]'),
    capitalDeployed: row.capital_deployed,
    kpis: JSON.parse(row.kpis_json || '{}'),
    healthScore: row.health_score,
    status: row.status,
    createdAt: row.created_at,
  };
}

module.exports = { getAll, getById, create, update, remove };
