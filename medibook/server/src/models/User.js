const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const SPECIALIZATIONS = [
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Pediatrician',
  'Neurologist',
  'Orthopedic',
  'Gynecologist',
  'Psychiatrist',
  'ENT Specialist',
  'Dentist',
];

// Doctor-specific details live in a sub-document so one collection holds all actors
const doctorInfoSchema = new mongoose.Schema(
  {
    specialization: { type: String, enum: SPECIALIZATIONS },
    qualification: { type: String, trim: true },
    experience: { type: Number, min: 0, default: 0 },
    fees: { type: Number, min: 0, default: 0 },
    about: { type: String, trim: true, maxlength: 1000 },
    clinicAddress: { type: String, trim: true },
    availableDays: {
      type: [String],
      enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    },
    timeSlots: {
      type: [String],
      default: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00'],
    },
    isApproved: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
    phone: { type: String, trim: true },
    gender: { type: String, enum: ['male', 'female', 'other', ''], default: '' },
    dateOfBirth: { type: Date },
    address: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    doctorInfo: { type: doctorInfoSchema, default: undefined },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, 'doctorInfo.isApproved': 1, 'doctorInfo.specialization': 1 });

// Hash password before saving
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function matchPassword(entered) {
  return bcrypt.compare(entered, this.password);
};

// Never leak the password hash in JSON responses
userSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
module.exports.SPECIALIZATIONS = SPECIALIZATIONS;
