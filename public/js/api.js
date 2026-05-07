/**
 * api.js — All HTTP calls to the Express backend REST API.
 * The frontend never talks to JSON Server directly.
 */

const API_BASE = '/api';

// ── Helpers ──────────────────────────────────────────────────────────────────

function getToken() {
  return localStorage.getItem('cb_token');
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
  };
}

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }
  return data;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

async function apiRegister(name, email, password) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  return handleResponse(res);
}

async function apiLogin(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return handleResponse(res);
}

async function apiGetMe() {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: authHeaders()
  });
  return handleResponse(res);
}

// ── Contacts ─────────────────────────────────────────────────────────────────

async function apiGetContacts(search = '') {
  const url = search
    ? `${API_BASE}/contacts?search=${encodeURIComponent(search)}`
    : `${API_BASE}/contacts`;
  const res = await fetch(url, { headers: authHeaders() });
  return handleResponse(res);
}

async function apiGetContact(id) {
  const res = await fetch(`${API_BASE}/contacts/${id}`, { headers: authHeaders() });
  return handleResponse(res);
}

async function apiCreateContact(data) {
  const res = await fetch(`${API_BASE}/contacts`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

async function apiUpdateContact(id, data) {
  const res = await fetch(`${API_BASE}/contacts/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

async function apiDeleteContact(id) {
  const res = await fetch(`${API_BASE}/contacts/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res);
}

// ── User Profile ─────────────────────────────────────────────────────────────

async function apiGetProfile() {
  const res = await fetch(`${API_BASE}/users/profile`, { headers: authHeaders() });
  return handleResponse(res);
}

async function apiUpdateProfile(data) {
  const res = await fetch(`${API_BASE}/users/profile`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}
