const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const { verifyToken } = require('../middleware/auth');

// All user routes are protected
router.use(verifyToken);

// GET   /api/users/profile   — view profile
router.get('/profile', UserController.getProfile);

// PATCH /api/users/profile   — update name / password
router.patch('/profile', UserController.updateProfile);

module.exports = router;
