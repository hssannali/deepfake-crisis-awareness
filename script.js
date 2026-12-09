(function () {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  // ---------- calm (reduced motion) switch ----------
  const saved = localStorage.getItem('calm');
  const calmOn = saved !== null ? saved === '1' : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCalm = () => root.dataset.motion === 'calm';
  const setCalm = on => {
    if (on) root.dataset.motion = 'calm'; else delete root.dataset.motion;
    $$('.calm').forEach(b => b.setAttribute('aria-checked', on));
    try { localStorage.setItem('calm', on ? '1' : '0'); } catch (e) {}
    layoutDay();
  };
  if (calmOn) root.dataset.motion = 'calm';
  $$('.calm').forEach(b => {
    b.setAttribute('aria-checked', calmOn);
    b.addEventListener('click', () => setCalm(!isCalm()));
  });

  // ---------- header + drawer menu ----------
  const hdr = $('#site-header'), frame = $('.frame');
  if (frame) hdr.classList.add('site-header--overlay');
  const menu = $('#menu'), mbtn = $('#menu-btn'), back = $('#menu-backdrop');
  menu.inert = true;
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    menu.inert = !open;
    mbtn.setAttribute('aria-expanded', open);
    if (open) $('.menu-close', menu).focus(); else mbtn.focus({ preventScroll: true });
  };
  mbtn.addEventListener('click', () => setMenu(true));
  $('.menu-close', menu).addEventListener('click', () => setMenu(false));
  back.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
  menu.addEventListener('click', e => { if (e.target.closest('.menu-links a')) setMenu(false); });
  const here = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  $$('.menu-links a, .links a').forEach(a => {
    if (a.getAttribute('href').replace(/\.html$/, '') === here) a.setAttribute('aria-current', 'page');
  });

  // ---------- intro curtain (home page, once per session) ----------
  const ready = () => document.body.classList.add('ready');
  let seen = false;
  try { seen = sessionStorage.getItem('intro') === '1'; } catch (e) {}
  if (frame && !seen && !isCalm()) {
    const intro = document.createElement('div');
    intro.className = 'intro'; intro.setAttribute('aria-hidden', 'true');
    intro.innerHTML = '<span>Decode Deepfakes</span>';
    document.body.appendChild(intro);
    try { sessionStorage.setItem('intro', '1'); } catch (e) {}
    setTimeout(() => { intro.classList.add('is-done'); ready(); }, 1700);
    setTimeout(() => intro.remove(), 3400);
  } else ready();

  // ---------- split-word headings ----------
  $$('.section h2, .banner-title, .note-title').forEach(h => {
    if (h.querySelector('*:not(br)')) return;
    h.classList.add('split');
    let n = 0;
    const walk = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--d', n++); wi.textContent = p;
          w.appendChild(wi); frag.appendChild(w);
        });
        c.replaceWith(frag);
      }
    });
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    walk(h);
    $$('.w', h).forEach(w => w.setAttribute('aria-hidden', 'true'));
  });

  // ---------- scroll effects ----------
  const topBtn = $('.top'), prog = $('.top .progress');
  const para = $$('[data-parallax]');
  const onScroll = () => {
    const y = scrollY, h = root.scrollHeight - innerHeight;
    hdr.classList.toggle('is-solid', !frame || y > 40);
    topBtn.classList.toggle('is-visible', y > 600);
    prog.style.strokeDashoffset = 1 - (h > 0 ? clamp(y / h, 0, 1) : 0);
    if (frame && y < innerHeight * 1.2) {
      frame.style.setProperty('--s', (1.04 + clamp(y / innerHeight, 0, 1) * 0.1).toFixed(3));
      if (!isCalm()) frame.style.setProperty('--py', (y * 0.25).toFixed(1) + 'px');
    }
    if (!isCalm()) para.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.setProperty('--py', (p * -60).toFixed(1) + 'px');
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- floating help card ----------
  const fc = $('#float-card');
  if (fc) {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('fc') === '1'; } catch (e) {}
    if (!dismissed) setTimeout(() => fc.classList.add('is-shown'), 4500);
    $('.float-close', fc).addEventListener('click', () => {
      fc.classList.remove('is-shown');
      try { sessionStorage.setItem('fc', '1'); } catch (e) {}
    });
  }
  topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: isCalm() ? 'auto' : 'smooth' }));

  // ---------- reveal on scroll ----------
  // two-way: animates in when entering (from either side) and resets when leaving,
  // so it plays again when you scroll down AND when you scroll back up.
  const io = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target;
    if (e.isIntersecting) { el.classList.remove('from-top'); el.classList.add('is-in'); }
    else { el.classList.remove('is-in'); el.classList.toggle('from-top', e.boundingClientRect.top < 0); }
  }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  $$('.section .head, .section > .container > h2, .section > .container > .lede, .steps > li, .checklist li, .card, .call, .helpcard, .stat, .path, .callout, .sources li, .finding, .chart, .myth, .talk-media, .reveal-auto, .gx, .tl-item, .sol, .gloss .gx-item, .faq details, .img-band, .photo-box')
    .forEach(el => el.classList.add('reveal'));
  $$('.reveal').forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.setProperty('--i', Math.min(sibs.indexOf(el), 5));
    io.observe(el);
  });
  $$('.split, .clip, .meter').forEach(el => io.observe(el));
  $$('.meter').forEach(m => m.style.setProperty('--w', m.dataset.value + '%'));

  // ---------- dot grids (fill row by row) ----------
  $$('.grid[data-value]').forEach(g => {
    const v = parseFloat(g.dataset.value);
    let h = '';
    for (let i = 0; i < 100; i++) {
      const fill = clamp(v - i, 0, 1);
      h += `<span class="dot${fill > 0 ? ' on' : ''}" style="--row:${Math.floor(i / 10)};--fill:${fill}"></span>`;
    }
    g.innerHTML = h;
  });

  // ---------- count-up ----------
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target, to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0;
    el._run = (el._run || 0) + 1; const run = el._run;
    if (!e.isIntersecting) { el.textContent = (0).toFixed(dec); return; }
    if (isCalm()) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1600;
    const tick = t => {
      if (run !== el._run) return;
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = (to * (1 - Math.pow(1 - p, 4))).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.3 });
  $$('.count').forEach(c => { c.textContent = (0).toFixed(+c.dataset.dec || 0); countIO.observe(c); });

  // ---------- horizontal "step by step" section ----------
  const day = $('.day'), daySection = $('.day-section');
  function layoutDay() {
    if (!day) return;
    const track = $('.day-track', day), pin = $('.day-pin', daySection);
    const wide = innerWidth >= 900 && !isCalm();
    day.classList.toggle('is-horizontal', wide);
    daySection.style.height = '';
    track.style.transform = '';
    if (!wide) { pin.style.position = 'static'; pin.style.height = 'auto'; return; }
    pin.style.position = ''; pin.style.height = '';
    const dist = Math.max(track.scrollWidth - $('.container', pin).clientWidth + 40, 0);
    daySection.style.height = (innerHeight + dist) + 'px';
    daySection._dist = dist;
    dayScroll();
  }
  function dayScroll() {
    if (!day || !day.classList.contains('is-horizontal')) return;
    const r = daySection.getBoundingClientRect(), dist = daySection._dist || 0;
    const p = clamp(-r.top / Math.max(r.height - innerHeight, 1), 0, 1);
    $('.day-track', day).style.transform = `translate3d(${-p * dist}px,0,0)`;
    $('.day-bar span', day).style.transform = `scaleX(${p})`;
  }
  if (day) {
    addEventListener('scroll', dayScroll, { passive: true });
    addEventListener('resize', layoutDay);
    addEventListener('load', layoutDay);
    layoutDay();
  }

  // ---------- myth flip cards ----------
  $$('.myth').forEach(m => {
    const front = $('.layer.front', m), fact = $('.layer.fact', m);
    fact.inert = true;
    const flip = () => {
      const open = m.classList.toggle('is-open');
      front.inert = open; fact.inert = !open;
      $('button', open ? fact : front).focus({ preventScroll: true });
    };
    $$('.myth-hint', m).forEach(b => b.addEventListener('click', flip));
  });

  // ---------- tabs ----------
  $$('[role=tablist]').forEach(list => {
    const tabs = $$('[role=tab]', list);
    tabs.forEach(t => t.addEventListener('click', () => tabs.forEach(x => {
      const sel = x === t;
      x.setAttribute('aria-selected', sel);
      $('#' + x.getAttribute('aria-controls')).hidden = !sel;
    })));
  });

  // ---------- clue hotspots ----------
  const hp = $('#hot-panel');
  if (hp) $$('.hot').forEach(h => h.addEventListener('click', () => {
    $$('.hot').forEach(x => x.setAttribute('aria-pressed', x === h));
    hp.innerHTML = '<p class="tag">Clue ' + h.dataset.n + '</p><h3>' + h.dataset.title + '</h3><p>' + h.dataset.text + '</p>';
  }));

  // ---------- real / fake face slider ----------
  const faceSvg = $('.compare-art svg') || $('.face-wrap svg');
  if (faceSvg && $('#clr')) {
    const clr = $('#clr'), crr = $('#crr'), dl = $('#divl'), dk = $('#divk'), da = $('#divar');
    const setX = x => {
      x = clamp(x, 70, 350);
      clr.setAttribute('width', x); crr.setAttribute('x', x); crr.setAttribute('width', 420 - x);
      dl.setAttribute('x1', x); dl.setAttribute('x2', x); dk.setAttribute('cx', x);
      da.setAttribute('transform', 'translate(' + (x - 210) + ',0)');
    };
    let user = false, t = 0;
    const loop = () => { if (!user && !isCalm()) { t += 0.012; setX(210 + Math.sin(t) * 110); } requestAnimationFrame(loop); };
    const move = e => { user = true; const r = faceSvg.getBoundingClientRect(); setX((e.clientX - r.left) / r.width * 420); };
    faceSvg.addEventListener('pointermove', move);
    faceSvg.addEventListener('pointerdown', move);
    faceSvg.addEventListener('pointerleave', () => { user = false; });
    loop();
  }

  // ---------- survey (only if you publish real data in data.js) ----------
  const sv = $('#survey');
  if (sv && window.SURVEY && SURVEY.published && SURVEY.options.length) {
    const S = SURVEY, max = Math.max(...S.options.map(o => o.count));
    const rows = S.options.map(o => `<div class="sbar${o.correct ? ' sbar--correct' : ''}"><span class="bar-label">${o.label}</span><span class="bar-value">${o.count}</span><span class="bar-track"><i class="bar-fill" data-w="${(o.count / max) * 100}"></i></span></div>`).join('');
    const facts = S.facts.map(f => `<li class="finding"><div class="finding-count"><strong>${f.n}</strong><span>of ${S.total}</span></div><p>${f.label}</p></li>`).join('');
    $('#survey-inner').innerHTML = `<div class="survey">
      <figure class="chart"><figcaption><span class="chart-title">${S.question}</span><span class="chart-sub">Number of people out of ${S.total}</span></figcaption><div class="bars">${rows}</div><p class="chart-note">${S.takeaway}</p></figure>
      <div class="findings"><h3 style="margin-bottom:24px;font-size:var(--t-heading-sm)">What surprised us</h3><ul>${facts}</ul><span class="src-chip">Source: <strong>${S.source}</strong></span></div></div>`;
    $('#survey-title').textContent = `What ${S.total} people told us.`;
    $('#survey-sub').textContent = `We asked ${S.total} people${S.dates ? ' (' + S.dates + ')' : ''}. It is a small survey, not a diagnosis tool, but it shows why this site matters.`;
    sv.hidden = false;
    const barIO = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { $$('.bar-fill', e.target).forEach(b => b.style.width = b.dataset.w + '%'); barIO.unobserve(e.target); }
    }), { threshold: 0.3 });
    barIO.observe(sv);
  }

  // ---------- 2-minute self check ----------
  const qc = $('#selfcheck');
  if (qc) {
    const Q = [
      { q: 'Are your social media accounts set to private?', t: 'Make your accounts private', d: 'Public photos and videos are the raw material for fakes. Set Instagram, Facebook and TikTok to private and remove followers you do not know.' },
      { q: 'Does your family have a secret code word for emergencies?', t: 'Agree a family code word', d: 'Pick a word only your family knows. If a “relative” calls asking for urgent money, ask for the word. A cloned voice cannot guess it.' },
      { q: 'Is two-step verification turned on for WhatsApp, email and social media?', t: 'Turn on two-step verification', d: 'It stops people from taking over your account and using your real profile to trick your contacts.' },
      { q: 'Before sending money after a call or voice note, do you call the person back on a number you already have?', t: 'Always call back before paying', d: 'Hang up and call the saved number. Scammers rely on panic and a new number.' },
      { q: 'When a shocking video makes you angry or scared, do you pause before sharing it?', t: 'Pause before you share', d: 'Fakes are built to trigger strong feelings. Search the claim first. If trusted outlets are not reporting it, wait.' },
      { q: 'Do you ask before posting a friend’s photo, and expect the same from them?', t: 'Ask before you post', d: 'Make consent a habit in your friend group. Photos shared widely can be copied by anyone.' },
      { q: 'Do you know how to reverse-search an image, for example with Google Lens?', t: 'Learn reverse image search', d: 'Upload the image to Google Lens or TinEye. If it appears elsewhere with a different story, it is likely misused.' },
      { q: 'Do you know where to report in Pakistan if someone makes a fake of you?', t: 'Save the reporting numbers', d: 'FIA NR3C helpline 1991, and the Digital Rights Foundation helpline 0800-39393. Put them in your phone now. See the Get help page.' }
    ];
    let i = 0; const miss = [];
    const render = () => {
      if (i >= Q.length) {
        const yes = Q.length - miss.length;
        qc.innerHTML = `<p class="tag tag--fact">Your result</p><p class="score">${yes} of ${Q.length}</p>
          <p>${miss.length === 0 ? 'Excellent. You already do everything on the list. Share this site with a friend.' : 'Here is your short plan. Do one thing today, and the rest this week.'}</p>
          <ul class="result-list">${miss.map(m => `<li><b>${m.t}</b>${m.d}</li>`).join('')}</ul>
          <button class="btn btn--primary" id="again">Start again</button>`;
        $('#again').onclick = () => { i = 0; miss.length = 0; render(); };
        return;
      }
      qc.innerHTML = `<div class="q-progress"><i style="width:${(i / Q.length) * 100}%"></i></div>
        <p class="tag">Question ${i + 1} of ${Q.length}</p><p class="q-text">${Q[i].q}</p>
        <div class="q-opts"><button class="q-opt" data-a="1">Yes</button><button class="q-opt" data-a="0">No, or not sure</button></div>`;
      $$('.q-opt', qc).forEach(b => b.onclick = () => { if (b.dataset.a === '0') miss.push(Q[i]); i++; render(); });
    };
    render();
  }
})();


