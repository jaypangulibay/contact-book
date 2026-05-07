const axios = require('axios');

const DB_URL = 'http://localhost:3001';

const UserModel = {
  // Get all users
  async getAll() {
    const res = await axios.get(`${DB_URL}/users`);
    return res.data;
  },

  // Find user by email
  async findByEmail(email) {
    const res = await axios.get(`${DB_URL}/users?email=${encodeURIComponent(email)}`);
    return res.data[0] || null;
  },

  // Find user by ID
  async findById(id) {
    const res = await axios.get(`${DB_URL}/users/${id}`);
    return res.data;
  },

  // Create a new user
  async create(userData) {
    const res = await axios.post(`${DB_URL}/users`, userData);
    return res.data;
  },

  // Update user by ID
  async update(id, userData) {
    const res = await axios.patch(`${DB_URL}/users/${id}`, userData);
    return res.data;
  },

  // Delete user by ID
  async delete(id) {
    const res = await axios.delete(`${DB_URL}/users/${id}`);
    return res.data;
  }
};

module.exports = UserModel;
