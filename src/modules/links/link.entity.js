class Link {
  constructor(data = {}) {
    this.id = data.id || null;
    this.userId = data.user_id || data.userId || null;
    this.originalUrl = data.original_url || data.originalUrl || '';
    this.shortCode = data.short_code || data.shortCode || '';
    this.customSlug = data.custom_slug || data.customSlug || null;
    this.title = data.title || null;
    this.status = data.status || 'active';
    this.isAdFree = data.is_ad_free || data.isAdFree || false;
    this.isCustomSlug = data.is_custom_slug || data.isCustomSlug || false;
    this.clickCount = parseInt(data.click_count || data.clickCount || 0, 10);
    this.lastClickedAt = data.last_clicked_at || data.lastClickedAt || null;
    this.expiresAt = data.expires_at || data.expiresAt || null;
    this.createdAt = data.created_at || data.createdAt || null;
    this.updatedAt = data.updated_at || data.updatedAt || null;
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      originalUrl: this.originalUrl,
      shortCode: this.shortCode,
      customSlug: this.customSlug,
      title: this.title,
      status: this.status,
      isAdFree: this.isAdFree,
      isCustomSlug: this.isCustomSlug,
      clickCount: this.clickCount,
      lastClickedAt: this.lastClickedAt,
      expiresAt: this.expiresAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  toResponse(baseUrl) {
    return {
      id: this.id,
      original_url: this.originalUrl,
      short_url: `${baseUrl}/${this.shortCode}`,
      short_code: this.shortCode,
      custom_slug: this.customSlug,
      title: this.title,
      status: this.status,
      click_count: this.clickCount,
      last_clicked_at: this.lastClickedAt,
      created_at: this.createdAt,
    };
  }

  isActive() {
    return this.status === 'active';
  }

  isExpired() {
    return this.expiresAt && new Date(this.expiresAt) < new Date();
  }
}

module.exports = Link;
