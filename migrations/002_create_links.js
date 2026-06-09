exports.up = function (knex) {
  return knex.schema
    .createTable('links', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('user_id').references('id').inTable('users');
      table.text('original_url').notNullable();
      table.string('short_code', 10).unique().notNullable();
      table.string('custom_slug', 100).unique();
      table.string('title', 500);
      table.string('status', 20).defaultTo('active');
      table.boolean('is_ad_free').defaultTo(false);
      table.boolean('is_custom_slug').defaultTo(false);
      table.bigInteger('click_count').defaultTo(0);
      table.timestamp('last_clicked_at');
      table.timestamp('expires_at');
      table.timestamps(true, true);
    })
    .createTable('link_settings', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('link_id').unique().references('id').inTable('links');
      table.string('utm_source', 500);
      table.string('utm_medium', 500);
      table.string('utm_campaign', 500);
      table.string('utm_term', 500);
      table.string('utm_content', 500);
      table.string('password', 255);
      table.integer('max_clicks');
      table.string('redirect_type', 10).defaultTo('302');
      table.boolean('ad_enabled').defaultTo(false);
      table.decimal('ad_bypass_price', 10, 2);
      table.jsonb('tags').defaultTo('[]');
      table.timestamps(true, true);
    })
    .createTable('custom_slugs', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('link_id').references('id').inTable('links');
      table.string('slug', 100).unique().notNullable();
      table.boolean('is_active').defaultTo(true);
      table.boolean('purchased').defaultTo(false);
      table.decimal('purchase_price', 10, 2);
      table.timestamps(true, true);
    });
};

exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists('custom_slugs')
    .dropTableIfExists('link_settings')
    .dropTableIfExists('links');
};
