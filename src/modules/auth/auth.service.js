const crypto = require('crypto');
const authRepository = require('./auth.repository');
const AppError = require('../../shared/errors/AppError');
const logger = require('../../shared/utils/logger');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const verify = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return hash === verify;
}

class AuthService {
  async register(email, password, name = null) {
    const existing = await authRepository.findByEmail(email);
    if (existing) {
      throw AppError.conflict('Email already registered');
    }

    const passwordHash = hashPassword(password);
    const user = await authRepository.create({
      email,
      passwordHash,
      name,
    });

    logger.info('User registered', { userId: user.id, email: user.email });
    return { id: user.id, email: user.email, name: user.name };
  }

  async login(email, password) {
    const user = await authRepository.findByEmail(email);
    if (!user) {
      throw AppError.unauthorized('Invalid email or password');
    }

    if (!user.password_hash) {
      throw AppError.unauthorized('Invalid email or password');
    }

    if (!verifyPassword(password, user.password_hash)) {
      throw AppError.unauthorized('Invalid email or password');
    }

    if (!user.is_active) {
      throw AppError.forbidden('Account is disabled');
    }

    return { id: user.id, email: user.email, name: user.name };
  }

  async getUserById(id) {
    const user = await authRepository.findById(id);
    if (!user) {
      throw AppError.notFound('User not found');
    }
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}

module.exports = new AuthService();
