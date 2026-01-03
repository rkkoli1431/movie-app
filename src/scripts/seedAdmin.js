// backend/src/scripts/seedAdmin.js
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

dotenv.config();

const createAdminUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Delete ALL existing admin users first
    const deletedAdmins = await User.deleteMany({ role: 'admin' });
    console.log(`🗑️  Deleted ${deletedAdmins.deletedCount} existing admin account(s)`);

    // Create THE ONLY admin user
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@movieapp.com',
      password: 'Admin@123',
      role: 'admin',
    });

    console.log('\n✅ Admin user created successfully!');
    console.log('═══════════════════════════════════');
    console.log('📧 Email:    admin@movieapp.com');
    console.log('🔑 Password: Admin@123');
    console.log('👤 Role:     admin');
    console.log('═══════════════════════════════════');
    console.log('\n⚠️  IMPORTANT: This is the ONLY admin account.');
    console.log('⚠️  No other users can register as admin.\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    process.exit(1);
  }
};

createAdminUser();