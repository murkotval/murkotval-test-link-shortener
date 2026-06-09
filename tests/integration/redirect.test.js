const request = require('supertest');

let app;
let testShortCode;
const testUrl = 'https://example.com/redirect-test';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.DB_NAME = 'link_shortener_test';
  process.env.BASE_URL = 'http://localhost:3000';

  const { getDatabase } = require('../../src/config/database');
  const db = getDatabase();
  await db.migrate.latest();
  await db.seed.run();

  app = require('../../src/app');
});

afterAll(async () => {
  const { getDatabase } = require('../../src/config/database');
  const db = getDatabase();
  await db('click_events').del();
  await db('link_settings').del();
  await db('custom_slugs').del();
  await db('links').del();
  await db.destroy();
});

describe('Redirect Flow', () => {
  beforeEach(async () => {
    const { getDatabase } = require('../../src/config/database');
    const db = getDatabase();
    await db('click_events').del();
    await db('links').del();

    const res = await request(app)
      .post('/api/links')
      .send({ url: testUrl });
    testShortCode = res.body.short_code;
  });

  describe('GET /:shortCode', () => {
    it('should show interstitial page with redirect link', async () => {
      const res = await request(app)
        .get(`/${testShortCode}`)
        .expect(200);

      expect(res.text).toContain('Go to link');
      expect(res.text).toContain(testUrl);
    });

    it('should return 404 for unknown short codes', async () => {
      await request(app)
        .get('/nonexist')
        .expect(404);
    });

    it('should track click count', async () => {
      await request(app).get(`/${testShortCode}`);
      await request(app).get(`/${testShortCode}`);

      const linksRes = await request(app).get('/api/links');
      const link = linksRes.body.data.find((l) => l.short_code === testShortCode);
      expect(link.click_count).toBe(2);
    });

    it('should record click events', async () => {
      await request(app)
        .get(`/${testShortCode}`)
        .set('User-Agent', 'Mozilla/5.0 TestBrowser')
        .set('Referer', 'https://google.com');

      const linksRes = await request(app).get('/api/links');
      const link = linksRes.body.data.find((l) => l.short_code === testShortCode);

      const statsRes = await request(app).get(`/api/analytics/${link.id}/stats`);
      expect(statsRes.body.clickCount).toBe(1);
    });
  });
});
