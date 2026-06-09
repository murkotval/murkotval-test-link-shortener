const { getDatabase } = require('../../config/database');

const TABLE = 'billing_events';

async function createEvent(event) {
  const db = getDatabase();
  const [row] = await db(TABLE)
    .insert({
      user_id: event.userId,
      event_type: event.eventType,
      amount: event.amount || 0,
      currency: event.currency || 'USD',
      status: event.status || 'completed',
      description: event.description || null,
      metadata: event.metadata || {},
    })
    .returning('*');
  return row;
}

async function getEventsByUser(userId, options = {}) {
  const db = getDatabase();
  const { offset = 0, limit = 20 } = options;

  let query = db(TABLE).where({ user_id: userId });

  const [{ count }] = await query.clone().count('* as count');
  const rows = await query
    .orderBy('created_at', 'desc')
    .offset(offset)
    .limit(limit);

  return { events: rows, total: parseInt(count, 10) };
}

async function getSubscription(userId) {
  const db = getDatabase();
  const { getDatabase: getKnex } = require('../../config/database');
  return db('subscriptions')
    .join('plans', 'subscriptions.plan_id', 'plans.id')
    .where({ 'subscriptions.user_id': userId, 'subscriptions.status': 'active' })
    .select('subscriptions.*', 'plans.name as plan_name', 'plans.slug as plan_slug')
    .first();
}

module.exports = { createEvent, getEventsByUser, getSubscription };
