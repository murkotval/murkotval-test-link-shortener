const { SlugGenerator } = require('../../src/modules/slug/slug.generator');

describe('SlugGenerator', () => {
  let generator;

  beforeEach(() => {
    generator = new SlugGenerator({
      alphabet: 'abcdefghijklmnopqrstuvwxyz0123456789',
      length: 7,
      maxAttempts: 10,
    });
  });

  describe('generate', () => {
    it('should generate a string of the specified length', () => {
      const slug = generator.generate();
      expect(slug).toHaveLength(7);
    });

    it('should only contain characters from the alphabet', () => {
      const slug = generator.generate();
      expect(slug).toMatch(/^[a-z0-9]+$/);
    });

    it('should generate different slugs each time', () => {
      const slugs = new Set();
      for (let i = 0; i < 100; i++) {
        slugs.add(generator.generate());
      }
      expect(slugs.size).toBeGreaterThan(90);
    });
  });

  describe('generateUnique', () => {
    it('should return a unique code when one is found', async () => {
      const isUnique = async () => true;
      const code = await generator.generateUnique(isUnique);
      expect(code).toHaveLength(7);
    });

    it('should retry when isUnique returns false', async () => {
      let callCount = 0;
      const isUnique = async () => {
        callCount++;
        return callCount >= 3;
      };
      const code = await generator.generateUnique(isUnique);
      expect(code).toHaveLength(7);
      expect(callCount).toBe(3);
    });

    it('should throw when max attempts exhausted', async () => {
      const isUnique = async () => false;
      await expect(generator.generateUnique(isUnique)).rejects.toThrow(
        'Failed to generate unique short code after maximum attempts'
      );
    });

    it('should use the provided check function correctly', async () => {
      const usedCodes = new Set(['abc1234', 'xyz7890']);
      const isUnique = async (code) => !usedCodes.has(code);
      const code = await generator.generateUnique(isUnique);
      expect(code).not.toBe('abc1234');
      expect(code).not.toBe('xyz7890');
    });
  });

  describe('generateCustom', () => {
    it('should generate code of specified length', () => {
      const code = generator.generateCustom(10);
      expect(code).toHaveLength(10);
    });

    it('should use default length when not specified', () => {
      const code = generator.generateCustom();
      expect(code).toHaveLength(7);
    });
  });
});
