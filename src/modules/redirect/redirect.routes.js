const { Router } = require('express');
const controller = require('./redirect.controller');

const router = Router();

router.get('/:shortCode', controller.handleRedirect);

module.exports = router;
