const config = require('../../config');
const pricingService = require('../billing/pricing.service');

class AdDecisionService {
  async evaluate(link, user = null) {
    if (!config.ad.enabled) {
      return { shouldShowAd: false, reason: 'ad_disabled', bypassPrice: 0 };
    }

    if (link.isAdFree) {
      return { shouldShowAd: false, reason: 'ad_free', bypassPrice: 0 };
    }

    if (user && user.plan === 'pro') {
      return { shouldShowAd: false, reason: 'pro_plan', bypassPrice: 0 };
    }

    if (user && user.plan === 'business') {
      return { shouldShowAd: false, reason: 'business_plan', bypassPrice: 0 };
    }

    const bypassPrice = await pricingService.calculateAdBypassPrice(link, user);

    return {
      shouldShowAd: true,
      reason: 'free_tier',
      bypassPrice,
      message: `Remove ads for $${bypassPrice.toFixed(2)}`,
    };
  }
}

module.exports = new AdDecisionService();
