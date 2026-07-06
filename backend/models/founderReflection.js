function getAll(db, companyId) {
  if (companyId) {
    return db.prepare('SELECT * FROM founder_reflections WHERE company_id = ? ORDER BY created_at DESC').all(companyId).map(parse);
  }
  return db.prepare('SELECT * FROM founder_reflections ORDER BY created_at DESC').all().map(parse);
}

function getById(db, id) {
  const row = db.prepare('SELECT * FROM founder_reflections WHERE id = ?').get(id);
  return row ? parse(row) : null;
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO founder_reflections (company_id, content, source)
    VALUES (@company_id, @content, @source)
  `);
  const result = stmt.run({
    company_id: data.companyId,
    content: data.content,
    source: data.source || 'manual',
  });
  return getById(db, result.lastInsertRowid);
}

function parse(row) {
  return {
    id: row.id,
    companyId: row.company_id,
    content: row.content,
    source: row.source,
    createdAt: row.created_at,
  };
}

module.exports = { getAll, getById, create };
