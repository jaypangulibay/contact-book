const bcrypt = require('bcryptjs');
const UserModel = require('../models/UserModel');

const UserController = {
  // GET /api/users/profile  — view own profile
  async getProfile(req, res) {
    try {
      const user = await UserModel.findById(req.user.id);
      return res.status(200).json({
        user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
      });
    } catch (err) {
      return res.status(404).json({ message: 'User not found.' });
    }
  },

  // PATCH /api/users/profile  — update name or password
  async updateProfile(req, res) {
    try {
      const { name, currentPassword, newPassword } = req.body;
      const user = await UserModel.findById(req.user.id);

      const updates = {};

      if (name && name.trim()) {
        updates.name = name.trim();
      }

      // Password change flow
      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ message: 'Current password is required to set a new password.' });
        }
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
          return res.status(401).json({ message: 'Current password is incorrect.' });
        }
        if (newPassword.length < 6) {
          return res.status(400).json({ message: 'New password must be at least 6 characters.' });
        }
        updates.password = await bcrypt.hash(newPassword, 10);
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: 'No valid fields to update.' });
      }

      const updated = await UserModel.update(req.user.id, updates);
      return res.status(200).json({
        message: 'Profile updated.',
        user: { id: updated.id, name: updated.name, email: updated.email }
      });
    } catch (err) {
      console.error('Update profile error:', err.message);
      return res.status(500).json({ message: 'Failed to update profile.' });
    }
  }
};

module.exports = UserController;
