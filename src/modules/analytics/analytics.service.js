const analyticsRepository = require('./analytics.repository');
const linkRepository = require('../links/link.repository');
const AppError = require('../../shared/errors/AppError');
const logger = require('../../shared/utils/logger');

class AnalyticsService {
  async recordClick(linkId, eventData = {}) {
    const click = await analyticsRepository.create({
      linkId,
      ip: eventData.ip || null,
      userAgent: eventData.userAgent || null,
      referer: eventData.referer || null,
      country: eventData.country || null,
      deviceType: eventData.deviceType || null,
      browser: eventData.browser || null,
      os: eventData.os || null,
      isUnique: eventData.isUnique || false,
      metadata: eventData.metadata || {},
    });

    await linkRepository.incrementClickCount(linkId);

    return click;
  }

  async getLinkStats(linkId) {
    const link = await linkRepository.findById(linkId);
    if (!link) {
      throw AppError.notFound('Link not found');
    }

    const latestClick = await analyticsRepository.getLatestClick(linkId);

    return {
      linkId: link.id,
      clickCount: link.clickCount,
      lastClickedAt: link.lastClickedAt,
      createdAt: link.createdAt,
      status: link.status,
      latestClick: latestClick
        ? {
            ip: latestClick.ip_address,
            country: latestClick.country,
            deviceType: latestClick.device_type,
            clickedAt: latestClick.clicked_at,
          }
        : null,
    };
  }

  async getClickHistory(linkId, options = {}) {
    const link = await linkRepository.findById(linkId);
    if (!link) {
      throw AppError.notFound('Link not found');
    }

    return analyticsRepository.getClicksByLinkId(linkId, options);
  }
}

module.exports = new AnalyticsService();
