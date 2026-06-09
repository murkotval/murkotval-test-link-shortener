const { getDatabase } = require('../../config/database');

const TABLE = 'ad_policies';

class AdPolicyService {
  async getDefaultPolicy() {
    const db = getDatabase();
    const policy = await db(TABLE).where({ is_default: true }).first();

    if (!policy) {
      return {
        ad_enabled: true,
        min_clicks_for_pricing: 1000,
        price_per_thousand_clicks: 0.50,
      };
    }

    return policy;
  }

  async getPolicyById(id) {
    const db = getDatabase();
    return db(TABLE).where({ id }).first();
  }

  async getAllPolicies() {
    const db = getDatabase();
    return db(TABLE).orderBy('created_at', 'desc');
  }
}

module.exports = new AdPolicyService();
