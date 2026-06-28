const Promo = require('../models/Promo');

// @desc    Fetch all promos
// @route   GET /api/promos
// @access  Public
const getPromos = async (req, res) => {
  try {
    const promos = await Promo.find({});
    res.json(promos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new promo
// @route   POST /api/promos
// @access  Private/Admin
const createPromo = async (req, res) => {
  try {
    const { code, description, discount_percent, valid_until, is_active, image } = req.body;

    const promo = new Promo({
      code,
      description,
      discount_percent,
      valid_until,
      is_active,
      image,
    });

    const createdPromo = await promo.save();
    res.status(201).json(createdPromo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a promo
// @route   DELETE /api/promos/:id
// @access  Private/Admin
const deletePromo = async (req, res) => {
  try {
    const promo = await Promo.findById(req.params.id);

    if (promo) {
      await promo.deleteOne();
      res.json({ message: 'Promo removed' });
    } else {
      res.status(404).json({ message: 'Promo not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a promo
// @route   PUT /api/promos/:id
// @access  Private/Admin
const updatePromo = async (req, res) => {
  try {
    const { code, description, discount_percent, valid_until, is_active, image } = req.body;

    const promo = await Promo.findById(req.params.id);

    if (promo) {
      promo.code = code || promo.code;
      promo.description = description || promo.description;
      promo.discount_percent = discount_percent || promo.discount_percent;
      promo.valid_until = valid_until || promo.valid_until;
      promo.is_active = is_active !== undefined ? is_active : promo.is_active;
      promo.image = image || promo.image;

      const updatedPromo = await promo.save();
      res.json(updatedPromo);
    } else {
      res.status(404).json({ message: 'Promo not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPromos,
  createPromo,
  deletePromo,
  updatePromo,
};
