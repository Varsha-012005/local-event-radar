const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, minlength: 3 },
  date: {
    type: Date,
    required: true,
    validate: {
      validator: v => v > new Date(),
      message: 'Event date must be in the future'
    }
  },
  location: { type: String, required: true },
  category: {
    type: String,
    enum: ['workshop', 'meetup', 'class', 'other'],
    default: 'other'
  },
  capacity: { type: Number, required: true, min: 1 },
  description: { type: String },
  attendees: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
