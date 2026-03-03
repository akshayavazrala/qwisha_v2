const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  url: String,
  caption: String,
  order: Number
});

const surpriseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slug: { type: String, unique: true, required: true },
  title: { type: String, required: true },
  recipientName: { type: String, required: true },
  occasion: { type: String, default: 'Birthday' },
  letter: { type: String, required: true },
  photos: [photoSchema],
  template: {
    id: { type: String, default: 'template1' },
    primaryColor: String,
    secondaryColor: String,
    bgColor: String,
    fontFamily: String,
    accentColor: String
  },
  effects: {
    balloons: { type: Boolean, default: false },
    confetti: { type: Boolean, default: false },
    sparkles: { type: Boolean, default: false },
    fireworks: { type: Boolean, default: false },
    cake: { type: Boolean, default: false },
    hearts: { type: Boolean, default: false },
    stars: { type: Boolean, default: false },
    snow: { type: Boolean, default: false }
  },
  customStyles: {
    letterFontSize: { type: String, default: '16px' },
    letterFontFamily: String,
    titleFontSize: { type: String, default: '2.5rem' },
    headerImage: String
  },
  music: { type: String, default: '' },
  generatedHTML: { type: String, default: '' },
  chatHistory: { type: Array, default: [] },
  generatedBy: { type: String, default: 'manual' },
  isPublic: { type: Boolean, default: true },
  viewCount: { type: Number, default: 0 },
  qrCode: { type: String, default: '' },
  shareUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

surpriseSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Surprise', surpriseSchema);
