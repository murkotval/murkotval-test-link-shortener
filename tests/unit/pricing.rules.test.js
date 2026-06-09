const {
  BaseAdRemovalRule,
  TrafficBasedPricingRule,
  PlanDiscountRule,
  NoAdLinkRule,
} = require('../../src/modules/billing/pricing.rules');

describe('Pricing Rules', () => {
  describe('NoAdLinkRule', () => {
    it('should return 0 for ad-free links', async () => {
      const rule = new NoAdLinkRule();
      const link = { isAdFree: true };
      const price = await rule.evaluate(link, null, 10, {});
      expect(price).toBe(0);
    });

    it('should return current price for non-ad-free links', async () => {
      const rule = new NoAdLinkRule();
      const link = { isAdFree: false };
      const price = await rule.evaluate(link, null, 5, {});
      expect(price).toBe(5);
    });
  });

  describe('BaseAdRemovalRule', () => {
    it('should add base price for non-ad-free links', async () => {
      const rule = new BaseAdRemovalRule(5.00);
      const link = { isAdFree: false };
      const price = await rule.evaluate(link, null, 0, {});
      expect(price).toBe(5.00);
    });

    it('should not add price for ad-free links', async () => {
      const rule = new BaseAdRemovalRule(5.00);
      const link = { isAdFree: true };
      const price = await rule.evaluate(link, null, 0, {});
      expect(price).toBe(0);
    });
  });

  describe('TrafficBasedPricingRule', () => {
    it('should add price when clicks exceed threshold', async () => {
      const rule = new TrafficBasedPricingRule(0.50, 1000);
      const link = { clickCount: 2500 };
      const price = await rule.evaluate(link, null, 0, {});
      expect(price).toBe(1.50);
    });

    it('should not add price when clicks are below threshold', async () => {
      const rule = new TrafficBasedPricingRule(0.50, 1000);
      const link = { clickCount: 500 };
      const price = await rule.evaluate(link, null, 0, {});
      expect(price).toBe(0);
    });

    it('should use monthlyClicks from context when provided', async () => {
      const rule = new TrafficBasedPricingRule(0.50, 1000);
      const link = { clickCount: 100 };
      const price = await rule.evaluate(link, null, 0, { monthlyClicks: 5000 });
      expect(price).toBe(2.50);
    });
  });

  describe('PlanDiscountRule', () => {
    it('should apply pro discount', async () => {
      const rule = new PlanDiscountRule();
      const user = { plan: 'pro' };
      const price = await rule.evaluate({}, user, 100, {});
      expect(price).toBe(80);
    });

    it('should apply business discount', async () => {
      const rule = new PlanDiscountRule();
      const user = { plan: 'business' };
      const price = await rule.evaluate({}, user, 100, {});
      expect(price).toBe(50);
    });

    it('should not apply discount for free users', async () => {
      const rule = new PlanDiscountRule();
      const user = { plan: 'free' };
      const price = await rule.evaluate({}, user, 100, {});
      expect(price).toBe(100);
    });

    it('should not apply discount when no user', async () => {
      const rule = new PlanDiscountRule();
      const price = await rule.evaluate({}, null, 100, {});
      expect(price).toBe(100);
    });
  });
});
