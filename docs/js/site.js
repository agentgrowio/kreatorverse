/* Kreatorverse blog — shared site chrome (reusable header + footer), blog index
   (featured horizontal scroller + filterable grid) and scroll-reveal.
   Every page includes <script src="js/site.js" defer></script> (posts use ../js/site.js)
   plus optional <div id="posts-grid"></div> / <div id="featured-scroller"></div>. */
(function () {
  var BRAND = "Kreatorverse";
  var TAGLINE = "An independent fintech venture studio. We design, build and operate ventures and systems in digital payments, tokenised real-world assets and AI agents for regulated financial workflows.";
  var SITE = "https://kreatorverse.com";
  var BOOK = "https://kreatorverse.com/talk-to-our-experts/";
  var inPosts = location.pathname.indexOf('/posts/') !== -1;
  var base = inPosts ? '../' : '';
  var file = (location.pathname.split('/').pop() || 'index.html');
  var nav = [
    { label: 'Venture Studio', href: SITE + '/venture-studio/', match: [] },
    { label: 'Enterprise AI Agent', href: SITE + '/enterprise-ai-agent/', match: [] },
    { label: 'RWA Kreator', href: SITE + '/rwa-kreator/', match: [] },
    { label: 'Kollect', href: 'https://kollect.global/', match: [] },
    { label: 'Insights', href: base + 'index.html', match: ['', 'index.html'].concat(inPosts ? [file] : []) },
    { label: 'About', href: SITE + '/about/', match: [] }
  ];
  var BADGE = { 'Platform': 'badge-platform', 'Getting Started': 'badge-getting-started', 'How-To': 'badge-how-to', 'Strategy': 'badge-strategy' };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function active(m) { return m.indexOf(file) !== -1; }

  function header() {
    var links = nav.map(function (n) { return '<a href="' + n.href + '"' + (active(n.match) ? ' class="active"' : '') + '>' + n.label + '</a>'; }).join('');
    return '<header class="site-header"><div class="inner">' +
      '<a class="logo" href="' + SITE + '/"><img src="' + base + 'img/logo.png" alt="' + esc(BRAND) + '" width="188" height="26"></a>' +
      '<button class="nav-toggle" aria-label="Menu">&#9776;</button>' +
      '<nav id="site-nav">' + links + '<a class="cta" href="' + BOOK + '">Book a Call</a></nav></div></header>';
  }
  function footer() {
    return '<footer class="site-footer"><div class="inner">' +
      '<div><div class="logo"><img src="' + base + 'img/logo.png" alt="' + esc(BRAND) + '" width="174" height="24"></div><p>' + esc(TAGLINE) + '</p></div>' +
      '<div><h4>What we build</h4><ul><li><a href="' + SITE + '/venture-studio/">Venture Studio</a></li><li><a href="' + SITE + '/enterprise-ai-agent/">Enterprise AI Agents</a></li><li><a href="' + SITE + '/rwa-kreator/">RWA Kreator</a></li><li><a href="https://kollect.global/">Kollect</a></li></ul></div>' +
      '<div><h4>Kreatorverse</h4><ul><li><a href="' + base + 'index.html">Insights</a></li><li><a href="' + SITE + '/work/">Portfolio</a></li><li><a href="' + SITE + '/about/">About us</a></li><li><a href="' + BOOK + '">Book a call</a></li><li><a href="https://www.linkedin.com/company/kreatorverse">LinkedIn</a></li></ul></div>' +
      '<div class="copy">&copy; <span id="yr"></span> Kreatorverse is operated by Get Wise Systems Private Limited, Bengaluru, India.</div>' +
      '</div></footer>';
  }
  function mount(id, html, where) { var el = document.getElementById(id); if (el) { el.outerHTML = html; return; } document.body.insertAdjacentHTML(where, html); }

  function cardHTML(p) {
    var href = (inPosts ? '' : 'posts/') + encodeURIComponent(p.slug) + '.html';
    return '<article class="card reveal">' +
      '<span class="badge ' + (BADGE[p.category] || '') + '">' + esc(p.category || 'Article') + '</span>' +
      '<h3><a href="' + href + '">' + esc(p.title) + '</a></h3>' +
      '<p class="excerpt">' + esc(p.excerpt || '') + '</p>' +
      '<div class="card-meta"><span>' + esc(p.publishedAt || '') + '</span><span>&middot;</span><span>' + esc(p.readTime || '') + '</span></div>' +
      '</article>';
  }
  function renderBlog(posts) {
    var grid = document.getElementById('posts-grid'), related = document.getElementById('related-posts'),
        scroller = document.getElementById('featured-scroller'), empty = document.getElementById('empty-state'),
        filters = document.getElementById('filters');
    var sorted = (posts || []).slice().sort(function (a, b) { return new Date(b.publishedAt) - new Date(a.publishedAt); });
    if (scroller) {
      var feat = sorted.slice(0, 8);
      if (feat.length) scroller.innerHTML = feat.map(cardHTML).join('');
      else { var sw = scroller.closest('.blog-featured'); if (sw) sw.style.display = 'none'; }
    }
    if (grid) {
      if (!sorted.length) { if (empty) empty.style.display = 'block'; }
      else {
        var activeF = 'All';
        var cats = ['All'].concat(Array.from(new Set(sorted.map(function (p) { return p.category; }).filter(Boolean))).sort());
        function draw() { var list = activeF === 'All' ? sorted : sorted.filter(function (p) { return p.category === activeF; }); grid.innerHTML = list.map(cardHTML).join(''); observe(); }
        if (filters && cats.length > 1) {
          filters.innerHTML = cats.map(function (c) { return '<button class="filter-btn' + (c === activeF ? ' active' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
          filters.querySelectorAll('.filter-btn').forEach(function (b) { b.addEventListener('click', function () { activeF = b.dataset.c; filters.querySelectorAll('.filter-btn').forEach(function (x) { x.classList.toggle('active', x === b); }); draw(); }); });
        }
        draw();
      }
    }
    if (related) {
      var rel = sorted.filter(function (p) { return p.slug !== file.replace('.html', ''); }).slice(0, 3);
      if (rel.length) related.innerHTML = rel.map(cardHTML).join('');
      else { var rp = related.closest('.related-posts'); if (rp) rp.style.display = 'none'; }
    }
  }
  var io;
  function observe() {
    if (!('IntersectionObserver' in window)) { document.querySelectorAll('.reveal').forEach(function (e) { e.classList.add('in'); }); return; }
    if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    document.querySelectorAll('.reveal:not(.in)').forEach(function (e) { io.observe(e); });
  }
  function wire() {
    var t = document.querySelector('.nav-toggle'), n = document.getElementById('site-nav');
    if (t && n) t.addEventListener('click', function () { n.classList.toggle('open'); });
    document.querySelectorAll('[data-scroll]').forEach(function (btn) {
      btn.addEventListener('click', function () { var s = document.getElementById('featured-scroller'); if (!s) return; s.scrollBy({ left: (btn.dataset.scroll === 'next' ? 1 : -1) * Math.min(s.clientWidth * .9, 720), behavior: 'smooth' }); });
    });
    var y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
  }
  function postExtras() {
    if (!inPosts) return;
    var body = document.querySelector('.article-body .container-narrow');
    if (!body) return;
    var h = body.firstElementChild;
    if (h && h.tagName === 'H2' && /key takeaways/i.test(h.textContent) && h.nextElementSibling && h.nextElementSibling.tagName === 'UL') {
      var box = document.createElement('div'); box.className = 'takeaways';
      body.insertBefore(box, h); box.appendChild(h); box.appendChild(box.nextElementSibling);
    }
    var faq = document.getElementById('faq');
    var cta = document.createElement('div'); cta.className = 'post-cta';
    cta.innerHTML = '<h3>Building something like this?</h3><p>Talk to the Kreatorverse team about your use case. We will show you what a first version could look like and what it takes to get it into production.</p>' +
      '<a class="btn-primary" href="' + BOOK + '">Book a call &#8599;</a>';
    if (faq) body.insertBefore(cta, faq); else body.appendChild(cta);
  }
  function init() {
    mount('site-header', header(), 'afterbegin');
    postExtras();
    mount('site-footer', footer(), 'beforeend');
    wire();
    if (document.getElementById('posts-grid') || document.getElementById('related-posts') || document.getElementById('featured-scroller')) {
      fetch(base + 'posts-data.json').then(function (r) { return r.json(); }).then(renderBlog).then(observe).catch(function () { renderBlog([]); observe(); });
    } else observe();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
