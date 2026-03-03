const Surprise = require('../models/Surprise');
const QRCode = require('qrcode');
const { nanoid } = require('nanoid');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

exports.createSurprise = async (req, res) => {
  try {
    const slug = nanoid(10);
    const shareUrl = `${BASE_URL}/s/${slug}`;

    // Generate QR code
    const qrCode = await QRCode.toDataURL(shareUrl, {
      width: 400,
      margin: 2,
      color: { dark: '#1a1a2e', light: '#ffffff' }
    });

    const surprise = new Surprise({
      ...req.body,
      userId: req.user._id,
      slug,
      shareUrl,
      qrCode
    });

    await surprise.save();
    res.status(201).json({ surprise, message: 'Surprise created! 🎊' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateSurprise = async (req, res) => {
  try {
    const surprise = await Surprise.findOne({ _id: req.params.id, userId: req.user._id });
    if (!surprise) return res.status(404).json({ error: 'Surprise not found' });

    Object.assign(surprise, req.body);
    await surprise.save();
    res.json({ surprise, message: 'Surprise updated! ✨' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMySurprises = async (req, res) => {
  try {
    const surprises = await Surprise.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ surprises });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSurpriseById = async (req, res) => {
  try {
    const surprise = await Surprise.findOne({ _id: req.params.id, userId: req.user._id });
    if (!surprise) return res.status(404).json({ error: 'Surprise not found' });
    res.json({ surprise });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteSurprise = async (req, res) => {
  try {
    await Surprise.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Surprise deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.regenerateQR = async (req, res) => {
  try {
    const surprise = await Surprise.findOne({ _id: req.params.id, userId: req.user._id });
    if (!surprise) return res.status(404).json({ error: 'Surprise not found' });

    const qrCode = await QRCode.toDataURL(surprise.shareUrl, {
      width: 400,
      margin: 2,
      color: { dark: '#1a1a2e', light: '#ffffff' }
    });

    surprise.qrCode = qrCode;
    await surprise.save();
    res.json({ qrCode, shareUrl: surprise.shareUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
