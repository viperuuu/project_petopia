const Adoption = require('../models/Adoption');

// @desc    Fetch all adoption pets
// @route   GET /api/adoptions
// @access  Public
const getAdoptions = async (req, res) => {
  try {
    const adoptions = await Adoption.find({}).populate('user', 'name email whatsappLink phone');
    res.json(adoptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new adoption pet
// @route   POST /api/adoptions
// @access  Private
const createAdoption = async (req, res) => {
  try {
    const { name, species, age, gender, health_status, image, description, status } = req.body;

    const adoption = new Adoption({
      user: req.user._id,
      name,
      species,
      age,
      gender,
      health_status,
      image: image || '/placeholder-pet.png',
      description,
      status: status || 'Available',
    });

    const createdAdoption = await adoption.save();
    res.status(201).json(createdAdoption);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an adoption pet
// @route   DELETE /api/adoptions/:id
// @access  Private
const deleteAdoption = async (req, res) => {
  try {
    const adoption = await Adoption.findById(req.params.id);

    if (adoption) {
      if (adoption.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(401).json({ message: 'Not authorized to delete this pet' });
      }

      await adoption.deleteOne();
      res.json({ message: 'Adoption pet removed' });
    } else {
      res.status(404).json({ message: 'Pet not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an adoption pet
// @route   PUT /api/adoptions/:id
// @access  Private
const updateAdoption = async (req, res) => {
  try {
    const { name, species, age, gender, health_status, image, description, status } = req.body;

    const adoption = await Adoption.findById(req.params.id);

    if (adoption) {
      if (adoption.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(401).json({ message: 'Not authorized to update this pet' });
      }

      adoption.name = name || adoption.name;
      adoption.species = species || adoption.species;
      adoption.age = age || adoption.age;
      adoption.gender = gender || adoption.gender;
      adoption.health_status = health_status || adoption.health_status;
      adoption.image = image || adoption.image;
      adoption.description = description || adoption.description;
      adoption.status = status || adoption.status;

      const updatedAdoption = await adoption.save();
      res.json(updatedAdoption);
    } else {
      res.status(404).json({ message: 'Pet not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAdoptions,
  createAdoption,
  deleteAdoption,
  updateAdoption,
};
