const { SlugValidator } = require('../../src/modules/slug/slug.validator');

describe('SlugValidator', () => {
  let validator;

  beforeEach(() => {
    validator = new SlugValidator();
  });

  it('should reject empty input', () => {
    expect(validator.validate('').valid).toBe(false);
    expect(validator.validate(null).valid).toBe(false);
  });

  it('should reject slugs that are too short', () => {
    expect(validator.validate('ab').valid).toBe(false);
  });

  it('should reject slugs that are too long', () => {
    expect(validator.validate('a'.repeat(51)).valid).toBe(false);
  });

  it('should reject slugs with invalid characters', () => {
    expect(validator.validate('hello world').valid).toBe(false);
    expect(validator.validate('hello@world').valid).toBe(false);
    expect(validator.validate('привет').valid).toBe(false);
  });

  it('should accept valid slugs', () => {
    expect(validator.validate('my-link').valid).toBe(true);
    expect(validator.validate('my_link').valid).toBe(true);
    expect(validator.validate('my-link-here').valid).toBe(true);
    expect(validator.validate('hello_world').valid).toBe(true);
  });

  it('should reject slugs with digits', () => {
    expect(validator.validate('myLink123').valid).toBe(false);
    expect(validator.validate('hello-world-42').valid).toBe(false);
  });

  it('should reject reserved slugs', () => {
    expect(validator.validate('api').valid).toBe(false);
    expect(validator.validate('admin').valid).toBe(false);
    expect(validator.validate('login').valid).toBe(false);
    expect(validator.validate('dashboard').valid).toBe(false);
  });

  it('should lowercase the slug', () => {
    const result = validator.validate('MyLink');
    expect(result.valid).toBe(true);
    expect(result.slug).toBe('mylink');
  });
});
