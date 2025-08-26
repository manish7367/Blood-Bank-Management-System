const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET all donors with search, filter, pagination
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, search, page = 1, limit = 10 } = req.query;

    const query = { role: 'donor' };

    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const donors = await User.find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);
    const totalPages = Math.max(1, Math.ceil(total / parseInt(limit)));

    res.status(200).json({ donors, totalPages });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching donors', error });
  }
});

// DELETE a donor
router.delete('/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Donor deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting donor', error });
  }
});

module.exports = router;