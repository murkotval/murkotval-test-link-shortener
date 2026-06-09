const linkService = require('./link.service');
const { validateCreateLink, validateUpdateLink } = require('./link.validator');
const { parsePagination, formatPaginatedResponse } = require('../../shared/utils/pagination');
const config = require('../../config');

async function createLink(req, res, next) {
  try {
    const validation = validateCreateLink(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: validation.error },
      });
    }

    const link = await linkService.createLink(validation.data.originalUrl, {
      title: validation.data.title,
      userId: req.user?.id || null,
    });

    res.status(201).json(link.toResponse(config.baseUrl));
  } catch (err) {
    next(err);
  }
}

async function getLink(req, res, next) {
  try {
    const link = await linkService.getLinkById(req.params.id);
    res.json(link.toResponse(config.baseUrl));
  } catch (err) {
    next(err);
  }
}

async function listLinks(req, res, next) {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { links, total } = await linkService.getAllLinks({ offset, limit });
    const data = links.map((l) => l.toResponse(config.baseUrl));
    res.json(formatPaginatedResponse(data, total, page, limit));
  } catch (err) {
    next(err);
  }
}

async function updateLink(req, res, next) {
  try {
    const validation = validateUpdateLink(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: validation.error },
      });
    }

    const link = await linkService.updateLink(req.params.id, validation.data);
    res.json(link.toResponse(config.baseUrl));
  } catch (err) {
    next(err);
  }
}

async function deleteLink(req, res, next) {
  try {
    await linkService.deleteLink(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { createLink, getLink, listLinks, updateLink, deleteLink };
