const { validateUrl } = require('../../src/shared/utils/urlValidator');

describe('urlValidator', () => {
  it('should reject empty input', () => {
    expect(validateUrl('').valid).toBe(false);
    expect(validateUrl(null).valid).toBe(false);
    expect(validateUrl(undefined).valid).toBe(false);
  });

  it('should reject non-string input', () => {
    expect(validateUrl(123).valid).toBe(false);
  });

  it('should reject invalid URL format', () => {
    expect(validateUrl('not-a-url').valid).toBe(false);
    expect(validateUrl('ftp://example.com').valid).toBe(false);
  });

  it('should accept valid http URLs', () => {
    const result = validateUrl('http://example.com');
    expect(result.valid).toBe(true);
    expect(result.url).toBe('http://example.com');
  });

  it('should accept valid https URLs', () => {
    const result = validateUrl('https://example.com/path?query=1');
    expect(result.valid).toBe(true);
    expect(result.url).toBe('https://example.com/path?query=1');
  });

  it('should accept URLs with various components', () => {
    const url = 'https://www.example.com:8080/path/to/page?name=value&foo=bar#section';
    const result = validateUrl(url);
    expect(result.valid).toBe(true);
    expect(result.url).toBe(url);
  });

  it('should reject URLs exceeding max length', () => {
    const longUrl = 'https://example.com/' + 'a'.repeat(2100);
    expect(validateUrl(longUrl).valid).toBe(false);
  });

  it('should reject ftp protocol', () => {
    expect(validateUrl('ftp://example.com').valid).toBe(false);
  });

  it('should reject javascript protocol', () => {
    expect(validateUrl('javascript:alert(1)').valid).toBe(false);
  });

  it('should trim whitespace', () => {
    const result = validateUrl('  https://example.com  ');
    expect(result.valid).toBe(true);
    expect(result.url).toBe('https://example.com');
  });
});
