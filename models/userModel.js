// backend/models/userModel.js
const mongoose = require('mongoose');

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Silakan masukkan nama'],
    },
    email: {
      type: String,
      required: [true, 'Silakan masukkan email'],
      unique: true,
    },
    password: {
      type: String,
      required: [true, 'Silakan masukkan password'],
    },
    bloodType: {
      type: String,
      required: [true, 'Silakan masukkan golongan darah'],
      enum: ['A', 'B', 'AB', 'O'],
    },
    // --- TAMBAHKAN FIELD RHESUS INI ---
    rhesus: {
      type: String,
      required: [true, 'Silakan pilih faktor Rhesus'],
      enum: ['+', '-'], // Hanya ada dua opsi: positif atau negatif
    },
    // --- AKHIR TAMBAHAN ---
    role: {
      type: String,
      required: true,
      enum: ['pendonor', 'penerima', 'admin'],
      default: 'pendonor',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('user', userSchema);