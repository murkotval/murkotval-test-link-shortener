const { getDatabase } = require('../../config/database');
const Link = require('./link.entity');

const TABLE = 'links';

function rowToLink(row) {
  return row ? new Link(row) : null;
}

async function create(data) {
  const db = getDatabase();
  const [row] = await db(TABLE)
    .insert({
      user_id: data.userId,
      original_url: data.originalUrl,
      short_code: data.shortCode,
      custom_slug: data.customSlug || null,
      title: data.title || null,
      status: 'active',
      is_custom_slug: !!data.customSlug,
    })
    .returning('*');
  return rowToLink(row);
}

async function findByShortCode(shortCode) {
  const db = getDatabase();
  const row = await db(TABLE).where({ short_code: shortCode }).first();
  return rowToLink(row);
}

async function findById(id) {
  const db = getDatabase();
  const row = await db(TABLE).where({ id }).first();
  return rowToLink(row);
}

async function findByUserId(userId, options = {}) {
  const db = getDatabase();
  const { offset = 0, limit = 20, status } = options;

  let query = db(TABLE).where({ user_id: userId });

  if (status) {
    query = query.where({ status });
  }

  const [{ count }] = await query.clone().count('* as count');
  const rows = await query
    .orderBy('created_at', 'desc')
    .offset(offset)
    .limit(limit);

  return {
    links: rows.map(rowToLink),
    total: parseInt(count, 10),
  };
}

async function findAll(options = {}) {
  const db = getDatabase();
  const { offset = 0, limit = 20, status } = options;

  let query = db(TABLE);

  if (status) {
    query = query.where({ status });
  }

  const [{ count }] = await query.clone().count('* as count');
  const rows = await query
    .orderBy('created_at', 'desc')
    .offset(offset)
    .limit(limit);

  return {
    links: rows.map(rowToLink),
    total: parseInt(count, 10),
  };
}

async function isShortCodeUnique(shortCode) {
  const db = getDatabase();
  const row = await db(TABLE).where({ short_code: shortCode }).first('id');
  return !row;
}

async function update(id, data) {
  const db = getDatabase();
  const [row] = await db(TABLE)
    .where({ id })
    .update({
      ...data,
      updated_at: db.fn.now(),
    })
    .returning('*');
  return rowToLink(row);
}

async function incrementClickCount(id) {
  const db = getDatabase();
  await db(TABLE)
    .where({ id })
    .increment('click_count', 1)
    .update({ last_clicked_at: db.fn.now() });
}

async function remove(id) {
  const db = getDatabase();
  return db(TABLE).where({ id }).del();
}

module.exports = {
  create,
  findByShortCode,
  findById,
  findByUserId,
  findAll,
  isShortCodeUnique,
  update,
  incrementClickCount,
  remove,
};
