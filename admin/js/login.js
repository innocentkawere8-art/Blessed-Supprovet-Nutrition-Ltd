'use strict';

(() => {
  const form = document.getElementById('loginForm');
  const message = document.getElementById('loginMessage');
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;
    button.textContent = 'Checking…';
    message.classList.remove('is-error');
    message.textContent = 'Verifying your sign-in details…';

    try {
      const formData = new FormData(form);
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.get('email'), password: formData.get('password') })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Sign-in failed. Please try again.');
      window.location.replace('/admin/dashboard');
    } catch (error) {
      message.textContent = error.message || 'A connection problem occurred.';
      message.classList.add('is-error');
    } finally {
      button.disabled = false;
      button.textContent = 'Sign in securely';
    }
  });
})();
