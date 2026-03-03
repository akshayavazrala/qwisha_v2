const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createSurprise,
  updateSurprise,
  getMySurprises,
  getSurpriseById,
  deleteSurprise,
  regenerateQR
} = require('../controllers/surpriseController');

router.use(auth);
router.post('/', createSurprise);
router.get('/my', getMySurprises);
router.get('/:id', getSurpriseById);
router.put('/:id', updateSurprise);
router.delete('/:id', deleteSurprise);
router.post('/:id/qr', regenerateQR);

module.exports = router;
