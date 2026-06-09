const request = require('supertest');

let app;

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
  await db('billing_events').del();
  await db('subscriptions').del();
  await db('audit_logs').del();
  await db('ad_policies').del();
  await db('users').del();
  await db('plans').del();
  await db.destroy();
});

describe('Link API', () => {
  const testUrl = 'https://example.com/very-long-url-to-test';

  describe('POST /api/links', () => {
    it('should create a short link', async () => {
      const res = await request(app)
        .post('/api/links')
        .send({ url: testUrl })
        .expect(201);

      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('short_code');
      expect(res.body).toHaveProperty('short_url');
      expect(res.body.original_url).toBe(testUrl);
      expect(res.body.short_code).toHaveLength(7);
      expect(res.body.status).toBe('active');
      expect(res.body.click_count).toBe(0);
    });

    it('should reject invalid URLs', async () => {
      const res = await request(app)
        .post('/api/links')
        .send({ url: 'not-a-url' })
        .expect(400);

      expect(res.body.error).toBeDefined();
    });

    it('should reject empty request body', async () => {
      const res = await request(app)
        .post('/api/links')
        .send({})
        .expect(400);

      expect(res.body.error).toBeDefined();
    });

    it('should create with optional title', async () => {
      const res = await request(app)
        .post('/api/links')
        .send({ url: testUrl, title: 'Test Link' })
        .expect(201);

      expect(res.body.short_code).toBeDefined();
    });
  });

  describe('GET /api/links', () => {
    it('should return list of links', async () => {
      const res = await request(app)
        .get('/api/links')
        .expect(200);

      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('pagination');
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/links/:id', () => {
    it('should return link by id', async () => {
      const createRes = await request(app)
        .post('/api/links')
        .send({ url: testUrl });

      const res = await request(app)
        .get(`/api/links/${createRes.body.id}`)
        .expect(200);

      expect(res.body.id).toBe(createRes.body.id);
      expect(res.body.original_url).toBe(testUrl);
    });

    it('should return 404 for non-existent link', async () => {
      await request(app)
        .get('/api/links/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });

  describe('PATCH /api/links/:id', () => {
    it('should update link status', async () => {
      const createRes = await request(app)
        .post('/api/links')
        .send({ url: testUrl });

      const res = await request(app)
        .patch(`/api/links/${createRes.body.id}`)
        .send({ status: 'inactive' })
        .expect(200);

      expect(res.body.status).toBe('inactive');
    });
  });

  describe('DELETE /api/links/:id', () => {
    it('should delete a link', async () => {
      const createRes = await request(app)
        .post('/api/links')
        .send({ url: testUrl });

      await request(app)
        .delete(`/api/links/${createRes.body.id}`)
        .expect(204);
    });
  });
});
