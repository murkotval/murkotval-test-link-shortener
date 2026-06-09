const {
  BaseAdRemovalRule,
  TrafficBasedPricingRule,
  PlanDiscountRule,
  NoAdLinkRule,
} = require('./pricing.rules');

class PricingService {
  constructor() {
    this.rules = [
      new NoAdLinkRule(),
      new BaseAdRemovalRule(),
      new TrafficBasedPricingRule(),
      new PlanDiscountRule(),
    ];
  }

  addRule(rule) {
    this.rules.push(rule);
    return this;
  }

  setRules(customRules) {
    this.rules = customRules;
    return this;
  }

  async calculatePrice(link, user = null, context = {}) {
    let price = 0;
    for (const rule of this.rules) {
      price = await rule.evaluate(link, user, price, context);
    }
    return Math.max(0, price);
  }

  async calculateAdBypassPrice(link, user = null, monthlyClicks = null) {
    return this.calculatePrice(link, user, {
      monthlyClicks: monthlyClicks || link.clickCount,
      purpose: 'ad_bypass',
    });
  }

  async calculateCustomSlugPrice(user = null) {
    const basePrice = 2.99;
    if (user && ['pro', 'business'].includes(user.plan)) {
      return 0;
    }
    return basePrice;
  }
}

module.exports = new PricingService();
