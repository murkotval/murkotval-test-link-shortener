const config = require('../../config');

class SlugValidator {
  constructor() {
    this.reservedSlugs = config.reservedSlugs;
    this.minLength = 3;
    this.maxLength = 50;
    this.allowedPattern = /^[a-z_-]+$/;
  }

  validate(slug) {
    if (!slug || typeof slug !== 'string') {
      return { valid: false, error: 'Slug is required' };
    }

    const trimmed = slug.trim().toLowerCase();

    if (trimmed.length < this.minLength) {
      return { valid: false, error: `Slug must be at least ${this.minLength} characters` };
    }

    if (trimmed.length > this.maxLength) {
      return { valid: false, error: `Slug must not exceed ${this.maxLength} characters` };
    }

    if (!this.allowedPattern.test(trimmed)) {
      return { valid: false, error: 'Slug can only contain letters, numbers, hyphens, and underscores' };
    }

    if (this.reservedSlugs.includes(trimmed)) {
      return { valid: false, error: 'This slug is reserved and cannot be used' };
    }

    return { valid: true, slug: trimmed };
  }
}

module.exports = new SlugValidator();
module.exports.SlugValidator = SlugValidator;
