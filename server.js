const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Konfigurasi dotenv
dotenv.config();

// Koneksi ke Database
connectDB();

const app = express();

// Middleware untuk menerima data JSON
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Definisikan PORT
const PORT = process.env.PORT || 5000;

// Routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/requests', require('./routes/requestRoutes'));

// Menjalankan server
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});
