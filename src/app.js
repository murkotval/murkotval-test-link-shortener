const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const requestLogger = require('./shared/middleware/requestLogger');
const errorHandler = require('./shared/middleware/errorHandler');
const { apiLimiter } = require('./shared/middleware/rateLimiter');
const AppError = require('./shared/errors/AppError');

const linkRoutes = require('./modules/links/link.routes');
const redirectRoutes = require('./modules/redirect/redirect.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const authRoutes = require('./modules/auth/auth.routes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.use('/api', apiLimiter);

app.use('/api/links', linkRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.render('index', { baseUrl: config.baseUrl });
});

app.post('/shorten', async (req, res, next) => {
  try {
    const linkService = require('./modules/links/link.service');
    const link = await linkService.createLink(req.body.url, {
      title: req.body.title,
    });
    res.render('index', {
      baseUrl: config.baseUrl,
      flash: { type: 'success', message: 'Link created!' },
      result: link.toResponse(config.baseUrl),
    });
  } catch (err) {
    if (err.code === 'VALIDATION_ERROR' || err.statusCode === 400) {
      return res.render('index', {
        baseUrl: config.baseUrl,
        flash: { type: 'error', message: err.message },
      });
    }
    next(err);
  }
});

app.get('/dashboard', async (req, res, next) => {
  try {
    const linkService = require('./modules/links/link.service');
    const { links, total } = await linkService.getAllLinks({ limit: 50 });
    res.render('links', {
      links: links.map((l) => l.toResponse(config.baseUrl)),
      total,
      baseUrl: config.baseUrl,
    });
  } catch (err) {
    next(err);
  }
});

app.get('/dashboard/links/:id', async (req, res, next) => {
  try {
    const linkService = require('./modules/links/link.service');
    const analyticsService = require('./modules/analytics/analytics.service');
    const link = await linkService.getLinkById(req.params.id);
    const stats = await analyticsService.getLinkStats(req.params.id);
    res.render('link-detail', {
      link: link.toResponse(config.baseUrl),
      stats,
      baseUrl: config.baseUrl,
    });
  } catch (err) {
    next(err);
  }
});

app.use('/', redirectRoutes);

app.use(errorHandler);

module.exports = app;
