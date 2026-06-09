const request = require('supertest');

let app;
let testLinkId;
const testUrl = 'https://example.com/analytics-test';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.DB_NAME = 'link_shortener_test';
  process.env.BASE_URL = 'http://localhost:3000';

  const { getDatabase } = require('../../src/config/database');
  const db = getDatabase();
  await db.migrate.latest();
  await db.seed.run();

  app = require('../../src/app');

  const res = await request(app)
    .post('/api/links')
    .send({ url: testUrl });
  testLinkId = res.body.id;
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

describe('Analytics API', () => {
  describe('GET /api/analytics/:id/stats', () => {
    it('should return basic stats for a link', async () => {
      const res = await request(app)
        .get(`/api/analytics/${testLinkId}/stats`)
        .expect(200);

      expect(res.body).toHaveProperty('linkId');
      expect(res.body).toHaveProperty('clickCount');
      expect(res.body).toHaveProperty('status');
      expect(res.body.clickCount).toBe(0);
    });

    it('should reflect clicks in stats', async () => {
      const shortCode = (await request(app).get(`/api/links/${testLinkId}`)).body.short_code;
      await request(app).get(`/${shortCode}`);
      await request(app).get(`/${shortCode}`);
      await request(app).get(`/${shortCode}`);

      const res = await request(app)
        .get(`/api/analytics/${testLinkId}/stats`)
        .expect(200);

      expect(res.body.clickCount).toBe(3);
    });

    it('should return 404 for non-existent link', async () => {
      await request(app)
        .get('/api/analytics/00000000-0000-0000-0000-000000000000/stats')
        .expect(404);
    });
  });

  describe('GET /api/analytics/:id/clicks', () => {
    it('should return click history', async () => {
      const shortCode = (await request(app).get(`/api/links/${testLinkId}`)).body.short_code;
      await request(app).get(`/${shortCode}`);

      const res = await request(app)
        .get(`/api/analytics/${testLinkId}/clicks`)
        .expect(200);

      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('pagination');
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });
});
