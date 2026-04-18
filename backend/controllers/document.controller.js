const Document = require('../models/Document.model');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/documents');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '');
    cb(null, `${Date.now()}-${safe}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('File type not allowed. Use: PDF, DOC, DOCX, PNG, JPG'), false);
};

exports.upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const { title, description, category, sharedWith } = req.body;

    // ✅ Correct URL: points to backend port 5000
    const backendUrl = process.env.BACKEND_URL || `http://localhost:5000`;
    const fileUrl = `${backendUrl}/uploads/documents/${req.file.filename}`;

    const doc = await Document.create({
      title: title || req.file.originalname,
      description: description || '',
      category: category || 'other',
      uploadedBy: req.user._id,
      sharedWith: sharedWith ? JSON.parse(sharedWith) : [],
      fileUrl,
      fileKey: req.file.filename,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
    });

    await doc.populate('uploadedBy sharedWith', 'name email avatar');
    res.status(201).json({ success: true, document: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyDocuments = async (req, res) => {
  try {
    const docs = await Document.find({
      $or: [{ uploadedBy: req.user._id }, { sharedWith: req.user._id }],
    }).populate('uploadedBy sharedWith signatures.signedBy', 'name email avatar').sort({ createdAt: -1 });
    res.json({ success: true, documents: docs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.signDocument = async (req, res) => {
  try {
    const { signatureImage } = req.body;
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    const alreadySigned = doc.signatures.some(s => s.signedBy?.toString() === req.user._id.toString());
    if (alreadySigned) return res.status(400).json({ success: false, message: 'Already signed this document' });

    doc.signatures.push({ signedBy: req.user._id, signatureImage, signedAt: new Date() });
    doc.status = 'signed';
    await doc.save();
    await doc.populate('uploadedBy sharedWith signatures.signedBy', 'name email avatar');
    res.json({ success: true, document: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (doc.uploadedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized to delete this document' });

    const filePath = path.join(__dirname, '../uploads/documents', doc.fileKey);
    if (doc.fileKey && fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await doc.deleteOne();
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
