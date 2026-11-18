const signUpForm = document.querySelector('#signup-form');
const passwordInput = document.querySelector('#signup-password');
const confirmPasswordInput = document.querySelector('#confirm-password');
const signUpMessage = document.querySelector('#signup-message');

confirmPasswordInput.addEventListener('input', () => {
  confirmPasswordInput.setCustomValidity('');
  signUpMessage.textContent = '';
});

signUpForm.addEventListener('submit', event => {
  event.preventDefault();
  signUpMessage.textContent = '';
  if (passwordInput.value !== confirmPasswordInput.value) {
    confirmPasswordInput.setCustomValidity('The passwords do not match.');
    confirmPasswordInput.reportValidity();
    return;
  }

  sessionStorage.setItem('bellaAccountName', signUpForm.elements.firstName.value.trim() || 'Customer');
  sessionStorage.setItem('bellaAccountLastName', signUpForm.elements.surname.value.trim());
  sessionStorage.setItem('bellaAccountMode', '1');
  signUpMessage.textContent = 'Thank you. Opening your account page...';
  const submitButton = signUpForm.querySelector('[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'Please wait...';
  window.setTimeout(() => window.location.assign('customer/home.html'), 500);
});
