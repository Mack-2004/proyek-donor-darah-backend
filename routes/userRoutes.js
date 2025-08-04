const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  getAllUsers, // <--- IMPORT FUNGSI BARU INI
  updateUserRole, // <--- IMPORT FUNGSI BARU INI
  deleteUser, // <--- IMPORT FUNGSI BARU INI
} = require('../controllers/userController');
const { protect, adminProtect } = require('../middleware/authMiddleware'); // <--- IMPORT adminProtect DI SINI

// Rute umum (akses publik)
router.post('/', registerUser); // POST /api/users (register)
router.post('/login', loginUser); // POST /api/users/login (login)

// Rute pribadi (memerlukan autentikasi)
router.get('/me', protect, getMe); // GET /api/users/me (dapatkan data user yang login)

// --- RUTE KHUSUS ADMIN DIMULAI DI SINI ---
// GET /api/users (mendapatkan semua pengguna - hanya admin)
router.get('/', protect, adminProtect, getAllUsers);

// PUT /api/users/:id/role (mengubah peran pengguna - hanya admin)
router.put('/:id/role', protect, adminProtect, updateUserRole);

// DELETE /api/users/:id (menghapus pengguna - hanya admin)
router.delete('/:id', protect, adminProtect, deleteUser);
// --- RUTE KHUSUS ADMIN BERAKHIR DI SINI ---

module.exports = router;