exports.up = function (knex) {
  return knex.schema
    .createTable('billing_events', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('user_id').references('id').inTable('users');
      table.string('event_type', 50).notNullable();
      table.decimal('amount', 10, 2);
      table.string('currency', 3).defaultTo('USD');
      table.string('status', 20).defaultTo('completed');
      table.text('description');
      table.jsonb('metadata').defaultTo('{}');
      table.timestamps(true, true);
    })
    .createTable('audit_logs', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('user_id').references('id').inTable('users');
      table.string('action', 100).notNullable();
      table.string('entity_type', 50);
      table.uuid('entity_id');
      table.jsonb('old_values');
      table.jsonb('new_values');
      table.specificType('ip_address', 'INET');
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
};

exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists('audit_logs')
    .dropTableIfExists('billing_events');
};
