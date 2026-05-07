const express = require('express');
const router = express.Router();
const ContactController = require('../controllers/ContactController');
const { verifyToken } = require('../middleware/auth');

// All contact routes are protected
router.use(verifyToken);

// GET    /api/contacts          — list all (supports ?search=query)
router.get('/', ContactController.getAll);

// GET    /api/contacts/:id      — get one
router.get('/:id', ContactController.getOne);

// POST   /api/contacts          — create
router.post('/', ContactController.create);

// PUT    /api/contacts/:id      — full update
router.put('/:id', ContactController.update);

// DELETE /api/contacts/:id      — delete
router.delete('/:id', ContactController.delete);

module.exports = router;
