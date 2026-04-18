const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  getFeed, createPost, toggleLike, addComment, deletePost, upload
} = require('../controllers/feed.controller');

router.get('/', protect, getFeed);
router.post('/', protect, upload.single('image'), createPost);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/comment', protect, addComment);
router.delete('/:id', protect, deletePost);
router.delete('/:id/comment/:commentId', protect, require('../controllers/feed.controller').deleteComment);

module.exports = router;
