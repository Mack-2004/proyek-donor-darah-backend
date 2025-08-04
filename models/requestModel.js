// backend/models/requestModel.js
const mongoose = require('mongoose');

const requestSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    patientName: {
      type: String,
      required: [true, 'Silakan masukkan nama pasien'],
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
      enum: ['+', '-'],
    },
    // --- AKHIR TAMBAHAN ---
    city: {
      type: String,
      required: [true, 'Silakan masukkan kota'],
    },
    hospital: {
      type: String,
      required: [true, 'Silakan masukkan nama rumah sakit'],
    },
    contact: {
      type: String,
      required: [true, 'Silakan masukkan nomor kontak'],
    },
    status: {
      type: String,
      required: true,
      default: 'Aktif',
      enum: ['Aktif', 'Terpenuhi', 'Dibatalkan', 'Selesai'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Request', requestSchema);