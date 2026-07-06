function getAll(db, filters = {}) {
  let query = 'SELECT * FROM insights';
  const conditions = [];
  const params = [];
  if (filters.status) { conditions.push('status = ?'); params.push(filters.status); }
  if (filters.agentType) { conditions.push('agent_type = ?'); params.push(filters.agentType); }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY created_at DESC';
  return db.prepare(query).all(...params).map(parse);
}

function getById(db, id) {
  const row = db.prepare('SELECT * FROM insights WHERE id = ?').get(id);
  return row ? parse(row) : null;
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO insights (agent_type, category, title, body, related_entity_ids, status)
    VALUES (@agent_type, @category, @title, @body, @related_entity_ids, @status)
  `);
  const result = stmt.run({
    agent_type: data.agentType,
    category: data.category,
    title: data.title,
    body: data.body,
    related_entity_ids: JSON.stringify(data.relatedEntityIds || []),
    status: data.status || 'new',
  });
  return getById(db, result.lastInsertRowid);
}

function update(db, id, data) {
  const fields = [];
  const values = {};
  if (data.status !== undefined) { fields.push('status = @status'); values.status = data.status; }
  if (data.title !== undefined) { fields.push('title = @title'); values.title = data.title; }
  if (data.body !== undefined) { fields.push('body = @body'); values.body = data.body; }
  if (!fields.length) return getById(db, id);
  values.id = id;
  db.prepare(`UPDATE insights SET ${fields.join(', ')} WHERE id = @id`).run(values);
  return getById(db, id);
}

function parse(row) {
  return {
    id: row.id,
    agentType: row.agent_type,
    category: row.category,
    title: row.title,
    body: row.body,
    relatedEntityIds: JSON.parse(row.related_entity_ids || '[]'),
    status: row.status,
    createdAt: row.created_at,
  };
}

module.exports = { getAll, getById, create, update };
