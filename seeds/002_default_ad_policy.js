exports.seed = async function (knex) {
  await knex('ad_policies').del();

  await knex('ad_policies').insert({
    name: 'Default Free Policy',
    description: 'Standard ad policy for free tier links',
    is_default: true,
    ad_enabled: true,
    interstitial_html: null,
    ad_network_code: null,
    min_clicks_for_pricing: 1000,
    price_per_thousand_clicks: 0.50,
  });
};
