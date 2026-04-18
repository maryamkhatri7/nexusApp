const express = require('express');
const router = express.Router();
const {
  scheduleMeeting,
  getMyMeetings,
  updateMeetingStatus,
  deleteMeeting,
} = require('../controllers/meeting.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/', protect, scheduleMeeting);
router.get('/', protect, getMyMeetings);
router.put('/:id/status', protect, updateMeetingStatus);
router.delete('/:id', protect, deleteMeeting);

module.exports = router;
