// Show the staff access code field only when "Staff" is selected.
// This is a convenience only — the server always re-checks the code,
// so hiding or showing this field cannot grant staff access on its own.
(function () {
  const customer = document.getElementById('typeCustomer');
  const staff    = document.getElementById('typeStaff');
  const block    = document.getElementById('staffCodeBlock');
  if (!customer || !staff || !block) return;

  function sync() {
    block.style.display = staff.checked ? '' : 'none';
  }
  customer.addEventListener('change', sync);
  staff.addEventListener('change', sync);
  sync();
})();
