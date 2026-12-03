/* eslint-disable no-console */
// Seeds the database with an admin, sample doctors and a sample patient.
// Usage: npm run seed            -> adds demo data (keeps existing data)
//        npm run seed -- --fresh -> wipes all collections first
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Appointment = require('./models/Appointment');
const Review = require('./models/Review');

const PASSWORD = 'password123';

const doctors = [
  {
    name: 'Dr. Ananya Sharma',
    email: 'ananya@medibook.com',
    gender: 'female',
    phone: '9810000001',
    doctorInfo: {
      specialization: 'Cardiologist',
      qualification: 'MBBS, MD (Cardiology)',
      experience: 12,
      fees: 800,
      about: 'Interventional cardiologist focused on preventive heart care.',
      clinicAddress: 'Heart Care Clinic, Connaught Place, New Delhi',
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    },
  },
  {
    name: 'Dr. Rahul Verma',
    email: 'rahul@medibook.com',
    gender: 'male',
    phone: '9810000002',
    doctorInfo: {
      specialization: 'Dermatologist',
      qualification: 'MBBS, DDVL',
      experience: 8,
      fees: 600,
      about: 'Treats acne, eczema, hair loss and other skin conditions.',
      clinicAddress: 'SkinFirst, Sector 18, Noida',
      availableDays: ['Mon', 'Wed', 'Fri', 'Sat'],
    },
  },
  {
    name: 'Dr. Priya Nair',
    email: 'priya@medibook.com',
    gender: 'female',
    phone: '9810000003',
    doctorInfo: {
      specialization: 'Pediatrician',
      qualification: 'MBBS, MD (Pediatrics)',
      experience: 10,
      fees: 500,
      about: 'Child health, vaccinations and growth monitoring.',
      clinicAddress: 'Little Steps Clinic, Koramangala, Bengaluru',
      availableDays: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
  },
  {
    name: 'Dr. Arjun Mehta',
    email: 'arjun@medibook.com',
    gender: 'male',
    phone: '9810000004',
    doctorInfo: {
      specialization: 'General Physician',
      qualification: 'MBBS',
      experience: 5,
      fees: 300,
      about: 'Primary care for fever, infections, diabetes and blood pressure.',
      clinicAddress: 'City Health Centre, Andheri, Mumbai',
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
  },
  {
    name: 'Dr. Kavya Iyer',
    email: 'kavya@medibook.com',
    gender: 'female',
    phone: '9810000005',
    doctorInfo: {
      specialization: 'Neurologist',
      qualification: 'MBBS, DM (Neurology)',
      experience: 15,
      fees: 1000,
      about: 'Migraine, epilepsy and stroke management.',
      clinicAddress: 'NeuroCare, Anna Nagar, Chennai',
      availableDays: ['Mon', 'Thu', 'Fri'],
    },
  },
];

async function upsertUser(data) {
  let user = await User.findOne({ email: data.email });
  if (user) return { user, created: false };
  user = await User.create({ password: PASSWORD, ...data });
  return { user, created: true };
}

(async () => {
  try {
    await connectDB();

    if (process.argv.includes('--fresh')) {
      await Promise.all([User.deleteMany({}), Appointment.deleteMany({}), Review.deleteMany({})]);
      await mongoose.connection.db.collection('counters').deleteMany({}).catch(() => {});
      console.log('Cleared existing data');
    }

    await upsertUser({ name: 'Admin', email: 'admin@medibook.com', role: 'admin', phone: '9800000000' });

    for (const d of doctors) {
      await upsertUser({ ...d, role: 'doctor', doctorInfo: { ...d.doctorInfo, isApproved: true } });
    }

    // One doctor waiting for approval so the admin flow can be demonstrated
    await upsertUser({
      name: 'Dr. Sameer Khan',
      email: 'sameer@medibook.com',
      role: 'doctor',
      gender: 'male',
      doctorInfo: {
        specialization: 'Orthopedic',
        qualification: 'MBBS, MS (Ortho)',
        experience: 6,
        fees: 700,
        clinicAddress: 'BoneWell Clinic, Pune',
        isApproved: false,
      },
    });

    await upsertUser({
      name: 'Rohan Gupta',
      email: 'patient@medibook.com',
      role: 'patient',
      gender: 'male',
      phone: '9820000000',
      address: 'Delhi, India',
    });

    console.log('\nSeed complete. Demo accounts (password for all: password123)');
    console.log('  Admin   -> admin@medibook.com');
    console.log('  Doctor  -> ananya@medibook.com (approved), sameer@medibook.com (pending)');
    console.log('  Patient -> patient@medibook.com\n');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
