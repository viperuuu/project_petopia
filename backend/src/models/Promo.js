const mongoose = require('mongoose');

const promoSchema = mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    discount_percent: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    valid_until: {
      type: Date,
      required: true,
    },
    is_active: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Promo = mongoose.model('Promo', promoSchema);
module.exports = Promo;
