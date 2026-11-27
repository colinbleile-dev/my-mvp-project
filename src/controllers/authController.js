const UserModel = require('../models/userModel');

// SSCB-5 & SSCB-4: Register with .edu email and assign verified student badge
const registerUser = (req, res) => {
  const { email, name, bio, skills, hourlyRate, openToSkillSwap } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required.' });
  if (!email.toLowerCase().endsWith('.edu')) {
    return res.status(400).json({
      error: 'Invalid email. Only .edu institutional emails are allowed for verification.'
    });
  }
  if (UserModel.findByEmail(email)) {
    return res.status(400).json({ error: 'Email is already registered.' });
  }

  const user = UserModel.create({ email, name, bio, skills, hourlyRate, openToSkillSwap });
  return res.status(201).json({
    message: 'User registered and verified successfully!',
    user
  });
};

// SSCB-9: Edit service provider bio, skills offered, and rate/swap terms
const updateUserProfile = (req, res) => {
  const { id } = req.params;
  const { bio, skills, hourlyRate, openToSkillSwap } = req.body;

  const existing = UserModel.findById(id);
  if (!existing) return res.status(404).json({ error: 'User not found.' });

  if (skills !== undefined && !Array.isArray(skills)) {
    return res.status(400).json({ error: 'Skills must be an array of strings.' });
  }

  const updatedUser = UserModel.updateProfile(id, {
    ...(bio !== undefined && { bio }),
    ...(skills !== undefined && { skills }),
    ...(hourlyRate !== undefined && { hourlyRate: Number(hourlyRate) }),
    ...(openToSkillSwap !== undefined && { openToSkillSwap: Boolean(openToSkillSwap) })
  });

  return res.status(200).json({
    message: 'Profile updated successfully.',
    user: updatedUser
  });
};

// SSCB-10: Search tutors by specific skill keyword
const searchTutors = (req, res) => {
  const { skill } = req.query;
  const results = UserModel.searchBySkill(skill);
  return res.status(200).json({ count: results.length, tutors: results });
};

module.exports = { registerUser, updateUserProfile, searchTutors };