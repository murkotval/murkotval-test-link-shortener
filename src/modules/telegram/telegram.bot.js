const { Telegraf, session } = require('telegraf');
const config = require('../../config');
const logger = require('../../shared/utils/logger');
const { registerHandlers } = require('./telegram.handlers');

let bot = null;

function createBot() {
  if (!config.bot.enabled) {
    logger.info('Telegram bot disabled — no BOT_TOKEN set');
    return null;
  }

  bot = new Telegraf(config.bot.token);
  bot.use(session());

  registerHandlers(bot);

  bot.catch((err, ctx) => {
    logger.error('Telegram bot error', {
      error: err.message,
      updateType: ctx.updateType,
    });
  });

  return bot;
}

async function startBot() {
  if (!bot) {
    bot = createBot();
  }

  if (!bot) return;

  try {
    await bot.launch();
    const info = await bot.telegram.getMe();
    logger.info(`Telegram bot started: @${info.username}`);
  } catch (err) {
    logger.error('Failed to start Telegram bot', { error: err.message });
  }
}

function stopBot() {
  if (bot) {
    bot.stop();
    logger.info('Telegram bot stopped');
  }
}

module.exports = { createBot, startBot, stopBot };
