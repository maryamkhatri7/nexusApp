const Meeting = require('../models/Meeting.model');

// @route POST /api/meetings
exports.scheduleMeeting = async (req, res) => {
  try {
    // Verification gate — only verified users can schedule
    if (!req.user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email address before scheduling meetings.',
      });
    }

    const { title, description, participantId, scheduledAt, duration } = req.body;

    // Conflict detection — check if organizer or participant is busy
    const start = new Date(scheduledAt);
    const end = new Date(start.getTime() + (duration || 60) * 60000);

    const conflict = await Meeting.findOne({
      status: { $in: ['pending', 'accepted'] },
      $or: [{ organizer: req.user._id }, { participant: participantId }],
      scheduledAt: { $lt: end },
      $expr: {
        $gt: [
          { $add: ['$scheduledAt', { $multiply: ['$duration', 60000] }] },
          start.getTime(),
        ],
      },
    });

    if (conflict)
      return res.status(409).json({ success: false, message: 'Time slot conflict detected' });

    const meeting = await Meeting.create({
      title,
      description,
      organizer: req.user._id,
      participant: participantId,
      scheduledAt: start,
      duration: duration || 60,
    });

    await meeting.populate(['organizer', 'participant'], 'name email avatar role');
    res.status(201).json({ success: true, meeting });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/meetings
exports.getMyMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({
      $or: [{ organizer: req.user._id }, { participant: req.user._id }],
    })
      .populate('organizer participant', 'name email avatar role')
      .sort({ scheduledAt: 1 });

    res.json({ success: true, meetings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/meetings/:id/status
exports.updateMeetingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ success: false, message: 'Meeting not found' });

    // Only participant can accept/reject
    if (status !== 'cancelled' && meeting.participant.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    meeting.status = status;
    await meeting.save();
    await meeting.populate('organizer participant', 'name email avatar role');

    res.json({ success: true, meeting });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route DELETE /api/meetings/:id
exports.deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ success: false, message: 'Meeting not found' });
    if (meeting.organizer.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    await meeting.deleteOne();
    res.json({ success: true, message: 'Meeting deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
