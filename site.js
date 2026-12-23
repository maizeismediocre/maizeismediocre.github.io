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

  function card(p, cls) {
    return el('article', { class: 'item ' + cls }, [
      el('a', { href: page(p) }, [img(p.image, p.name), el('h2', {}, p.name)]),
      p.type ? el('p', { class: 'kind' }, p.type) : null
    ]);
  }

  function home(main) {
    var top = PROJECTS.filter(function (p) { return p.section !== 'more'; });
    var more = PROJECTS.filter(function (p) { return p.section === 'more'; });
    main.append(
      el('section', { class: 'intro' }, [el('h1', {}, SITE.intro), links(SITE.introLinks)]),
      el('section', { class: 'games', id: 'work' }, top.map(function (p, i) { return card(p, i ? 'half' : 'lead'); }))
    );
    if (SMALL.length) main.append(el('div', { class: 'small' }, SMALL.map(function (s) {
      return el('section', { class: 'aside' }, [el('h2', {}, s.name), el('p', {}, s.text), links(s.links)]);
    })));
    main.append(el('section', { class: 'art' }, more.map(function (p, i) { return card(p, 'third'); })));
  }

  function player(p, id) {
    var icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
    var b = el('button', { type: 'button' }); b.innerHTML = icon; b.append(el('span', {}, 'Play video'));
    var box = el('div', { class: 'player' }, [img(p.still || p.image, p.name), b]);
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
    main.append(el('h1', {}, p.name), el('p', { class: 'kind' }, p.type || ''));
    if (yt) main.append(player(p, yt), el('p', { class: 'under' }, el('a', { href: 'https://youtu.be/' + yt }, 'Watch on YouTube')));
    else main.append(img(p.still || p.image, p.name, 'full'));
    main.append(el('div', { class: 'detail' }, el('div', { class: 'body' }, p.text.map(function (t) { return el('p', {}, t); }).concat(links(p.links)))));
    (p.gallery || []).forEach(function (g) { main.append(img(g, p.name, 'extra')); });
    main.append(el('p', { class: 'next' }, ['Next Project: ', el('a', { href: page(next) }, next.name)]));
  }

  var gh = SITE.introLinks;
  var main = el('main');
  document.body.prepend(
    el('header', { class: 'top' }, [el('a', { class: 'name', href: 'index.html' }, SITE.title),
      el('nav', { 'aria-label': 'Main' }, [el('a', { href: 'index.html#work' }, 'My Portfolio')])]),
    main,
    el('footer', {}, [el('p', {}, 'Contact:'), el('a', { class: 'mail', href: 'mailto:' + SITE.email }, SITE.email), links(gh)])
  );
  if (document.body.dataset.page === 'project') project(main); else home(main);
  if (location.hash === '#work') document.getElementById('work')?.scrollIntoView();
})();
