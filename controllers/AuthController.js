const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/UserModel');
const { JWT_SECRET } = require('../middleware/auth');

const AuthController = {
  // POST /api/auth/register
  async register(req, res) {
    try {
      const { name, email, password } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required.' });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters.' });
      }

      // Check if email already exists
      const existing = await UserModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({ message: 'Email is already registered.' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const newUser = await UserModel.create({
        name,
        email,
        password: hashedPassword,
        createdAt: new Date().toISOString()
      });

      // Generate JWT
      const token = jwt.sign(
        { id: newUser.id, email: newUser.email, name: newUser.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(201).json({
        message: 'Registration successful.',
        token,
        user: { id: newUser.id, name: newUser.name, email: newUser.email }
      });
    } catch (err) {
      console.error('Register error:', err.message);
      return res.status(500).json({ message: 'Server error during registration.' });
    }
  },

  // POST /api/auth/login
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
      }

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      // Compare password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      // Generate JWT
      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(200).json({
        message: 'Login successful.',
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });
    } catch (err) {
      console.error('Login error:', err.message);
      return res.status(500).json({ message: 'Server error during login.' });
    }
  },

  // GET /api/auth/me  (protected)
  async me(req, res) {
    try {
      const user = await UserModel.findById(req.user.id);
      return res.status(200).json({
        user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
      });
    } catch (err) {
      return res.status(404).json({ message: 'User not found.' });
    }
  }
};

module.exports = AuthController;
