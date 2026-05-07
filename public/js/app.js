/**
 * app.js — Main frontend application logic.
 * Handles UI state, events, and calls api.js for all data operations.
 */

// ── State ─────────────────────────────────────────────────────────────────────
let currentUser = null;
let contacts = [];
let editingContactId = null;
let deletingContactId = null;
let searchTimeout = null;

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('cb_token');
  if (token) {
    initApp();
  } else {
    showAuthSection();
  }
});

async function initApp() {
  try {
    const data = await apiGetMe();
    currentUser = data.user;
    showAppSection();
    loadContacts();
  } catch {
    // Token invalid or expired
    localStorage.removeItem('cb_token');
    showAuthSection();
  }
}

// ── Auth Section ──────────────────────────────────────────────────────────────
function showAuthSection() {
  document.getElementById('auth-section').classList.remove('hidden');
  document.getElementById('app-section').classList.add('hidden');
}

function showAppSection() {
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('app-section').classList.remove('hidden');
  updateSidebarUser();
  updateProfileView();
}

function showTab(tab) {
  const loginForm    = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabLogin     = document.getElementById('tab-login');
  const tabRegister  = document.getElementById('tab-register');

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
  } else {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
  }
  clearAuthErrors();
}

function clearAuthErrors() {
  setError('login-error', '');
  setError('register-error', '');
}

async function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn      = document.getElementById('login-btn');

  setLoading(btn, true);
  setError('login-error', '');

  try {
    const data = await apiLogin(email, password);
    localStorage.setItem('cb_token', data.token);
    currentUser = data.user;
    showAppSection();
    loadContacts();
    showToast('Welcome back, ' + data.user.name + '!', 'success');
  } catch (err) {
    setError('login-error', err.message);
  } finally {
    setLoading(btn, false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const btn      = document.getElementById('register-btn');

  setLoading(btn, true);
  setError('register-error', '');

  try {
    const data = await apiRegister(name, email, password);
    localStorage.setItem('cb_token', data.token);
    currentUser = data.user;
    showAppSection();
    loadContacts();
    showToast('Account created! Welcome, ' + data.user.name + '!', 'success');
  } catch (err) {
    setError('register-error', err.message);
  } finally {
    setLoading(btn, false);
  }
}

function handleLogout() {
  localStorage.removeItem('cb_token');
  currentUser = null;
  contacts = [];
  document.getElementById('login-form').reset();
  document.getElementById('register-form').reset();
  showAuthSection();
  showTab('login');
  showToast('Logged out successfully.');
}

// ── Navigation ────────────────────────────────────────────────────────────────
function showView(viewName) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  document.getElementById(`view-${viewName}`).classList.add('active');
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => {
    if (btn.textContent.toLowerCase().includes(viewName)) {
      btn.classList.add('active');
    }
  });

  if (viewName === 'profile') updateProfileView();
}

// ── Sidebar & Profile ─────────────────────────────────────────────────────────
function updateSidebarUser() {
  if (!currentUser) return;
  document.getElementById('sidebar-name').textContent  = currentUser.name;
  document.getElementById('sidebar-email').textContent = currentUser.email;
  document.getElementById('sidebar-avatar').textContent = currentUser.name.charAt(0).toUpperCase();
}

function updateProfileView() {
  if (!currentUser) return;
  document.getElementById('profile-name').textContent  = currentUser.name;
  document.getElementById('profile-email').textContent = currentUser.email;
  document.getElementById('profile-avatar').textContent = currentUser.name.charAt(0).toUpperCase();
  document.getElementById('profile-name-input').value  = currentUser.name;

  if (currentUser.createdAt) {
    const d = new Date(currentUser.createdAt);
    document.getElementById('profile-since').textContent =
      'Member since ' + d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
}

async function handleUpdateProfile(e) {
  e.preventDefault();
  const name            = document.getElementById('profile-name-input').value.trim();
  const currentPassword = document.getElementById('current-password').value;
  const newPassword     = document.getElementById('new-password').value;

  setError('profile-error', '');
  setSuccess('profile-success', '');

  const payload = {};
  if (name) payload.name = name;
  if (newPassword) {
    payload.currentPassword = currentPassword;
    payload.newPassword = newPassword;
  }

  if (Object.keys(payload).length === 0) {
    setError('profile-error', 'Please enter something to update.');
    return;
  }

  try {
    const data = await apiUpdateProfile(payload);
    currentUser = { ...currentUser, ...data.user };
    localStorage.setItem('cb_user', JSON.stringify(currentUser));
    updateSidebarUser();
    updateProfileView();
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    setSuccess('profile-success', 'Profile updated successfully.');
    showToast('Profile updated!', 'success');
  } catch (err) {
    setError('profile-error', err.message);
  }
}

// ── Contacts ──────────────────────────────────────────────────────────────────
async function loadContacts(search = '') {
  try {
    const data = await apiGetContacts(search);
    contacts = data.contacts;
    renderContacts(contacts);
  } catch (err) {
    showToast('Failed to load contacts.', 'error');
  }
}

function renderContacts(list) {
  const container  = document.getElementById('contact-list');
  const emptyState = document.getElementById('empty-state');
  const countEl    = document.getElementById('contact-count');

  countEl.textContent = `${list.length} contact${list.length !== 1 ? 's' : ''}`;

  // Remove existing cards (keep empty-state element)
  container.querySelectorAll('.contact-card').forEach(c => c.remove());

  if (list.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  // Sort alphabetically
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name));

  sorted.forEach(contact => {
    const card = createContactCard(contact);
    container.appendChild(card);
  });
}

function createContactCard(contact) {
  const card = document.createElement('div');
  card.className = 'contact-card';
  card.dataset.id = contact.id;

  const initial = contact.name.charAt(0).toUpperCase();

  card.innerHTML = `
    <div class="contact-avatar">${initial}</div>
    <div class="contact-body">
      <div class="contact-name">${escapeHtml(contact.name)}</div>
      ${contact.phone ? `<div class="contact-detail"><span class="contact-detail-icon">📞</span>${escapeHtml(contact.phone)}</div>` : ''}
      ${contact.email ? `<div class="contact-detail"><span class="contact-detail-icon">✉️</span>${escapeHtml(contact.email)}</div>` : ''}
      ${contact.address ? `<div class="contact-detail"><span class="contact-detail-icon">📍</span>${escapeHtml(contact.address)}</div>` : ''}
    </div>
    <div class="contact-actions">
      <button class="btn-icon btn-edit" title="Edit" onclick="openModal('edit', '${contact.id}')">✏️</button>
      <button class="btn-icon btn-delete" title="Delete" onclick="openDeleteModal('${contact.id}', '${escapeHtml(contact.name)}')">🗑️</button>
    </div>
  `;
  return card;
}

// ── Search ────────────────────────────────────────────────────────────────────
function handleSearch(value) {
  const clearBtn = document.getElementById('search-clear');
  clearBtn.classList.toggle('hidden', !value);

  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    loadContacts(value.trim());
  }, 300);
}

function clearSearch() {
  document.getElementById('search-input').value = '';
  document.getElementById('search-clear').classList.add('hidden');
  loadContacts();
}

// ── Contact Modal ─────────────────────────────────────────────────────────────
function openModal(mode, contactId = null) {
  editingContactId = null;
  const modal     = document.getElementById('contact-modal');
  const title     = document.getElementById('modal-title');
  const submitBtn = document.getElementById('modal-submit-btn');

  document.getElementById('contact-form').reset();
  setError('modal-error', '');

  if (mode === 'edit' && contactId) {
    const contact = contacts.find(c => String(c.id) === String(contactId));
    if (!contact) return;

    editingContactId = contactId;
    title.textContent = 'Edit Contact';
    submitBtn.textContent = 'Save Changes';

    document.getElementById('c-name').value    = contact.name    || '';
    document.getElementById('c-phone').value   = contact.phone   || '';
    document.getElementById('c-email').value   = contact.email   || '';
    document.getElementById('c-address').value = contact.address || '';
    document.getElementById('c-notes').value   = contact.notes   || '';
  } else {
    title.textContent = 'Add Contact';
    submitBtn.textContent = 'Save Contact';
  }

  modal.classList.remove('hidden');
}

function closeModal() {
  document.getElementById('contact-modal').classList.add('hidden');
  editingContactId = null;
}

function closeModalOnOverlay(e) {
  if (e.target === document.getElementById('contact-modal')) closeModal();
}

async function handleContactSubmit(e) {
  e.preventDefault();
  setError('modal-error', '');

  const payload = {
    name:    document.getElementById('c-name').value.trim(),
    phone:   document.getElementById('c-phone').value.trim(),
    email:   document.getElementById('c-email').value.trim(),
    address: document.getElementById('c-address').value.trim(),
    notes:   document.getElementById('c-notes').value.trim()
  };

  try {
    if (editingContactId) {
      await apiUpdateContact(editingContactId, payload);
      showToast('Contact updated!', 'success');
    } else {
      await apiCreateContact(payload);
      showToast('Contact added!', 'success');
    }
    closeModal();
    loadContacts(document.getElementById('search-input').value.trim());
  } catch (err) {
    setError('modal-error', err.message);
  }
}

// ── Delete Modal ──────────────────────────────────────────────────────────────
function openDeleteModal(contactId, contactName) {
  deletingContactId = contactId;
  document.getElementById('delete-contact-name').textContent = contactName;
  document.getElementById('delete-modal').classList.remove('hidden');
}

function closeDeleteModal() {
  document.getElementById('delete-modal').classList.add('hidden');
  deletingContactId = null;
}

function closeDeleteModalOnOverlay(e) {
  if (e.target === document.getElementById('delete-modal')) closeDeleteModal();
}

async function confirmDelete() {
  if (!deletingContactId) return;
  try {
    await apiDeleteContact(deletingContactId);
    closeDeleteModal();
    showToast('Contact deleted.', 'success');
    loadContacts(document.getElementById('search-input').value.trim());
  } catch (err) {
    showToast(err.message, 'error');
    closeDeleteModal();
  }
}

// ── UI Helpers ────────────────────────────────────────────────────────────────
function setError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  if (msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
  } else {
    el.textContent = '';
    el.classList.add('hidden');
  }
}

function setSuccess(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  if (msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
  } else {
    el.textContent = '';
    el.classList.add('hidden');
  }
}

function setLoading(btn, loading) {
  const text   = btn.querySelector('.btn-text');
  const loader = btn.querySelector('.btn-loader');
  btn.disabled = loading;
  if (text)   text.classList.toggle('hidden', loading);
  if (loader) loader.classList.toggle('hidden', !loading);
}

let toastTimer = null;
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast' + (type ? ' ' + type : '');
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
