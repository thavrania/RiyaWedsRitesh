(() => {
  'use strict';

  const WEDDING = new Date('2027-01-17T12:00:00+05:30');
  const HOST_WA = '919879135706';
  const VENUE_QUERY = 'The Champasik Regency, Rajkot Highway, Pithadiya, Jetpur, Gujarat 360370';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG_ROSETTE = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#rosette"/></svg>';

  /* ---------- Decorations ---------- */
  $$('[data-orn]').forEach(el => { el.innerHTML = SVG_ROSETTE; });
  $$('.has-corners').forEach(sec => {
    ['tl', 'tr', 'bl', 'br'].forEach(pos => {
      const c = document.createElement('div');
      c.className = `corner corner--${pos}`;
      c.setAttribute('aria-hidden', 'true');
      c.innerHTML = '<svg viewBox="0 0 160 160"><use href="#corner"/></svg>';
      sec.prepend(c);
    });
  });

  /* ---------- Personalised guest link: ?guest=Name ---------- */
  const params = new URLSearchParams(location.search);
  const guest = (params.get('guest') || params.get('to') || '').trim().slice(0, 60);
  if (guest) {
    $('#splashGuest').textContent = `Dear ${guest},`;
    $('#splashGuest').hidden = false;
    $('#heroGuest').textContent = `Dear ${guest}, you are cordially invited`;
    $('#heroGuest').hidden = false;
  }

  /* ---------- Music: plays assets/music.mp3 on loop ---------- */
  const Music = (() => {
    const audio = Object.assign(new Audio('assets/music.mp3'), { loop: true, volume: .5, preload: 'auto' });
    let playing = false;
    const start = async () => {
      try { await audio.play(); playing = true; } catch { playing = false; }
      return playing;
    };
    const stop = () => { audio.pause(); playing = false; };
    return { start, stop, get playing() { return playing; } };
  })();

  const musicBtn = $('#musicBtn');
  const setMusicUI = on => {
    musicBtn.classList.toggle('playing', on);
    musicBtn.setAttribute('aria-pressed', String(on));
  };
  musicBtn.addEventListener('click', async () => {
    if (Music.playing) { Music.stop(); setMusicUI(false); }
    else setMusicUI(await Music.start());
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && Music.playing) { Music.stop(); setMusicUI(false); }
  });

  /* ---------- Splash ---------- */
  const splash = $('#splash');
  const openInvite = async withMusic => {
    document.body.classList.remove('locked');
    splash.classList.add('gone');
    window.scrollTo(0, 0);
    $$('#hero .reveal').forEach(el => el.classList.add('in'));
    setTimeout(() => splash.remove(), 1400);
    if (withMusic) setMusicUI(await Music.start());
  };
  $('#openBtn').addEventListener('click', () => openInvite(true));
  $('#openMute').addEventListener('click', () => openInvite(false));

  /* ---------- Scroll reveal, nav ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => { if (!el.closest('#hero')) io.observe(el); });

  /* ---------- Scratch-to-reveal wedding date ---------- */
  const dateEl = $('.hero__date');
  if (dateEl && !reduceMotion) (document.fonts?.ready || Promise.resolve()).then(() => {
    const cv = document.createElement('canvas');
    cv.className = 'scratch-cv';
    cv.setAttribute('aria-hidden', 'true');
    dateEl.appendChild(cv);
    const g = cv.getContext('2d', { willReadFrequently: true });
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = dateEl.clientWidth, h = dateEl.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    g.scale(dpr, dpr);

    // gold foil
    const foil = g.createLinearGradient(0, 0, w, h);
    foil.addColorStop(0, '#8a6a22'); foil.addColorStop(.25, '#e8c66a');
    foil.addColorStop(.5, '#fff2c4'); foil.addColorStop(.75, '#d9a73f'); foil.addColorStop(1, '#8a6a22');
    g.fillStyle = foil; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 6; i++) {          // speckle texture
      g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.18)' : 'rgba(90,60,10,.18)';
      g.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2);
    }
    g.fillStyle = 'rgba(74,48,8,.85)';
    g.font = '600 .72rem "Cinzel", "Times New Roman", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('✦  SCRATCH TO REVEAL  ✦', w / 2, h / 2);

    g.globalCompositeOperation = 'destination-out';
    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = 34;

    let last = null, finished = false, checkAt = 0;
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height }; };
    const cleared = () => {
      const d = g.getImageData(0, 0, cv.width, cv.height).data;
      let n = 0, total = 0;
      for (let i = 3; i < d.length; i += 4 * 24) { total++; if (d[i] < 128) n++; }
      return n / total;
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      cv.classList.add('done');
      setTimeout(() => cv.remove(), 1000);
    };
    const draw = e => {
      if (!last || finished) return;
      const p = pos(e);
      g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke();
      last = p;
      const now = performance.now();
      if (now - checkAt > 150) { checkAt = now; if (cleared() > .5) finish(); }
    };
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture(e.pointerId);
      last = pos(e);
      g.beginPath(); g.arc(last.x, last.y, 17, 0, Math.PI * 2); g.fill();
    });
    cv.addEventListener('pointermove', draw);
    const end = () => { last = null; if (!finished && cleared() > .5) finish(); };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
  });

  const nav = $('#nav');
  const hero = $('#hero');
  const onScroll = () => nav.classList.toggle('show', scrollY > hero.offsetHeight * .6);
  addEventListener('scroll', onScroll, { passive: true });

  const links = $$('.nav__links a');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => {
        const active = a.getAttribute('href') === `#${e.target.id}`;
        a.classList.toggle('active', active);
        if (active) a.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* ---------- Countdown ---------- */
  const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  const setVal = (el, v) => {
    const t = String(v).padStart(2, '0');
    if (el.textContent !== t) {
      el.textContent = t;
      el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
    }
  };
  const tickCountdown = () => {
    let diff = WEDDING - Date.now();
    if (diff <= 0) {
      $('#count').hidden = true;
      const msg = $('#cdMsg');
      msg.hidden = false;
      msg.textContent = Date.now() < WEDDING.getTime() + 864e5 ? 'Today we celebrate!' : 'Thank you for celebrating with us';
      clearInterval(timer);
      return;
    }
    const s = Math.floor(diff / 1000);
    setVal(cd.d, Math.floor(s / 86400));
    setVal(cd.h, Math.floor(s % 86400 / 3600));
    setVal(cd.m, Math.floor(s % 3600 / 60));
    setVal(cd.s, s % 60);
  };
  const timer = setInterval(tickCountdown, 1000);
  tickCountdown();

  /* ---------- Directions, sharing ---------- */
  $('#dirBtn').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(VENUE_QUERY)}`;

  const shareUrl = location.origin && location.origin !== 'null' ? location.origin + location.pathname : location.href;
  $('#waShare').href = `https://wa.me/?text=${encodeURIComponent(`You are cordially invited to the wedding of Riya & Dr. Ritesh — 16 & 17 January 2027, The Champasik Regency, Jetpur.\n${shareUrl}`)}`;
  $('#copyBtn').addEventListener('click', async e => {
    const btn = e.currentTarget;
    try { await navigator.clipboard.writeText(shareUrl); }
    catch {
      const t = Object.assign(document.createElement('textarea'), { value: shareUrl });
      document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    }
    btn.textContent = 'Link Copied ✓';
    setTimeout(() => { btn.textContent = 'Copy Link'; }, 2200);
  });

  /* ---------- RSVP: one-tap WhatsApp message ---------- */
  const rsvpText = `We are joining the ceremony of Riya & Dr. Ritesh 🎉${guest ? `\n— ${guest}` : ''}`;
  const rsvpUrl = `https://wa.me/${HOST_WA}?text=${encodeURIComponent(rsvpText)}`;
  $('#rsvpBtn').href = rsvpUrl;
  $('#rsvpRetry').href = rsvpUrl;
  $('#rsvpBtn').addEventListener('click', () => { $('#rsvpThanks').hidden = false; });

  /* ---------- Falling petals ---------- */
  if (!reduceMotion) {
    const cv = $('#petals'), g = cv.getContext('2d');
    const colors = ['#f0d58c', '#e9b8a6', '#f7e6c4', '#d9a0a0', '#c9a24b'];
    let W, H, petals = [];
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const make = (fresh) => ({
      x: Math.random() * innerWidth, y: fresh ? -20 : Math.random() * innerHeight,
      s: 5 + Math.random() * 7, v: .35 + Math.random() * .7, sw: Math.random() * Math.PI * 2,
      sp: .01 + Math.random() * .02, r: Math.random() * Math.PI * 2, rs: (Math.random() - .5) * .03,
      c: colors[Math.floor(Math.random() * colors.length)], o: .25 + Math.random() * .4
    });
    resize();
    addEventListener('resize', resize);
    const count = innerWidth < 600 ? 12 : 22;
    petals = Array.from({ length: count }, () => make(false));
    const frame = () => {
      g.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of petals) {
        p.y += p.v; p.sw += p.sp; p.r += p.rs;
        p.x += Math.sin(p.sw) * .6;
        if (p.y > innerHeight + 20) Object.assign(p, make(true));
        g.save();
        g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = p.o; g.fillStyle = p.c;
        g.beginPath(); g.ellipse(0, 0, p.s * .45, p.s, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      requestAnimationFrame(frame);
    };
    frame();
  }
})();
