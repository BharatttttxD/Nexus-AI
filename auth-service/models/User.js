const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    name: {
      type: String,
      default: 'Nexus User'
    },
    avatar: {
      type: String,
      default: ''
    },
    plan: {
      type: String,
      enum: ['free', 'pro'],
      default: 'free'
    },
    creditsRemaining: {
      type: Number,
      default: 50
    },
    isGuest: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', UserSchema);
