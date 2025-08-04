// adminMiddleware.js

// Impor middleware 'protect' dari authMiddleware.js Anda
const { protect } = require('./authMiddleware'); // <--- PASTIKAN PATH INI BENAR (relative path)
const asyncHandler = require('express-async-handler'); // Untuk menangani async errors

// Middleware untuk memeriksa apakah user adalah Admin
const authorizeAdmin = (req, res, next) => {
  // Pastikan protect middleware sudah dijalankan sebelumnya
  // req.user harus tersedia dari middleware protect
  if (req.user && req.user.role === 'admin') {
    next(); // Lanjutkan ke route handler
  } else {
    res.status(403); // Forbidden
    throw new Error('Tidak memiliki izin Admin');
  }
};

// Kita hanya mengekspor authorizeAdmin di sini.
// protect akan diimpor dari authMiddleware.js di route files.
module.exports = { authorizeAdmin };