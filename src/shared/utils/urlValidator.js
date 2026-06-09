const url = require('url');

const ALLOWED_PROTOCOLS = ['http:', 'https:'];
const MAX_URL_LENGTH = 2048;

function validateUrl(input) {
  if (!input || typeof input !== 'string') {
    return { valid: false, error: 'URL is required' };
  }

  const trimmed = input.trim();

  if (trimmed.length > MAX_URL_LENGTH) {
    return { valid: false, error: `URL must not exceed ${MAX_URL_LENGTH} characters` };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }

  if (!ALLOWED_PROTOCOLS.includes(parsed.protocol)) {
    return { valid: false, error: 'Only http and https URLs are allowed' };
  }

  if (!parsed.hostname) {
    return { valid: false, error: 'URL must have a valid hostname' };
  }

  try {
    const encoded = encodeURI(trimmed);
    const decoded = decodeURI(encoded);
    if (decoded !== trimmed && decoded !== encodeURI(trimmed)) {
      return { valid: false, error: 'URL contains invalid characters' };
    }
  } catch {
    return { valid: false, error: 'URL contains invalid escape sequences' };
  }

  return { valid: true, url: trimmed };
}

module.exports = { validateUrl };
