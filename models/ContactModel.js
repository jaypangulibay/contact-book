const axios = require('axios');

const DB_URL = 'http://localhost:3001';

const ContactModel = {
  // Get all contacts belonging to a specific user
  async getAllByUser(userId) {
    const res = await axios.get(`${DB_URL}/contacts?userId=${userId}`);
    return res.data;
  },

  // Get a single contact by ID
  async findById(id) {
    const res = await axios.get(`${DB_URL}/contacts/${id}`);
    return res.data;
  },

  // Search contacts by name or phone for a specific user
  async search(userId, query) {
    const res = await axios.get(`${DB_URL}/contacts?userId=${userId}`);
    const q = query.toLowerCase();
    return res.data.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q))
    );
  },

  // Create a new contact
  async create(contactData) {
    const res = await axios.post(`${DB_URL}/contacts`, contactData);
    return res.data;
  },

  // Update a contact by ID
  async update(id, contactData) {
    const res = await axios.patch(`${DB_URL}/contacts/${id}`, contactData);
    return res.data;
  },

  // Delete a contact by ID
  async delete(id) {
    const res = await axios.delete(`${DB_URL}/contacts/${id}`);
    return res.data;
  }
};

module.exports = ContactModel;
