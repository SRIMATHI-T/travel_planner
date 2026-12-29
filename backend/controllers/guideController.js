const GuidePerson = require('../models/GuidePerson');
const GuideInquiry = require('../models/GuideInquiry');

// @desc    Get all travel guides with optional search/filter
// @route   GET /api/guide-persons
// @access  Public
const getAllGuides = async (req, res) => {
  try {
    const { city, language, expertise, search } = req.query;
    const filter = {};

    if (city) {
      filter.$or = [{ primaryCity: new RegExp(city, 'i') }, { destinationsCovered: new RegExp(city, 'i') }];
    }
    if (language) {
      filter.languages = new RegExp(language, 'i');
    }
    if (expertise) {
      filter.expertise = new RegExp(expertise, 'i');
    }
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { name: regex },
        { title: regex },
        { primaryCity: regex },
        { bio: regex },
        { expertise: regex },
        { destinationsCovered: regex },
      ];
    }

    const guides = await GuidePerson.find(filter).sort({ rating: -1, experienceYears: -1 });

    return res.status(200).json({
      success: true,
      count: guides.length,
      guides,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single guide details
// @route   GET /api/guide-persons/:id
// @access  Public
const getGuideById = async (req, res) => {
  try {
    const guide = await GuidePerson.findById(req.params.id);
    if (!guide) {
      return res.status(404).json({ success: false, message: 'Travel guide not found' });
    }

    return res.status(200).json({
      success: true,
      guide,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send inquiry to private travel guide (Authenticated Only)
// @route   POST /api/guide-persons/:id/inquire
// @access  Private (Traveler)
const submitGuideInquiry = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to inquire with a private travel guide.',
      });
    }

    const guide = await GuidePerson.findById(req.params.id);
    if (!guide) {
      return res.status(404).json({ success: false, message: 'Travel guide not found.' });
    }

    const { message, travelDates } = req.body;
    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide itinerary goals or travel dates for your inquiry.',
      });
    }

    const inquiry = await GuideInquiry.create({
      user: req.user.id,
      guide: guide._id,
      message: message.trim(),
      travelDates: travelDates || '',
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      message: `Inquiry successfully delivered to ${guide.name}. You will be contacted shortly.`,
      inquiry,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get inquiries sent by logged-in user
// @route   GET /api/guide-persons/my/inquiries
// @access  Private (Traveler)
const getUserInquiries = async (req, res) => {
  try {
    const inquiries = await GuideInquiry.find({ user: req.user.id })
      .populate('guide', 'name title primaryCity avatar dailyRate')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: inquiries.length,
      inquiries,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllGuides,
  getGuideById,
  submitGuideInquiry,
  getUserInquiries,
};
