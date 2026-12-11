'use strict';

(() => {
  let csrfToken = '';
  const list = document.getElementById('enquiryList');
  const dashboardMessage = document.getElementById('dashboardMessage');
  const statusFilter = document.getElementById('statusFilter');
  const refreshButton = document.getElementById('refreshButton');
  const logoutButton = document.getElementById('logoutButton');
  const passwordForm = document.getElementById('passwordForm');
  const passwordMessage = document.getElementById('passwordMessage');

  async function api(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body) headers['Content-Type'] = 'application/json';
    if (csrfToken && options.method && options.method !== 'GET') headers['X-CSRF-Token'] = csrfToken;
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'same-origin',
      cache: 'no-store'
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) {
      window.location.replace('/admin');
      throw new Error('Your session has ended. Please sign in again.');
    }
    if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
    return result;
  }

  function setMessage(element, text, isError = false) {
    element.textContent = text;
    element.classList.toggle('is-error', isError);
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function formatDate(value) {
    if (!value) return 'Date not available';
    const date = new Date(`${String(value).replace(' ', 'T')}Z`);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }

  async function loadOverview() {
    const data = await api('/api/admin/overview');
    document.getElementById('totalCount').textContent = data.total;
    document.getElementById('newCount').textContent = data.new;
    document.getElementById('progressCount').textContent = data.inProgress;
    document.getElementById('resolvedCount').textContent = data.resolved;
  }

  function buildEnquiryCard(enquiry) {
    const card = makeElement('article', 'enquiry-card');
    const top = makeElement('div', 'enquiry-card-top');
    const titleGroup = makeElement('div');
    titleGroup.append(
      makeElement('h3', '', enquiry.subject || 'Customer enquiry'),
      makeElement('p', 'enquiry-meta', `${enquiry.name} · ${formatDate(enquiry.created_at)} · Reference #${enquiry.id}`)
    );
    const status = makeElement('span', `status-pill ${enquiry.status}`, enquiry.status.replace('_', ' '));
    top.append(titleGroup, status);

    const message = makeElement('p', 'enquiry-message', enquiry.message);
    const contact = makeElement('div', 'enquiry-contact');
    const email = makeElement('a', '', enquiry.email);
    email.href = `mailto:${encodeURIComponent(enquiry.email).replace(/%40/gi, '@')}`;
    contact.append(email);
    if (enquiry.phone) {
      const phone = makeElement('a', '', enquiry.phone);
      phone.href = `tel:${enquiry.phone.replace(/[^0-9+]/g, '')}`;
      contact.append(phone);
    } else {
      contact.append(makeElement('span', '', 'No phone number supplied'));
    }

    const actions = makeElement('div', 'enquiry-actions');
    const label = makeElement('label', '', 'Update status');
    const select = document.createElement('select');
    select.setAttribute('aria-label', `Update status for enquiry ${enquiry.id}`);
    [
      ['new', 'New'],
      ['in_progress', 'In progress'],
      ['resolved', 'Resolved']
    ].forEach(([value, text]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      option.selected = value === enquiry.status;
      select.append(option);
    });
    label.append(select);
    const save = makeElement('button', '', 'Save status');
    save.type = 'button';
    save.addEventListener('click', async () => {
      save.disabled = true;
      save.textContent = 'Saving…';
      try {
        await api(`/api/admin/enquiries/${enquiry.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: select.value })
        });
        setMessage(dashboardMessage, `Enquiry #${enquiry.id} updated.`);
        await Promise.all([loadOverview(), loadEnquiries()]);
      } catch (error) {
        setMessage(dashboardMessage, error.message, true);
      } finally {
        save.disabled = false;
        save.textContent = 'Save status';
      }
    });
    actions.append(label, save);
    card.append(top, message, contact, actions);
    return card;
  }

  async function loadEnquiries() {
    list.replaceChildren(makeElement('div', 'empty-state', 'Loading enquiries…'));
    const status = encodeURIComponent(statusFilter.value);
    const data = await api(`/api/admin/enquiries?status=${status}&limit=50`);
    list.replaceChildren();
    if (!data.enquiries.length) {
      list.append(makeElement('div', 'empty-state', 'No enquiries found for this filter. New customer messages will appear here.'));
      return;
    }
    data.enquiries.forEach(enquiry => list.append(buildEnquiryCard(enquiry)));
  }

  async function refreshWorkspace() {
    refreshButton.disabled = true;
    refreshButton.textContent = 'Refreshing…';
    try {
      await Promise.all([loadOverview(), loadEnquiries()]);
      setMessage(dashboardMessage, 'Inbox is up to date.');
    } catch (error) {
      setMessage(dashboardMessage, error.message, true);
    } finally {
      refreshButton.disabled = false;
      refreshButton.textContent = '↻ Refresh inbox';
    }
  }

  refreshButton.addEventListener('click', refreshWorkspace);
  statusFilter.addEventListener('change', async () => {
    try { await loadEnquiries(); }
    catch (error) { setMessage(dashboardMessage, error.message, true); }
  });

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;
    try {
      await api('/api/admin/logout', { method: 'POST', body: '{}' });
      window.location.replace('/admin');
    } catch (error) {
      setMessage(dashboardMessage, error.message, true);
      logoutButton.disabled = false;
    }
  });

  passwordForm.addEventListener('submit', async event => {
    event.preventDefault();
    const currentPassword = passwordForm.elements.currentPassword.value;
    const newPassword = passwordForm.elements.newPassword.value;
    const confirmPassword = passwordForm.elements.confirmPassword.value;
    if (newPassword !== confirmPassword) {
      setMessage(passwordMessage, 'The new passwords do not match.', true);
      return;
    }
    if (newPassword.length < 14) {
      setMessage(passwordMessage, 'Use at least 14 characters for your new password.', true);
      return;
    }

    const button = passwordForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const result = await api('/api/admin/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setMessage(passwordMessage, result.message);
      passwordForm.reset();
      window.setTimeout(() => window.location.replace('/admin'), 1400);
    } catch (error) {
      setMessage(passwordMessage, error.message, true);
    } finally {
      button.disabled = false;
    }
  });

  async function start() {
    try {
      const session = await api('/api/admin/session');
      csrfToken = session.csrfToken;
      document.getElementById('adminEmail').textContent = session.email;
      await Promise.all([loadOverview(), loadEnquiries()]);
    } catch (error) {
      setMessage(dashboardMessage, error.message, true);
    }
  }

  start();
})();
