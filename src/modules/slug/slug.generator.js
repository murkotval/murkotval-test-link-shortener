const crypto = require('crypto');
const config = require('../../config');

class SlugGenerator {
  constructor(options = {}) {
    this.alphabet = options.alphabet || config.slug.alphabet;
    this.length = options.length || config.slug.length;
    this.maxAttempts = options.maxAttempts || config.slug.maxAttempts;
  }

  generate() {
    const bytes = crypto.randomBytes(this.length);
    let result = '';
    for (let i = 0; i < this.length; i++) {
      result += this.alphabet[bytes[i] % this.alphabet.length];
    }
    return result;
  }

  async generateUnique(isUnique) {
    for (let attempt = 0; attempt < this.maxAttempts; attempt++) {
      const code = this.generate();
      if (await isUnique(code)) {
        return code;
      }
    }
    throw new Error('Failed to generate unique short code after maximum attempts');
  }

  generateCustom(length) {
    const bytes = crypto.randomBytes(length || this.length);
    let result = '';
    for (let i = 0; i < (length || this.length); i++) {
      result += this.alphabet[bytes[i] % this.alphabet.length];
    }
    return result;
  }
}

module.exports = new SlugGenerator();
module.exports.SlugGenerator = SlugGenerator;
