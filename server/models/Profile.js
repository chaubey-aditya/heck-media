/* Optional MongoDB mirror of a Heck Media profile.
 * Supabase stays the primary DB for profiles. This model is only used when
 * MONGODB_URI is set and the app connects to MongoDB.
 */
const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['influencer', 'business'],
      required: true
    },
    handle: {
      type: String,
      trim: true,
      default: ''
    },
    niche: {
      type: String,
      trim: true,
      default: ''
    },
    businessType: {
      type: String,
      trim: true,
      default: ''
    },
    city: {
      type: String,
      trim: true,
      default: ''
    },
    reportStatus: {
      type: String,
      enum: ['new', 'waiting_screenshots'],
      default: 'new'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);
