/* Rupee / US dollar switch for the shared pricing section. The page sets the starting currency in data-currency. */
document.querySelectorAll('.pc[data-currency]').forEach(function (section) {
  section.querySelectorAll('.pc-cur button').forEach(function (button) {
    button.addEventListener('click', function () {
      section.dataset.currency = button.dataset.cur;
      section.querySelectorAll('.pc-cur button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === button));
      });
    });
  });
});
