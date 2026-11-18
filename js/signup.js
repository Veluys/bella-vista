const signUpForm = document.querySelector('#signup-form');
const passwordInput = document.querySelector('#signup-password');
const confirmPasswordInput = document.querySelector('#confirm-password');
const signUpMessage = document.querySelector('#signup-message');

confirmPasswordInput.addEventListener('input', () => {
  confirmPasswordInput.setCustomValidity('');
  signUpMessage.textContent = '';
});

signUpForm.addEventListener('submit', event => {
  signUpMessage.textContent = '';
  if (passwordInput.value !== confirmPasswordInput.value) {
    event.preventDefault();
    confirmPasswordInput.setCustomValidity('The passwords do not match.');
    confirmPasswordInput.reportValidity();
    return;
  }

});
