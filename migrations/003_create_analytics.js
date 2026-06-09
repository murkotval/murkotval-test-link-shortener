exports.up = function (knex) {
  return knex.schema
    .createTable('click_events', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('link_id').references('id').inTable('links').notNullable();
      table.timestamp('clicked_at').defaultTo(knex.fn.now());
      table.specificType('ip_address', 'INET');
      table.text('user_agent');
      table.text('referer');
      table.string('country', 100);
      table.string('city', 200);
      table.string('device_type', 50);
      table.string('browser', 100);
      table.string('os', 100);
      table.boolean('is_unique').defaultTo(false);
      table.jsonb('metadata').defaultTo('{}');
    })
    .createTable('ad_policies', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.string('name', 100).notNullable();
      table.text('description');
      table.boolean('is_default').defaultTo(false);
      table.boolean('ad_enabled').defaultTo(true);
      table.text('interstitial_html');
      table.string('ad_network_code', 500);
      table.integer('min_clicks_for_pricing').defaultTo(0);
      table.decimal('price_per_thousand_clicks', 10, 2);
      table.timestamps(true, true);
    });
};

exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists('ad_policies')
    .dropTableIfExists('click_events');
};
