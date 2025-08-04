const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Fungsi untuk membuat token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Mendaftarkan User baru
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, bloodType, rhesus, role } = req.body; // rhesus ditambahkan

  if (!name || !email || !password || !bloodType || !rhesus || !role) { // rhesus divalidasi
    res.status(400);
    throw new Error('Mohon isi semua field');
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User sudah terdaftar');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    bloodType,
    rhesus, // rhesus disimpan
    role,
  });

  if (user) {
    res.status(201).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      rhesus: user.rhesus, // rhesus dikembalikan di response
    });
  } else {
    res.status(400);
    throw new Error('Data user tidak valid');
  }
});

// @desc    Autentikasi User & dapatkan token
// @route   POST /api/users/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      rhesus: user.rhesus, // rhesus dikembalikan di response login
    });
  } else {
    res.status(400);
    throw new Error('Email atau password salah');
  }
});

// @desc    Get user data
// @route   GET /api/users/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(req.user);
});

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');
  // Debugging logs (biarkan saja selama debugging aktif)
  console.log('--- DEBUGGING getAllUsers ---');
  console.log('Total users fetched:', users.length);
  if (users.length > 0) {
    console.log('Sample User Data (first user):', users[0]);
    console.log('Does first user have createdAt?', !!users[0].createdAt);
  } else {
    console.log('No users found in database.');
  }
  console.log('--- END DEBUGGING getAllUsers ---');
  res.status(200).json(users);
});

// @desc    Update user role (Admin only)
// @route   PUT /api/users/:id/role
// @access  Private/Admin
const updateUserRole = asyncHandler(async (req, res) => {
  console.log('--- DEBUGGING updateUserRole START ---');
  console.log('Request Params ID:', req.params.id);
  console.log('Request Body:', req.body);
  console.log('New Role from body:', req.body.role);

  const { role: newRole } = req.body;

  if (!newRole) {
    console.log('Error: Peran baru tidak ditemukan di body.');
    res.status(400);
    throw new Error('Mohon tambahkan peran baru.');
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    console.log('Error: Pengguna tidak ditemukan dengan ID:', req.params.id);
    res.status(404);
    throw new Error('Pengguna tidak ditemukan.');
  }

  user.role = newRole; 

  try {
    const updatedUser = await user.save();
    console.log('User role successfully updated:', updatedUser);
    console.log('--- DEBUGGING updateUserRole END ---');

    res.status(200).json({
      _id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      message: `Peran pengguna ${updatedUser.name} berhasil diubah menjadi ${updatedUser.role}`,
    });
  } catch (dbError) {
    console.error('Error saving user to database:', dbError);
    if (dbError.name === 'ValidationError') {
        res.status(400);
        throw new Error(`Validasi gagal: ${dbError.message}`);
    }
    res.status(500);
    throw new Error('Gagal menyimpan perubahan peran pengguna ke database.');
  }
});

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
    console.log('--- DEBUGGING DELETE USER START ---');
    console.log('User trying to delete (req.user):', req.user);
    console.log('User ID to delete:', req.params.id);

    const userToDelete = await User.findById(req.params.id);

    if (!userToDelete) {
        console.log('Error: Pengguna tidak ditemukan dengan ID:', req.params.id);
        res.status(404);
        throw new Error('Pengguna tidak ditemukan.');
    }

    const loggedInUserRole = req.user.role ? req.user.role.toLowerCase() : '';
    const isAdmin = loggedInUserRole === 'admin';

    console.log('Logged in user ID:', req.user.id);
    console.log('User to delete ID:', userToDelete._id.toString());
    console.log('Is Admin (loggedInUser):', isAdmin);
    
    await userToDelete.deleteOne();

    console.log('Pengguna berhasil dihapus. ID:', req.params.id);
    console.log('--- DEBUGGING DELETE USER END ---');

    res.status(200).json({ id: req.params.id, message: 'Pengguna berhasil dihapus.' });
});


module.exports = {
  registerUser,
  loginUser,
  getMe,
  getAllUsers,
  updateUserRole,
  deleteUser,
};