const express = require('express');
const router = express.Router();
const { registerUser, updateUserProfile, searchTutors } = require('../controllers/authController');

router.post('/register', registerUser);
router.put('/users/:id/profile', updateUserProfile);
router.get('/users/search', searchTutors);

module.exports = router;