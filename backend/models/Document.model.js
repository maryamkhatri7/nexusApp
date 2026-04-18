const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    fileUrl: { type: String, required: true },
    fileKey: { type: String }, // S3 key
    fileType: { type: String },
    fileSize: { type: Number },
    version: { type: Number, default: 1 },
    status: { type: String, enum: ['draft', 'shared', 'signed', 'archived'], default: 'draft' },
    category: {
      type: String,
      enum: ['pitch_deck', 'term_sheet', 'nda', 'contract', 'financial', 'other'],
      default: 'other',
    },
    signatures: [
      {
        signedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        signatureImage: { type: String },
        signedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
