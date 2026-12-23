(function () {
  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.entries(props || {}).forEach(function (p) { n.setAttribute(p[0], p[1]); });
    [].concat(kids || []).forEach(function (k) { if (k) n.append(k); });
    return n;
  }
  function img(file, alt, cls) { return el('img', Object.assign({ src: 'images/' + file, alt: alt }, cls ? { class: cls } : {})); }
  function links(list) { return list && list.length ? el('p', { class: 'links' }, list.map(function (l) { return el('a', { href: l[1] }, l[0]); })) : null; }
  function page(p) { return 'project.html?p=' + encodeURIComponent(p.id); }
  function ytId(url) { var m = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/.exec(url || ''); return m && m[1]; }

  function picture(p) {
    var box = el('div', { class: 'pic', style: 'view-transition-name:pic-' + p.id }, img(p.image, p.name));
    return box;
  }

  function card(p, cls) {
    return el('article', { class: 'item ' + cls }, [
      el('a', { href: page(p) }, [picture(p), el('h2', {}, p.name)]),
      p.type ? el('p', { class: 'kind' }, p.type) : null
    ]);
  }

  function home(main) {
    main.append(
      el('section', { class: 'intro' }, [el('h1', {}, SITE.intro), links(SITE.introLinks)]),
      el('section', { class: 'games' }, PROJECTS.map(function (p, i, all) {
        var three = all.length % 2 === 0 && i > 0 && i >= all.length - 3;
        return card(p, !i ? 'lead' : three ? 'third' : 'half');
      }))
    );
  }

  function player(p, id) {
    var icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
    var b = el('button', { type: 'button' }); b.innerHTML = icon; b.append(el('span', {}, 'Play video'));
    var box = el('div', { class: 'player', style: 'view-transition-name:pic-' + p.id }, [img(p.still || p.image, p.name), b]);
    b.addEventListener('click', function () {
      var f = el('iframe', {
        src: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1',
        title: p.name + ' video', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
        allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin'
      });
      box.replaceChildren(f); f.focus();
    });
    return box;
  }

  function project(main) {
    var id = new URLSearchParams(location.search).get('p');
    var i = PROJECTS.findIndex(function (p) { return p.id === id; });
    if (i < 0) { location.replace('index.html'); return; }
    var p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length], yt = ytId(p.video);
    document.title = p.name + ' | ' + SITE.title;
    main.className = 'project';
    if (p.colours) {
      document.body.classList.add('dark');
      document.body.style.setProperty('--paper', p.colours[0]);
      document.body.style.setProperty('--accent', p.colours[1]);
    }
    main.append(el('h1', {}, p.name), el('p', { class: 'kind' }, p.type || ''));
    if (yt) main.append(player(p, yt), el('p', { class: 'under' }, el('a', { href: 'https://youtu.be/' + yt }, 'Watch on YouTube')));
    else main.append(el('div', { style: 'view-transition-name:pic-' + p.id }, img(p.still || p.image, p.name, 'full')));
    main.append(el('div', { class: 'detail' }, el('div', { class: 'body' }, p.text.map(function (t) { return el('p', {}, t); }).concat(links(p.links)))));
    (p.gallery || []).forEach(function (g) { main.append(img(g, p.name, 'extra')); });
    main.append(el('p', { class: 'next' }, ['Next Project: ', el('a', { href: page(next) }, next.name)]));
  }

  var gh = SITE.introLinks;
  var main = el('main');
  document.body.prepend(
    el('header', { class: 'top' }, el('a', { class: 'name', href: 'index.html' }, SITE.title)),
    main,
    el('footer', {}, [el('p', {}, 'Contact:'), el('a', { class: 'mail', href: 'mailto:' + SITE.email }, SITE.email), links(gh)])
  );
  if (document.body.dataset.page === 'project') project(main); else home(main);
})();
