const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

// Recalculate the doctor's average rating whenever reviews change
reviewSchema.statics.updateDoctorRating = async function updateDoctorRating(doctorId) {
  const [stats] = await this.aggregate([
    { $match: { doctor: doctorId } },
    { $group: { _id: '$doctor', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await mongoose.model('User').findByIdAndUpdate(doctorId, {
    'doctorInfo.rating': stats ? Math.round(stats.avg * 10) / 10 : 0,
    'doctorInfo.numReviews': stats ? stats.count : 0,
  });
};

reviewSchema.post('save', async function afterSave() {
  await this.constructor.updateDoctorRating(this.doctor);
});
reviewSchema.post('findOneAndDelete', async function afterDelete(doc) {
  if (doc) await doc.constructor.updateDoctorRating(doc.doctor);
});

module.exports = mongoose.model('Review', reviewSchema);
