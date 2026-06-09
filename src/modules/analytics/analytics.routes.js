const { Router } = require('express');
const controller = require('./analytics.controller');

const router = Router();

router.get('/:id/stats', controller.getLinkStats);
router.get('/:id/clicks', controller.getClickHistory);

module.exports = router;
