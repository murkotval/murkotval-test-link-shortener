const { getDatabase } = require('../../config/database');

const TABLE = 'users';

async function create(userData) {
  const db = getDatabase();
  const [row] = await db(TABLE)
    .insert({
      email: userData.email,
      password_hash: userData.passwordHash,
      name: userData.name || null,
      role: 'user',
    })
    .returning('*');
  return row;
}

async function findByEmail(email) {
  const db = getDatabase();
  return db(TABLE).where({ email }).first();
}

async function findById(id) {
  const db = getDatabase();
  return db(TABLE).where({ id }).first();
}

async function update(id, data) {
  const db = getDatabase();
  const [row] = await db(TABLE)
    .where({ id })
    .update({ ...data, updated_at: db.fn.now() })
    .returning('*');
  return row;
}

module.exports = { create, findByEmail, findById, update };
