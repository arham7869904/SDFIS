/* Join SDF IS always opens the contact section at the bottom of the homepage. */
(function () {
  function bind() {
    document.querySelectorAll('[data-join-sdf]').forEach(function (link) {
      link.setAttribute('href', location.pathname.endsWith('index.html') || location.pathname.endsWith('/') ? '#contact' : 'index.html#contact');
      link.addEventListener('click', function (event) {
        var contact = document.getElementById('contact');
        if (contact && link.getAttribute('href') === '#contact') {
          event.preventDefault();
          history.replaceState(null, '', '#contact');
          contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
