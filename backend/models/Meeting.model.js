const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    participant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scheduledAt: { type: Date, required: true },
    duration: { type: Number, default: 60 }, // minutes
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    roomId: { type: String, unique: true },
    meetingLink: { type: String },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

// Auto-generate roomId
meetingSchema.pre('save', function (next) {
  if (!this.roomId) {
    this.roomId = `nexus-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.meetingLink = `/video/${this.roomId}`;
  }
  next();
});

module.exports = mongoose.model('Meeting', meetingSchema);
