const signInForm = document.querySelector('#signin-form');
const formMessage = document.querySelector('#form-message');
const passwordInput = document.querySelector('#password');
const passwordToggle = document.querySelector('#password-toggle');

passwordToggle.addEventListener('click', () => {
  const shouldShowPassword = passwordInput.type === 'password';
  passwordInput.type = shouldShowPassword ? 'text' : 'password';
  passwordToggle.setAttribute('aria-pressed', String(shouldShowPassword));
  passwordToggle.setAttribute('aria-label', shouldShowPassword ? 'Hide password' : 'Show password');
  passwordToggle.title = shouldShowPassword ? 'Hide password' : 'Show password';
});

signInForm.addEventListener('submit', event => {
  event.preventDefault();
  const emailName = signInForm.elements.email.value.trim().split('@')[0];
  const emailParts = emailName.split(/[._-]/).filter(Boolean);
  const firstName = emailParts[0] || 'Customer';
  const lastName = emailParts.length > 1 ? emailParts[emailParts.length - 1] : '';
  sessionStorage.setItem('bellaAccountName', firstName);
  if (lastName) sessionStorage.setItem('bellaAccountLastName', lastName);
  sessionStorage.setItem('bellaAccountMode', '1');
  formMessage.textContent = 'Welcome back. Opening your account page...';
  const submitButton = signInForm.querySelector('[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'Please wait...';
  window.setTimeout(() => window.location.assign('customer/home.html'), 500);
});
