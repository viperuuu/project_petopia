const mongoose = require('mongoose');

const storeConfigSchema = mongoose.Schema(
  {
    qris_image: {
      type: String,
      required: true,
      default: '/placeholder-qris.png',
    },
  },
  {
    timestamps: true,
  }
);

const StoreConfig = mongoose.model('StoreConfig', storeConfigSchema);
module.exports = StoreConfig;
