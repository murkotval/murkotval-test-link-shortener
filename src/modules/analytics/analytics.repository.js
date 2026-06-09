const { getDatabase } = require('../../config/database');

const TABLE = 'click_events';

async function create(event) {
  const db = getDatabase();
  const [row] = await db(TABLE)
    .insert({
      link_id: event.linkId,
      clicked_at: new Date(),
      ip_address: event.ip,
      user_agent: event.userAgent,
      referer: event.referer,
      country: event.country || null,
      device_type: event.deviceType || null,
      browser: event.browser || null,
      os: event.os || null,
      is_unique: event.isUnique || false,
      metadata: event.metadata || {},
    })
    .returning('*');
  return row;
}

async function getClickCount(linkId) {
  const db = getDatabase();
  const [{ count }] = await db(TABLE)
    .where({ link_id: linkId })
    .count('* as count');
  return parseInt(count, 10);
}

async function getLatestClick(linkId) {
  const db = getDatabase();
  return db(TABLE)
    .where({ link_id: linkId })
    .orderBy('clicked_at', 'desc')
    .first();
}

async function getClicksByLinkId(linkId, options = {}) {
  const db = getDatabase();
  const { offset = 0, limit = 50 } = options;

  let query = db(TABLE).where({ link_id: linkId });

  const [{ count }] = await query.clone().count('* as count');
  const rows = await query
    .orderBy('clicked_at', 'desc')
    .offset(offset)
    .limit(limit);

  return { clicks: rows, total: parseInt(count, 10) };
}

async function deleteClicksByLinkId(linkId) {
  const db = getDatabase();
  return db(TABLE).where({ link_id: linkId }).del();
}

module.exports = {
  create,
  getClickCount,
  getLatestClick,
  getClicksByLinkId,
  deleteClicksByLinkId,
};
