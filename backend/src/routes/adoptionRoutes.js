const express = require('express');
const router = express.Router();
const { getAdoptions, createAdoption, deleteAdoption, updateAdoption } = require('../controllers/adoptionController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(getAdoptions).post(protect, createAdoption);
router.route('/:id').delete(protect, deleteAdoption).put(protect, updateAdoption);

module.exports = router;
