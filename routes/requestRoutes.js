const express = require('express');
const router = express.Router();
const {
  getRequests,
  createRequest,
  deleteRequest,
  updateRequestStatus,
} = require('../controllers/requestController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeAdmin } = require('../middleware/adminMiddleware');

// ✅ Route Umum
router.route('/')
  .get(protect, getRequests)         // <- Tambahkan protect di sini
  .post(protect, createRequest);

router.route('/:id')
  .delete(protect, deleteRequest);

// ✅ Route Admin
router.route('/:id/status')
  .put(protect, authorizeAdmin, updateRequestStatus);

module.exports = router;
