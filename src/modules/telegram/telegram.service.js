const linkService = require('../links/link.service');
const analyticsService = require('../analytics/analytics.service');
const config = require('../../config');
const logger = require('../../shared/utils/logger');

class TelegramService {
  async shortenUrl(url, userId = null, customSlug = null) {
    const link = await linkService.createLink(url, { userId, customSlug });
    return link.toResponse(config.baseUrl);
  }

  async getLinks(page = 0, limit = 5) {
    return linkService.getAllLinks({ offset: page * limit, limit });
  }

  async getLinkById(id) {
    return linkService.getLinkById(id);
  }

  async getLinkStats(id) {
    return analyticsService.getLinkStats(id);
  }

  async toggleLinkStatus(id) {
    const link = await linkService.getLinkById(id);
    if (link.status === 'active') {
      return linkService.deactivateLink(id);
    }
    return linkService.activateLink(id);
  }

  async deleteLink(id) {
    return linkService.deleteLink(id);
  }

  async getOverview() {
    const { links, total } = await linkService.getAllLinks({ limit: 1000 });
    const active = links.filter((l) => l.status === 'active').length;
    const totalClicks = links.reduce((s, l) => s + l.clickCount, 0);

    return { total, active, totalClicks, inactive: total - active };
  }
}

module.exports = new TelegramService();
