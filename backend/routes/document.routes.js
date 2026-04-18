const express = require('express');
const router = express.Router();
const {
  upload,
  uploadDocument,
  getMyDocuments,
  signDocument,
  deleteDocument,
} = require('../controllers/document.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/', protect, upload.single('file'), uploadDocument);
router.get('/', protect, getMyDocuments);
router.post('/:id/sign', protect, signDocument);
router.delete('/:id', protect, deleteDocument);

module.exports = router;
