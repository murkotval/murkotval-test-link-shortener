const analyticsService = require('./analytics.service');
const { parsePagination, formatPaginatedResponse } = require('../../shared/utils/pagination');

async function getLinkStats(req, res, next) {
  try {
    const stats = await analyticsService.getLinkStats(req.params.id);
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

async function getClickHistory(req, res, next) {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { clicks, total } = await analyticsService.getClickHistory(
      req.params.id,
      { offset, limit }
    );
    res.json(formatPaginatedResponse(clicks, total, page, limit));
  } catch (err) {
    next(err);
  }
}

module.exports = { getLinkStats, getClickHistory };
