exports.up = function (knex) {
  return knex.schema
    .createTable('users', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.string('email', 255).unique().notNullable();
      table.string('password_hash', 255);
      table.string('name', 255);
      table.string('role', 50).defaultTo('user');
      table.uuid('plan_id');
      table.boolean('is_active').defaultTo(true);
      table.timestamps(true, true);
    })
    .createTable('plans', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.string('name', 100).notNullable();
      table.string('slug', 50).unique().notNullable();
      table.text('description');
      table.decimal('price_monthly', 10, 2).defaultTo(0);
      table.decimal('price_yearly', 10, 2).defaultTo(0);
      table.integer('max_links').defaultTo(-1);
      table.boolean('custom_slug_allowed').defaultTo(false);
      table.boolean('ad_free_allowed').defaultTo(false);
      table.boolean('api_access').defaultTo(false);
      table.jsonb('features').defaultTo('{}');
      table.boolean('is_active').defaultTo(true);
      table.timestamps(true, true);
    })
    .createTable('subscriptions', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('user_id').references('id').inTable('users');
      table.uuid('plan_id').references('id').inTable('plans');
      table.string('status', 50).defaultTo('active');
      table.timestamp('current_period_start');
      table.timestamp('current_period_end');
      table.timestamp('trial_end');
      table.timestamp('canceled_at');
      table.timestamps(true, true);
    });
};

exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists('subscriptions')
    .dropTableIfExists('plans')
    .dropTableIfExists('users');
};
