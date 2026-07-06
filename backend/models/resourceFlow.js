function getAll(db) {
  return db.prepare(`
    SELECT rf.*,
      f.name as from_name, f.sector as from_sector,
      t.name as to_name, t.sector as to_sector
    FROM resource_flows rf
    JOIN portfolio_companies f ON rf.from_entity_id = f.id
    JOIN portfolio_companies t ON rf.to_entity_id = t.id
    ORDER BY rf.created_at DESC
  `).all().map(parse);
}

function getById(db, id) {
  const row = db.prepare(`
    SELECT rf.*,
      f.name as from_name, f.sector as from_sector,
      t.name as to_name, t.sector as to_sector
    FROM resource_flows rf
    JOIN portfolio_companies f ON rf.from_entity_id = f.id
    JOIN portfolio_companies t ON rf.to_entity_id = t.id
    WHERE rf.id = ?
  `).get(id);
  return row ? parse(row) : null;
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO resource_flows (from_entity_id, to_entity_id, resource_type, amount, note)
    VALUES (@from_entity_id, @to_entity_id, @resource_type, @amount, @note)
  `);
  const result = stmt.run({
    from_entity_id: data.fromEntityId,
    to_entity_id: data.toEntityId,
    resource_type: data.resourceType,
    amount: data.amount || 0,
    note: data.note || null,
  });
  return getById(db, result.lastInsertRowid);
}

function remove(db, id) {
  db.prepare('DELETE FROM resource_flows WHERE id = ?').run(id);
}

function parse(row) {
  return {
    id: row.id,
    fromEntityId: row.from_entity_id,
    toEntityId: row.to_entity_id,
    fromName: row.from_name,
    fromSector: row.from_sector,
    toName: row.to_name,
    toSector: row.to_sector,
    resourceType: row.resource_type,
    amount: row.amount,
    note: row.note,
    createdAt: row.created_at,
  };
}

module.exports = { getAll, getById, create, remove };
