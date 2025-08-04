const asyncHandler = require('express-async-handler');
const Request = require('../models/requestModel');

// @desc    Mendapatkan semua permintaan darah
// @route   GET /api/requests
// @access  Public
const getRequests = asyncHandler(async (req, res) => {
  // Buat objek filter berdasarkan query dari URL
  const filter = {};
  if (req.query.city) {
    filter.city = { $regex: req.query.city, $options: 'i' };
  }
  if (req.query.bloodType) {
    filter.bloodType = req.query.bloodType;
  }
  if (req.query.rhesus) {
    filter.rhesus = req.query.rhesus;
  }

  // Tidak ada pengecekan peran di sini. Semua orang boleh melihat.
  const requests = await Request.find(filter).sort({ createdAt: -1 });
  
  res.status(200).json(requests);
});

// @desc    Membuat permintaan darah baru
// @route   POST /api/requests
// @access  Private
const createRequest = asyncHandler(async (req, res) => {
  const { patientName, bloodType, rhesus, city, hospital, contact } = req.body;

  if (!patientName || !bloodType || !rhesus || !city || !hospital || !contact) {
    res.status(400);
    throw new Error('Mohon isi semua field yang dibutuhkan');
  }

  const request = await Request.create({
    patientName,
    bloodType,
    rhesus,
    city,
    hospital,
    contact,
    user: req.user.id,
  });

  res.status(201).json(request);
});

// @desc    Update status permintaan darah (Hanya untuk Admin)
// @route   PUT /api/requests/:id/status
// @access  Private (Admin Only)
const updateRequestStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  console.log('--- DEBUGGING UPDATE STATUS START ---');
  console.log('Request ID (param):', id);
  console.log('Request Body (raw):', req.body);
  console.log('New Status (extracted from body):', status);

  const allowedStatuses = ['Aktif', 'Terpenuhi', 'Dibatalkan', 'Selesai']; 
  if (!allowedStatuses.includes(status)) {
    console.log('Error: Status tidak valid. Diterima:', status, 'Diizinkan:', allowedStatuses);
    res.status(400);
    throw new Error('Status tidak valid');
  }

  const request = await Request.findById(id);

  if (!request) {
    console.log('Error: Permintaan tidak ditemukan dengan ID:', id);
    res.status(404);
    throw new Error('Permintaan tidak ditemukan');
  }

  request.status = status;
  const updatedRequest = await request.save();

  console.log('Status permintaan berhasil diupdate:', updatedRequest);
  console.log('--- DEBUGGING UPDATE STATUS END ---');

  res.status(200).json(updatedRequest);
});


// @desc    Menghapus sebuah permintaan darah
// @route   DELETE /api/requests/:id
// @access  Private
const deleteRequest = asyncHandler(async (req, res) => {
  console.log('--- DEBUGGING DELETE REQUEST START ---');
  console.log('User trying to delete (req.user):', req.user);
  console.log('Request ID to delete:', req.params.id);

  const request = await Request.findById(req.params.id);

  if (!request) {
    console.log('Error: Permintaan tidak ditemukan dengan ID:', req.params.id);
    res.status(404);
    throw new Error('Permintaan tidak ditemukan');
  }

  const loggedInUserRole = req.user.role ? req.user.role.toLowerCase() : '';
  const isAdmin = loggedInUserRole === 'admin';

  console.log('Logged in user ID:', req.user.id);
  console.log('Request creator ID:', request.user.toString());
  console.log('Is Admin:', isAdmin);

  if (request.user.toString() !== req.user.id && !isAdmin) {
    console.log('Error: Akses ditolak. User bukan pemilik dan bukan admin.');
    res.status(401);
    throw new Error('Tidak diizinkan. Anda bukan pemilik permintaan ini dan bukan admin.');
  }

  await request.deleteOne();

  console.log('Permintaan berhasil dihapus. ID:', req.params.id);
  console.log('--- DEBUGGING DELETE REQUEST END ---');

  res.status(200).json({ id: req.params.id, message: 'Permintaan berhasil dihapus.' });
});

module.exports = {
  getRequests,
  createRequest,
  updateRequestStatus,
  deleteRequest,
};