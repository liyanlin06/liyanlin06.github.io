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

  // GitHub star counts on Code buttons (cached for an hour; hidden if GitHub can't be reached)
  var starBtns = document.querySelectorAll('.pub-btn[data-repo]');
  if (starBtns.length && window.fetch) {
    var CACHE_KEY = 'ghStars', TTL = 3600 * 1000, cache = {};
    try { cache = JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch (e) {}
    var fmt = function (n) { return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n); };
    var show = function (repo, n) {
      starBtns.forEach(function (b) {
        if (b.dataset.repo.toLowerCase() !== repo.toLowerCase()) return;
        var box = b.querySelector('.pub-stars');
        box.querySelector('.pub-stars-n').textContent = fmt(n);
        box.hidden = false;
        b.title = n + ' GitHub stars';
      });
    };
    var repos = {};
    starBtns.forEach(function (b) { repos[b.dataset.repo] = true; });
    Object.keys(repos).forEach(function (repo) {
      var hit = cache[repo];
      if (hit && Date.now() - hit.t < TTL) { show(repo, hit.n); return; }
      fetch('https://api.github.com/repos/' + repo)
        .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
        .then(function (d) {
          show(repo, d.stargazers_count);
          cache[repo] = { n: d.stargazers_count, t: Date.now() };
          try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (e) {}
        })
        .catch(function () { if (hit) show(repo, hit.n); });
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
