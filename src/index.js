const app = require('./app');
const config = require('./config');
const logger = require('./shared/utils/logger');

async function start() {
  try {
    const { getDatabase } = require('./config/database');
    const db = getDatabase();
    await db.raw('SELECT 1');
    logger.info('Database connection established');
  } catch (err) {
    logger.error('Failed to connect to database', { error: err.message });
    process.exit(1);
  }

  app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} (${config.env})`);
    logger.info(`Base URL: ${config.baseUrl}`);
  });

  if (config.bot.enabled) {
    const { startBot, stopBot } = require('./modules/telegram/telegram.bot');
    await startBot();

    process.on('SIGINT', () => { stopBot(); process.exit(0); });
    process.on('SIGTERM', () => { stopBot(); process.exit(0); });
  }
}

start();
