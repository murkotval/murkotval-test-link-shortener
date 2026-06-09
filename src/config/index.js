require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME || 'link_shortener',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },

  logLevel: process.env.LOG_LEVEL || 'info',

  bot: {
    token: process.env.BOT_TOKEN || '',
    enabled: !!process.env.BOT_TOKEN,
  },

  slug: {
    length: 7,
    alphabet: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
    maxAttempts: 10,
  },

  ad: {
    enabled: false,
  },

  reservedSlugs: [
    'api', 'admin', 'auth', 'login', 'register', 'dashboard',
    'stats', 'analytics', 'billing', 'account', 'settings',
    'help', 'about', 'contact', 'terms', 'privacy', '404', '500',
  ],
};

module.exports = config;
