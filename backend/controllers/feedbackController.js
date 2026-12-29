const Feedback = require('../models/Feedback');

// @desc    Submit new feedback / review
// @route   POST /api/feedback
// @access  Private
const createFeedback = async (req, res) => {
  try {
    const {
      targetType = 'destination',
      destinationId,
      hotelId,
      overallRating,
      aspectRatings,
      title,
      comment,
      tripType = 'Couples',
    } = req.body;

    if (!overallRating || !title || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Please provide overall rating, review title, and detailed comment.',
      });
    }

    if (!destinationId && !hotelId) {
      return res.status(400).json({
        success: false,
        message: 'Please specify either a destination or hotel for this review.',
      });
    }

    const feedback = new Feedback({
      user: req.user._id,
      targetType,
      destination: destinationId || undefined,
      hotel: hotelId || undefined,
      overallRating: Number(overallRating),
      aspectRatings: {
        cleanliness: aspectRatings?.cleanliness || 5,
        location: aspectRatings?.location || 5,
        value: aspectRatings?.value || 5,
        service: aspectRatings?.service || 5,
        amenities: aspectRatings?.amenities || 5,
      },
      title,
      comment,
      tripType,
      isApproved: true, // Default approved; can be moderated by admin
    });

    await feedback.save();
    const populated = await Feedback.findById(feedback._id).populate('user', 'name avatar city country');

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted successfully.',
      feedback: populated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get approved public reviews for a destination or hotel
// @route   GET /api/feedback/public
// @access  Public
const getPublicFeedback = async (req, res) => {
  try {
    const { destinationId, hotelId, page = 1, limit = 10 } = req.query;

    const filter = { isApproved: true };
    if (destinationId) filter.destination = destinationId;
    if (hotelId) filter.hotel = hotelId;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Feedback.countDocuments(filter);

    const reviews = await Feedback.find(filter)
      .populate('user', 'name avatar city country')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Calculate aspect averages
    let aspectAverages = {
      cleanliness: 0,
      location: 0,
      value: 0,
      service: 0,
      amenities: 0,
    };

    if (reviews.length > 0) {
      reviews.forEach((r) => {
        aspectAverages.cleanliness += r.aspectRatings?.cleanliness || 5;
        aspectAverages.location += r.aspectRatings?.location || 5;
        aspectAverages.value += r.aspectRatings?.value || 5;
        aspectAverages.service += r.aspectRatings?.service || 5;
        aspectAverages.amenities += r.aspectRatings?.amenities || 5;
      });
      Object.keys(aspectAverages).forEach((k) => {
        aspectAverages[k] = Number((aspectAverages[k] / reviews.length).toFixed(1));
      });
    }

    return res.status(200).json({
      success: true,
      total,
      aspectAverages,
      reviews,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's personal submitted reviews
// @route   GET /api/feedback/my
// @access  Private
const getMyFeedback = async (req, res) => {
  try {
    const reviews = await Feedback.find({ user: req.user._id })
      .populate('destination', 'title city coverImage')
      .populate('hotel', 'name city images')
      .sort({ createdAt: -1 });

    // Attach canModify flag (within 24 hours)
    const formatted = reviews.map((r) => {
      const obj = r.toObject();
      obj.canModify = r.canModify();
      return obj;
    });

    return res.status(200).json({
      success: true,
      count: formatted.length,
      reviews: formatted,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Edit feedback (within 24 hours only)
// @route   PUT /api/feedback/:id
// @access  Private
const updateFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { overallRating, aspectRatings, title, comment, tripType } = req.body;

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    // Check ownership
    if (feedback.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to edit this review.' });
    }

    // Check 24-hour window
    if (!feedback.canModify() && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be edited within 24 hours of original submission.',
      });
    }

    if (overallRating) feedback.overallRating = Number(overallRating);
    if (aspectRatings) {
      feedback.aspectRatings = {
        cleanliness: aspectRatings.cleanliness || feedback.aspectRatings.cleanliness,
        location: aspectRatings.location || feedback.aspectRatings.location,
        value: aspectRatings.value || feedback.aspectRatings.value,
        service: aspectRatings.service || feedback.aspectRatings.service,
        amenities: aspectRatings.amenities || feedback.aspectRatings.amenities,
      };
    }
    if (title) feedback.title = title;
    if (comment) feedback.comment = comment;
    if (tripType) feedback.tripType = tripType;

    await feedback.save();

    return res.status(200).json({
      success: true,
      message: 'Your review has been updated successfully.',
      feedback,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete feedback (within 24 hours only)
// @route   DELETE /api/feedback/:id
// @access  Private
const deleteFeedback = async (req, res) => {
  try {
    const { id } = req.params;

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    // Check ownership
    if (feedback.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this review.' });
    }

    // Check 24-hour window
    if (!feedback.canModify() && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be deleted within 24 hours of submission.',
      });
    }

    await Feedback.deleteOne({ _id: feedback._id });

    return res.status(200).json({
      success: true,
      message: 'Review successfully deleted.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createFeedback,
  getPublicFeedback,
  getMyFeedback,
  updateFeedback,
  deleteFeedback,
};
