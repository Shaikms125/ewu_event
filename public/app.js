const $ = selector => document.querySelector(selector);
let currentUser = null;
let events = [];

function toast(message, error = false) {
  const element = $('#toast');
  element.textContent = message;
  element.className = `toast show${error ? ' error' : ''}`;
  setTimeout(() => { element.className = 'toast'; }, 3500);
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[character]));
}

function openModal(html) { $('#modalContent').innerHTML = html; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); }
$('#closeModal').onclick = closeModal;
$('#modal').onclick = event => { if (event.target.id === 'modal') closeModal(); };

function authModal(mode = 'login') {
  const login = mode === 'login';
  openModal(login ? `
    <h2>Welcome back</h2>
    <form id="authForm">
      <div class="field"><label>Email</label><input name="email" type="email" required></div>
      <div class="field"><label>Password</label><input name="password" type="password" required></div>
      <button class="btn btn-primary" style="margin-top:20px">Log in</button>
      <p class="muted">New here? <a href="#" id="switchAuth">Create an account</a></p>
    </form>` : `
    <h2>Join EventHub</h2>
    <form id="authForm">
      <div class="field"><label>Full name</label><input name="name" required></div>
      <div class="field"><label>Email</label><input name="email" type="email" required></div>
      <div class="field"><label>Password (6+ characters)</label><input name="password" type="password" minlength="6" required></div>
      <div class="field"><label>Account type</label><select name="role"><option value="participant">Participant</option><option value="organizer">Organizer</option></select></div>
      <button class="btn btn-primary" style="margin-top:20px">Create account</button>
      <p class="muted">Already registered? <a href="#" id="switchAuth">Log in</a></p>
    </form>`);
  $('#switchAuth').onclick = event => { event.preventDefault(); authModal(login ? 'register' : 'login'); };
  $('#authForm').onsubmit = async event => {
    event.preventDefault();
    try {
      const body = Object.fromEntries(new FormData(event.target));
      const result = await api(`/api/auth/${login ? 'login' : 'register'}`, { method: 'POST', body: JSON.stringify(body) });
      currentUser = result.user;
      closeModal(); updateAuth(); renderDashboard(); toast('Welcome to EventHub!');
    } catch (error) { toast(error.message, true); }
  };
}

async function loadMe() {
  try { currentUser = (await api('/api/me')).user; } catch { currentUser = null; }
  updateAuth();
}

function updateAuth() {
  $('#authButton').textContent = currentUser ? currentUser.name.split(' ')[0] : 'Log in';
  $('#authButton').onclick = () => currentUser ? $('#dashboard').scrollIntoView() : authModal();
  if (currentUser) { $('.dashboard-section').classList.remove('hidden'); renderDashboard(); }
}

function renderEvents() {
  const grid = $('#eventGrid');
  if (!events.length) { grid.innerHTML = '<div class="loading">No events found. Try another search.</div>'; return; }
  grid.innerHTML = events.map(event => `
    <article class="event-card">
      <div class="event-date">${new Date(event.event_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()} · ${event.event_time.slice(0, 5)}</div>
      <h3>${escapeHtml(event.title)}</h3><p>${escapeHtml(event.description)}</p>
      <div class="card-meta"><span>⌖ ${escapeHtml(event.venue)}</span><span>Hosted by ${escapeHtml(event.organizer_name)}</span></div>
      <div class="card-footer"><span class="seats">${event.seats_left} seats left</span><button class="btn btn-primary" onclick="registerEvent(${event.id})">${event.seats_left > 0 ? 'Register' : 'Full'}</button></div>
    </article>`).join('');
}

async function loadEvents() {
  try { events = (await api(`/api/events?search=${encodeURIComponent($('#searchInput').value)}`)).events; renderEvents(); }
  catch (error) { toast(error.message, true); }
}

async function registerEvent(id) {
  if (!currentUser) { authModal(); return; }
  try { await api(`/api/events/${id}/register`, { method: 'POST' }); toast('Registration confirmed!'); loadEvents(); renderDashboard(); }
  catch (error) { toast(error.message, true); }
}

function eventFormMarkup(event = {}) {
  return `<form id="eventForm" class="form-grid">
    <div class="field"><label>Event title</label><input name="title" value="${escapeHtml(event.title || '')}" required></div>
    <div class="field"><label>Venue</label><input name="venue" value="${escapeHtml(event.venue || '')}" required></div>
    <div class="field full"><label>Description</label><textarea name="description" required>${escapeHtml(event.description || '')}</textarea></div>
    <div class="field"><label>Date</label><input name="event_date" type="date" value="${event.event_date || ''}" required></div>
    <div class="field"><label>Time</label><input name="event_time" type="time" value="${event.event_time ? event.event_time.slice(0, 5) : ''}" required></div>
    <div class="field"><label>Registration deadline</label><input name="registration_deadline" type="date" value="${event.registration_deadline || ''}" required></div>
    <div class="field"><label>Maximum capacity</label><input name="capacity" type="number" min="1" value="${event.capacity || ''}" required></div>
    <div class="field"><label>Fee</label><input name="fee" type="number" min="0" step="0.01" value="${event.fee || 0}" required></div>
    <div class="field full"><button class="btn btn-primary">${event.id ? 'Save changes' : 'Publish event'}</button></div>
  </form>`;
}

async function loadOrganizerEvents() {
  const result = await api('/api/my-events');
  return result.events;
}

async function showParticipants(id, title) {
  try {
    const result = await api(`/api/events/${id}/participants`);
    openModal(`<h2>Participants</h2><p class="muted">${escapeHtml(title)}</p>${result.participants.length ? `<div class="participant-list">${result.participants.map(person => `<div class="registration"><b>${escapeHtml(person.name)}</b><span>${escapeHtml(person.email)} · ${person.status}</span></div>`).join('')}</div>` : '<p class="muted">No participants registered yet.</p>'}`);
  } catch (error) { toast(error.message, true); }
}

async function editEvent(id) {
  try {
    const event = (await loadOrganizerEvents()).find(item => item.id === id);
    if (!event) throw new Error('Event not found.');
    openModal(`<h2>Edit event</h2>${eventFormMarkup(event)}`);
    $('#eventForm').onsubmit = submitEventForm(id);
  } catch (error) { toast(error.message, true); }
}

function submitEventForm(id = null) {
  return async event => {
    event.preventDefault();
    try {
      const body = Object.fromEntries(new FormData(event.target));
      await api(id ? `/api/events/${id}` : '/api/events', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(body) });
      closeModal(); toast(id ? 'Event updated.' : 'Event published.'); loadEvents(); renderDashboard();
    } catch (error) { toast(error.message, true); }
  };
}

async function deleteEvent(id) {
  if (!confirm('Delete this event? This cannot be undone.')) return;
  try { await api(`/api/events/${id}`, { method: 'DELETE' }); toast('Event deleted.'); loadEvents(); renderDashboard(); }
  catch (error) { toast(error.message, true); }
}

async function renderOrganizerDashboard() {
  const content = $('#dashboardContent');
  content.innerHTML = `<div class="dash-card"><h3>Create an event</h3>${eventFormMarkup()}</div><div class="dash-card"><h3>Manage your events</h3><div id="managedEvents"><p class="muted">Loading...</p></div></div>`;
  $('#eventForm').onsubmit = submitEventForm();
  try {
    const ownedEvents = await loadOrganizerEvents();
    $('#managedEvents').innerHTML = ownedEvents.length ? ownedEvents.map(event => `<div class="managed-event"><div><b>${escapeHtml(event.title)}</b><span>${event.event_date} · ${event.registered_count}/${event.capacity} registered · ${event.seats_left} seats left</span></div><div class="manage-actions"><button class="btn btn-outline" onclick="showParticipants(${event.id}, '${escapeHtml(event.title).replace(/'/g, "\\'")}')">Participants</button><button class="btn btn-outline" onclick="editEvent(${event.id})">Edit</button><button class="btn btn-outline danger" onclick="deleteEvent(${event.id})">Delete</button></div></div>`).join('') : '<p class="muted">You have not created any events yet.</p>';
  } catch (error) { $('#managedEvents').innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`; }
}

async function renderDashboard() {
  if (!currentUser) return;
  $('#dashboardTitle').textContent = `Hello, ${currentUser.name.split(' ')[0]}`;
  if (currentUser.role === 'organizer') { await renderOrganizerDashboard(); return; }
  try {
    const registrations = (await api('/api/my-registrations')).registrations;
    $('#dashboardContent').innerHTML = `<div class="dash-card"><h3>My registrations</h3>${registrations.length ? registrations.map(registration => `<div class="registration"><b>${escapeHtml(registration.title)}</b><span>${registration.event_date} · ${escapeHtml(registration.venue)} · <strong>${registration.status}</strong></span>${registration.status === 'confirmed' ? `<button class="btn btn-outline" onclick="cancelRegistration(${registration.id})">Cancel</button>` : ''}</div>`).join('') : '<p class="muted">You have no registrations yet.</p>'}</div>`;
  } catch (error) { toast(error.message, true); }
}

async function cancelRegistration(id) {
  try { await api(`/api/registrations/${id}`, { method: 'DELETE' }); toast('Registration cancelled.'); renderDashboard(); loadEvents(); }
  catch (error) { toast(error.message, true); }
}

$('#authButton').onclick = () => authModal();
$('#logoutButton').onclick = async () => { await api('/api/auth/logout', { method: 'POST' }); currentUser = null; $('.dashboard-section').classList.add('hidden'); updateAuth(); toast('Logged out.'); };
$('#searchInput').oninput = loadEvents;
loadMe();
loadEvents();
