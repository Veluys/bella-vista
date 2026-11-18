const firstName = sessionStorage.getItem('bellaAccountName');
const firstNameTarget = document.querySelector('#customer-first-name');
const logoutButton = document.querySelector('#customer-logout');

if (firstNameTarget && firstName) firstNameTarget.textContent = firstName;

logoutButton?.addEventListener('click', () => {
  sessionStorage.removeItem('bellaAccountName');
  sessionStorage.removeItem('bellaAccountLastName');
  sessionStorage.removeItem('bellaAccountMode');
  window.location.assign('../index.html');
});
