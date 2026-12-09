const bcrypt = require('bcryptjs');
const { User } = require('../models');

const seedDefaultUsers = async () => {
  try {
    // 1. Akun Admin Bawaan (Ibu Risra)
    const adminEmail = 'admin@pawonrisra.com';
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });

    if (!existingAdmin) {
      const hashedAdminPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Ibu Risra (Admin)',
        email: adminEmail,
        password: hashedAdminPassword,
        role: 'Admin',
        status: 'Aktif',
      });
      console.log('Akun Admin bawaan dibuat: admin@pawonrisra.com / admin123');
    }

    // 2. Akun Customer Bawaan (untuk pengujian cepat)
    const customerEmail = 'customer@pawonrisra.com';
    const existingCustomer = await User.findOne({ where: { email: customerEmail } });

    if (!existingCustomer) {
      const hashedCustomerPassword = await bcrypt.hash('customer123', 10);
      await User.create({
        name: 'Pelanggan Uji Pawon Risra',
        email: customerEmail,
        password: hashedCustomerPassword,
        role: 'Customer',
        status: 'Aktif',
      });
      console.log('Akun Customer bawaan dibuat: customer@pawonrisra.com / customer123');
    }
  } catch (error) {
    console.error('Gagal membuat akun bawaan:', error.message);
  }
};

module.exports = seedDefaultUsers;