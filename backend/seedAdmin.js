require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const seedAdmin = async () => {
  try {
    // Connect to database (using MONGO_URI or MONGODB_URI)
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pethopia';
    await mongoose.connect(mongoUri);
    console.log('Terhubung ke Database...');
    
    const adminEmail = 'admin@petopia.com';
    const adminPassword = 'admin123';

    // Periksa apakah admin sudah ada
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log(`Akun admin (${adminEmail}) sudah ada di database.`);
      // Perbarui password jika sudah ada, untuk memastikan
      existingAdmin.password = adminPassword;
      existingAdmin.role = 'ADMIN';
      await existingAdmin.save();
      console.log('Password dan role telah di-reset untuk memastikan akses admin.');
    } else {
      // Buat admin baru
      const adminUser = new User({
        name: 'Administrator',
        username: 'admin',
        email: adminEmail,
        password: adminPassword,
        phone: '081234567890',
        address: 'Kantor Pusat Petopia',
        role: 'ADMIN',
        sellerStatus: 'APPROVED' // Agar bisa mengelola toko juga jika diperlukan
      });
      
      await adminUser.save();
      console.log(`Berhasil! Akun admin baru telah dibuat.`);
    }

    console.log('\n==================================');
    console.log('Kredensial Admin Anda:');
    console.log('Email    : ' + adminEmail);
    console.log('Password : ' + adminPassword);
    console.log('==================================\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Terjadi kesalahan:', error);
    process.exit(1);
  }
};

seedAdmin();
