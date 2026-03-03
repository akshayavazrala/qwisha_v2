const Surprise = require('../models/Surprise');

exports.viewSurprise = async (req, res) => {
  try {
    const surprise = await Surprise.findOne({ slug: req.params.slug, isPublic: true });
    if (!surprise) return res.status(404).json({ error: 'Surprise not found or is private' });

    surprise.viewCount += 1;
    await surprise.save();

    // If Claude generated the full HTML, serve it directly as a webpage
    if (surprise.generatedHTML) {
      return res.send(surprise.generatedHTML);
    }

    // Otherwise return JSON for the React-rendered public page
    res.json({ surprise });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
