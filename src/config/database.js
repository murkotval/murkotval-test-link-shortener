const knex = require('knex');
const config = require('./index');

let db;

function getDatabase() {
  if (!db) {
    db = knex({
      client: 'pg',
      connection: {
        host: config.db.host,
        port: config.db.port,
        database: config.db.database,
        user: config.db.user,
        password: config.db.password,
      },
      pool: {
        min: 2,
        max: config.env === 'production' ? 20 : 10,
      },
    });
  }
  return db;
}

async function testConnection() {
  try {
    await db.raw('SELECT 1');
    return true;
  } catch (err) {
    return false;
  }
}

module.exports = { getDatabase, testConnection };
