const ContactModel = require('../models/ContactModel');

const ContactController = {
  // GET /api/contacts  — list all contacts for the logged-in user
  async getAll(req, res) {
    try {
      const { search } = req.query;
      let contacts;

      if (search && search.trim()) {
        contacts = await ContactModel.search(req.user.id, search.trim());
      } else {
        contacts = await ContactModel.getAllByUser(req.user.id);
      }

      return res.status(200).json({ contacts });
    } catch (err) {
      console.error('GetAll contacts error:', err.message);
      return res.status(500).json({ message: 'Failed to retrieve contacts.' });
    }
  },

  // GET /api/contacts/:id  — get a single contact
  async getOne(req, res) {
    try {
      const contact = await ContactModel.findById(req.params.id);

      if (!contact) {
        return res.status(404).json({ message: 'Contact not found.' });
      }

      // Ownership check
      if (String(contact.userId) !== String(req.user.id)) {
        return res.status(403).json({ message: 'Access denied.' });
      }

      return res.status(200).json({ contact });
    } catch (err) {
      return res.status(404).json({ message: 'Contact not found.' });
    }
  },

  // POST /api/contacts  — create a new contact
  async create(req, res) {
    try {
      const { name, phone, email, address, notes } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({ message: 'Contact name is required.' });
      }

      const newContact = await ContactModel.create({
        userId: req.user.id,
        name: name.trim(),
        phone: phone ? phone.trim() : '',
        email: email ? email.trim() : '',
        address: address ? address.trim() : '',
        notes: notes ? notes.trim() : '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      return res.status(201).json({ message: 'Contact created.', contact: newContact });
    } catch (err) {
      console.error('Create contact error:', err.message);
      return res.status(500).json({ message: 'Failed to create contact.' });
    }
  },

  // PUT /api/contacts/:id  — full update
  async update(req, res) {
    try {
      const existing = await ContactModel.findById(req.params.id);

      if (!existing) {
        return res.status(404).json({ message: 'Contact not found.' });
      }

      if (String(existing.userId) !== String(req.user.id)) {
        return res.status(403).json({ message: 'Access denied.' });
      }

      const { name, phone, email, address, notes } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({ message: 'Contact name is required.' });
      }

      const updated = await ContactModel.update(req.params.id, {
        name: name.trim(),
        phone: phone ? phone.trim() : '',
        email: email ? email.trim() : '',
        address: address ? address.trim() : '',
        notes: notes ? notes.trim() : '',
        updatedAt: new Date().toISOString()
      });

      return res.status(200).json({ message: 'Contact updated.', contact: updated });
    } catch (err) {
      console.error('Update contact error:', err.message);
      return res.status(500).json({ message: 'Failed to update contact.' });
    }
  },

  // DELETE /api/contacts/:id  — delete a contact
  async delete(req, res) {
    try {
      const existing = await ContactModel.findById(req.params.id);

      if (!existing) {
        return res.status(404).json({ message: 'Contact not found.' });
      }

      if (String(existing.userId) !== String(req.user.id)) {
        return res.status(403).json({ message: 'Access denied.' });
      }

      await ContactModel.delete(req.params.id);
      return res.status(200).json({ message: 'Contact deleted.' });
    } catch (err) {
      console.error('Delete contact error:', err.message);
      return res.status(500).json({ message: 'Failed to delete contact.' });
    }
  }
};

module.exports = ContactController;
