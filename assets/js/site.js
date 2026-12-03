(function () {
  // Mobile menu
  var toggle = document.getElementById('nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open);
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') links.classList.remove('is-open');
    });
  }

  // Highlight the nav item of the section in view (homepage only)
  var navItems = document.querySelectorAll('.nav-links a[data-section]');
  var sections = [];
  navItems.forEach(function (a) {
    var s = document.getElementById(a.dataset.section);
    if (s) sections.push({ el: s, link: a });
  });
  if (sections.length) {
    var onScroll = function () {
      var y = window.scrollY + 90, current = null;
      sections.forEach(function (s) { if (s.el.offsetTop <= y) current = s; });
      sections.forEach(function (s) { s.link.classList.toggle('active', s === current); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Long author lists: clamp to two lines, with a small arrow to expand / collapse
  document.querySelectorAll('.pub-authors').forEach(function (el) {
    el.classList.add('is-clamped');
    if (el.scrollHeight <= el.clientHeight + 2) { el.classList.remove('is-clamped'); return; }
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'authors-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Show all authors');
    btn.title = 'Show all authors';
    btn.innerHTML = '<i class="fas fa-chevron-down" aria-hidden="true"></i>';
    // wrap so the arrow can sit at the end of the last visible line (after the "…")
    var wrap = document.createElement('div');
    wrap.className = 'pub-authors-wrap';
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
    wrap.appendChild(btn);
    btn.addEventListener('click', function () {
      var open = el.classList.toggle('is-clamped') === false;
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
      btn.title = open ? 'Collapse author list' : 'Show all authors';
      btn.setAttribute('aria-label', btn.title);
    });
  });

  // Pub page: All / First-author filter
  var filter = document.querySelector('.pub-filter');
  if (filter) {
    filter.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      filter.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      var onlyFirst = btn.dataset.filter === 'first';
      document.body.classList.toggle('only-first', onlyFirst);
      document.querySelectorAll('.pub-group').forEach(function (g) {
        var visible = onlyFirst ? g.querySelector('.pub.is-first') : true;
        g.classList.toggle('is-empty', !visible);
      });
    });
  }

  // WeChat / RedNote QR pop-up
  var modal = document.getElementById('qr-modal');
  if (modal) {
    var img = modal.querySelector('img'), title = modal.querySelector('.qr-title');
    var close = function () { modal.hidden = true; };
    document.querySelectorAll('[data-qr]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        img.src = a.dataset.qr;
        title.textContent = a.dataset.qrTitle || '';
        modal.hidden = false;
      });
    });
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.classList.contains('qr-close')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
})();
