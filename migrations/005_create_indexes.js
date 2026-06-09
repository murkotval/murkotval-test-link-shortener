exports.up = function (knex) {
  return knex.schema
    .raw('CREATE INDEX IF NOT EXISTS idx_links_short_code ON links(short_code)')
    .raw('CREATE INDEX IF NOT EXISTS idx_links_user_id ON links(user_id)')
    .raw('CREATE INDEX IF NOT EXISTS idx_links_custom_slug ON links(custom_slug) WHERE custom_slug IS NOT NULL')
    .raw('CREATE INDEX IF NOT EXISTS idx_links_status ON links(status)')
    .raw('CREATE INDEX IF NOT EXISTS idx_click_events_link_id ON click_events(link_id)')
    .raw('CREATE INDEX IF NOT EXISTS idx_click_events_clicked_at ON click_events(clicked_at)')
    .raw('CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id)')
    .raw('CREATE INDEX IF NOT EXISTS idx_billing_events_user_id ON billing_events(user_id)')
    .raw('CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id)')
    .raw('CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action)');
};

exports.down = function (knex) {
  return knex.schema
    .raw('DROP INDEX IF EXISTS idx_links_short_code')
    .raw('DROP INDEX IF EXISTS idx_links_user_id')
    .raw('DROP INDEX IF EXISTS idx_links_custom_slug')
    .raw('DROP INDEX IF EXISTS idx_links_status')
    .raw('DROP INDEX IF EXISTS idx_click_events_link_id')
    .raw('DROP INDEX IF EXISTS idx_click_events_clicked_at')
    .raw('DROP INDEX IF EXISTS idx_subscriptions_user_id')
    .raw('DROP INDEX IF EXISTS idx_billing_events_user_id')
    .raw('DROP INDEX IF EXISTS idx_audit_logs_user_id')
    .raw('DROP INDEX IF EXISTS idx_audit_logs_action');
};
