(() => {
  const accountId = Number(window.MANAGER_PROFILE_ACCOUNT_ID || 0);
  const fallbackName = String(window.MANAGER_PROFILE_NAME || '');
  const form = document.getElementById('manager-profile-form');
  const message = document.getElementById('manager-profile-message');
  const saveButton = document.getElementById('manager-profile-save');
  const meta = document.getElementById('manager-profile-meta');
  let profile = null;
  let csrfToken = '';

  function showMessage(text, type) {
    message.textContent = text;
    message.className = 'manager-profile-message ' + (type || '');
  }

  function splitName(fullName) {
    const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length < 2) return { first: parts[0] || '', middle: '', surname: '' };
    return { first: parts.shift(), surname: parts.pop(), middle: parts.join(' ') };
  }

  function fillProfile(account) {
    profile = account;
    const name = splitName(account.fullname || fallbackName);
    document.getElementById('profile-first-name').value = name.first;
    document.getElementById('profile-middle-name').value = name.middle;
    document.getElementById('profile-surname').value = name.surname;
    document.getElementById('profile-email').value = account.email || '';
    document.getElementById('profile-phone').value = account.phone || '';
    document.getElementById('profile-username').value = account.username || '';
    meta.textContent = 'MAN-' + String(accountId).padStart(3, '0') + ' · ' + (account.role || 'Manager') + ' · ' + (account.status || 'Active');
  }

  async function loadProfile() {
    try {
      const response = await fetch('records.php', { headers: { Accept: 'application/json' } });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Your account details could not be loaded.');
      csrfToken = result.csrfToken || '';
      const account = (result.staffAccounts || []).find((item) => Number(item.id) === accountId);
      if (!account) throw new Error('Your manager account could not be found.');
      fillProfile(account);
      saveButton.disabled = false;
    } catch (error) {
      const name = splitName(fallbackName);
      document.getElementById('profile-first-name').value = name.first;
      document.getElementById('profile-middle-name').value = name.middle;
      document.getElementById('profile-surname').value = name.surname;
      document.getElementById('profile-email').value = '';
      document.getElementById('profile-phone').value = '';
      meta.textContent = accountId ? 'MAN-' + String(accountId).padStart(3, '0') + ' · Manager' : 'Manager account';
      profile = { id: accountId, fullname: fallbackName, email: '', phone: '', role: 'Manager', status: 'Active' };
      saveButton.disabled = false;
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!profile) return;
    const first = document.getElementById('profile-first-name').value.trim();
    const middle = document.getElementById('profile-middle-name').value.trim();
    const surname = document.getElementById('profile-surname').value.trim();
    const email = document.getElementById('profile-email').value.trim();
    const phone = document.getElementById('profile-phone').value.trim();
    const currentPassword = document.getElementById('profile-current-password').value;
    const password = document.getElementById('profile-password').value;
    const confirmPassword = document.getElementById('profile-confirm-password').value;
    const fullname = [first, middle, surname].filter(Boolean).join(' ');
    if (!first || !surname || !email) {
      showMessage('Enter your first name, surname, and a valid email.', 'error');
      return;
    }
    if (password || confirmPassword) {
      if (password.length < 8) {
        showMessage('A new password must be at least 8 characters.', 'error');
        return;
      }
      if (password !== confirmPassword) {
        showMessage('The new passwords do not match.', 'error');
        return;
      }
    }

    saveButton.disabled = true;
    saveButton.textContent = 'Saving…';
    message.textContent = '';
    try {
      const response = await fetch('records.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({
          action: 'save',
          kind: 'account',
          id: accountId,
          fullname,
          email,
          phone,
          password,
          currentPassword,
          role: profile.role || 'Manager',
          status: profile.status || 'Active'
        })
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Your profile could not be saved.');
      profile = { ...profile, fullname, email, phone };
      showMessage('Your profile has been updated.', 'success');
      document.getElementById('profile-current-password').value = '';
      document.getElementById('profile-password').value = '';
      document.getElementById('profile-confirm-password').value = '';
      meta.textContent = 'MAN-' + String(accountId).padStart(3, '0') + ' · ' + (profile.role || 'Manager') + ' · ' + (profile.status || 'Active');
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = 'Save Changes';
    }
  });

  document.querySelectorAll('[data-password-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!input) return;
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.setAttribute('aria-pressed', String(visible));
      button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    });
  });

  saveButton.disabled = true;
  void loadProfile();
})();
