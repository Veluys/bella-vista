const accountName = (document.body.dataset.accountName || '').trim();
const accountLastName = accountName.split(/\s+/).filter(Boolean).at(-1) || '';

sessionStorage.setItem('bellaAccountMode', '1');
sessionStorage.setItem('bellaAccountName', accountName);
sessionStorage.setItem('bellaAccountLastName', accountLastName);
