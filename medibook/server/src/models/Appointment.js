const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: { type: String, unique: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    timeSlot: { type: String, required: true }, // HH:mm
    reason: { type: String, trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rejected'],
      default: 'pending',
    },
    fees: { type: Number, default: 0 },
    prescription: { type: String, trim: true, maxlength: 2000 },
    doctorNotes: { type: String, trim: true, maxlength: 1000 },
    cancelledBy: { type: String, enum: ['patient', 'doctor', 'admin', null], default: null },
    isReviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// A doctor cannot have two active bookings in the same slot.
// Partial index ignores cancelled/rejected appointments so the slot can be rebooked.
appointmentSchema.index(
  { doctor: 1, date: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['pending', 'confirmed', 'completed'] } } }
);

// Atomic counter so every appointment gets a readable id such as APT-1001
const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } });
const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

appointmentSchema.pre('save', async function setReadableId(next) {
  if (this.appointmentId) return next();
  const counter = await Counter.findByIdAndUpdate(
    'appointment',
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  this.appointmentId = `APT-${1000 + counter.seq}`;
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);
