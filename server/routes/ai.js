const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { chat, generate, regenerate } = require('../controllers/aiController');

router.use(auth);
router.post('/chat', chat);
router.post('/generate', generate);
router.post('/regenerate/:id', regenerate);

module.exports = router;
