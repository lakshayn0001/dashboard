(function () {
  'use strict';

  var KEY = 'dashboard_dmat_lessons_v1';

  function read() {
    try {
      var value = JSON.parse(localStorage.getItem(KEY) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (err) {
      return {};
    }
  }

  function write(done) {
    localStorage.setItem(KEY, JSON.stringify(done));
  }

  document.querySelectorAll('[data-lesson]').forEach(function (card) {
    var id = card.getAttribute('data-lesson');
    var done = read();
    if (done[id]) card.setAttribute('data-done', 'true');
    var box = card.querySelector('input[type="checkbox"]');
    if (!box) return;
    box.checked = !!done[id];
    box.addEventListener('click', function (event) {
      event.stopPropagation();
    });
    box.addEventListener('change', function () {
      var next = read();
      next[id] = box.checked;
      write(next);
      card.setAttribute('data-done', box.checked ? 'true' : 'false');
    });
  });
})();
