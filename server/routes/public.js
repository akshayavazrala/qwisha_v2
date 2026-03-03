const express = require('express');
const router = express.Router();
const { viewSurprise } = require('../controllers/publicController');

// This serves either raw HTML (AI-generated) or JSON (for React page)
router.get('/:slug', viewSurprise);

module.exports = router;
