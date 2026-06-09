const { Router } = require('express');
const controller = require('./link.controller');
const { createLinkLimiter } = require('../../shared/middleware/rateLimiter');

const router = Router();

router.post('/', createLinkLimiter, controller.createLink);
router.get('/', controller.listLinks);
router.get('/:id', controller.getLink);
router.patch('/:id', controller.updateLink);
router.delete('/:id', controller.deleteLink);

module.exports = router;
