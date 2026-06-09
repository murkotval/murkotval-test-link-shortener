const billingRepository = require('./billing.repository');
const pricingService = require('./pricing.service');
const logger = require('../../shared/utils/logger');

class BillingService {
  async recordEvent(eventData) {
    const event = await billingRepository.createEvent(eventData);
    logger.info('Billing event recorded', {
      eventType: event.event_type,
      userId: event.user_id,
      amount: event.amount,
    });
    return event;
  }

  async getUserBillingHistory(userId, options = {}) {
    return billingRepository.getEventsByUser(userId, options);
  }

  async getUserSubscription(userId) {
    return billingRepository.getSubscription(userId);
  }

  async calculateAdRemovalPrice(link, user = null) {
    return pricingService.calculateAdBypassPrice(link, user);
  }

  async calculateCustomSlugPrice(user = null) {
    return pricingService.calculateCustomSlugPrice(user);
  }
}

module.exports = new BillingService();
