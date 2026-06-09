const linkRepository = require('./link.repository');
const slugGenerator = require('../slug/slug.generator');
const slugValidator = require('../slug/slug.validator');
const AppError = require('../../shared/errors/AppError');
const logger = require('../../shared/utils/logger');

class LinkService {
  async createLink(originalUrl, options = {}) {
    const { title, customSlug, userId } = options;

    let shortCode;

    if (customSlug) {
      const validation = slugValidator.validate(customSlug);
      if (!validation.valid) {
        throw AppError.badRequest(validation.error);
      }

      const isUnique = await linkRepository.isShortCodeUnique(validation.slug);
      if (!isUnique) {
        throw AppError.conflict('This custom slug is already taken');
      }
      shortCode = validation.slug;
    } else {
      shortCode = await slugGenerator.generateUnique(
        (code) => linkRepository.isShortCodeUnique(code)
      );
    }

    const link = await linkRepository.create({
      originalUrl,
      shortCode,
      customSlug,
      title: title || null,
      userId: userId || null,
    });

    logger.info('Link created', {
      linkId: link.id,
      shortCode: link.shortCode,
      isCustom: !!customSlug,
    });

    return link;
  }

  async getLinkById(id) {
    const link = await linkRepository.findById(id);
    if (!link) {
      throw AppError.notFound('Link not found');
    }
    return link;
  }

  async getLinkByShortCode(shortCode) {
    const link = await linkRepository.findByShortCode(shortCode);
    if (!link) {
      throw AppError.notFound('Link not found');
    }
    return link;
  }

  async getUserLinks(userId, options = {}) {
    return linkRepository.findByUserId(userId, options);
  }

  async getAllLinks(options = {}) {
    return linkRepository.findAll(options);
  }

  async updateLink(id, data) {
    const link = await this.getLinkById(id);
    const updated = await linkRepository.update(id, data);

    logger.info('Link updated', { linkId: id, changes: data });
    return updated;
  }

  async deactivateLink(id) {
    return this.updateLink(id, { status: 'inactive' });
  }

  async activateLink(id) {
    return this.updateLink(id, { status: 'active' });
  }

  async deleteLink(id) {
    const link = await this.getLinkById(id);
    await linkRepository.remove(id);

    logger.info('Link deleted', { linkId: id });
    return link;
  }
}

module.exports = new LinkService();
