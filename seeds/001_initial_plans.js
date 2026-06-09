exports.seed = async function (knex) {
  await knex('plans').del();

  await knex('plans').insert([
    {
      name: 'Free',
      slug: 'free',
      description: 'Basic link shortening with standard redirects and ads',
      price_monthly: 0,
      price_yearly: 0,
      max_links: 50,
      custom_slug_allowed: false,
      ad_free_allowed: false,
      api_access: false,
      features: JSON.stringify({
        ad_supported: true,
        analytics: 'basic',
        redirect_type: '302',
      }),
    },
    {
      name: 'Pro',
      slug: 'pro',
      description: 'Custom slugs, no ads, and advanced analytics',
      price_monthly: 9.99,
      price_yearly: 99.99,
      max_links: -1,
      custom_slug_allowed: true,
      ad_free_allowed: true,
      api_access: true,
      features: JSON.stringify({
        ad_supported: false,
        analytics: 'advanced',
        redirect_type: '301_or_302',
        ad_free_links: true,
      }),
    },
    {
      name: 'Business',
      slug: 'business',
      description: 'Team management, API access, priority support',
      price_monthly: 29.99,
      price_yearly: 299.99,
      max_links: -1,
      custom_slug_allowed: true,
      ad_free_allowed: true,
      api_access: true,
      features: JSON.stringify({
        ad_supported: false,
        analytics: 'advanced',
        redirect_type: '301_or_302',
        ad_free_links: true,
        team_members: true,
        priority_support: true,
      }),
    },
  ]);
};
