class PricingRule {
  async evaluate(link, user, currentPrice, context) {
    throw new Error('Rule must implement evaluate()');
  }
}

class BaseAdRemovalRule extends PricingRule {
  constructor(basePrice = 5.00) {
    super();
    this.basePrice = basePrice;
  }

  async evaluate(link, user, currentPrice, context) {
    if (!link.isAdFree) {
      return currentPrice + this.basePrice;
    }
    return currentPrice;
  }
}

class TrafficBasedPricingRule extends PricingRule {
  constructor(ratePerThousand = 0.50, minClicks = 1000) {
    super();
    this.ratePerThousand = ratePerThousand;
    this.minClicks = minClicks;
  }

  async evaluate(link, user, currentPrice, context) {
    const monthlyClicks = context?.monthlyClicks || link.clickCount;

    if (monthlyClicks >= this.minClicks) {
      const multiplier = Math.ceil(monthlyClicks / 1000);
      return currentPrice + (multiplier * this.ratePerThousand);
    }

    return currentPrice;
  }
}

class PlanDiscountRule extends PricingRule {
  constructor() {
    super();
    this.discounts = {
      pro: 0.2,
      business: 0.5,
    };
  }

  async evaluate(link, user, currentPrice, context) {
    if (user && this.discounts[user.plan]) {
      return currentPrice * (1 - this.discounts[user.plan]);
    }
    return currentPrice;
  }
}

class NoAdLinkRule extends PricingRule {
  async evaluate(link, user, currentPrice, context) {
    if (link.isAdFree) {
      return 0;
    }
    return currentPrice;
  }
}

module.exports = {
  PricingRule,
  BaseAdRemovalRule,
  TrafficBasedPricingRule,
  PlanDiscountRule,
  NoAdLinkRule,
};
