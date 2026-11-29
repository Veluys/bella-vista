const profileForm = document.querySelector('.profile-form');
const currentPassword = document.getElementById('account-current-password');
const newPassword = document.getElementById('account-password');
const confirmPassword = document.getElementById('account-confirm-password');

for (const input of [currentPassword, newPassword, confirmPassword]) {
  input?.addEventListener('input', () => input.setCustomValidity(''));
}

profileForm?.addEventListener('submit', event => {
  for (const input of [currentPassword, newPassword, confirmPassword]) input?.setCustomValidity('');

  if (!newPassword?.value && !confirmPassword?.value) return;
  if (!currentPassword?.value) {
    currentPassword?.setCustomValidity('Enter your current password to change it.');
    currentPassword?.reportValidity();
    event.preventDefault();
    return;
  }
  if (newPassword.value.length < 8) {
    newPassword.setCustomValidity('A new password must be at least 8 characters.');
    newPassword.reportValidity();
    event.preventDefault();
    return;
  }
  if (newPassword.value !== confirmPassword?.value) {
    confirmPassword?.setCustomValidity('The passwords do not match.');
    confirmPassword?.reportValidity();
    event.preventDefault();
  }
});

document.querySelectorAll('[data-password-toggle]').forEach(button => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.passwordToggle);
    if (!input) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(show));
    const label = input.name === 'current_password'
      ? 'current password'
      : input.name === 'password' ? 'new password' : 'confirmation password';
    button.setAttribute('aria-label', `${show ? 'Hide' : 'Show'} ${label}`);
  });
});
