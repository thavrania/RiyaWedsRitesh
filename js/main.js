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
    $('#rsvpName').value = guest;
  }

  /* ---------- Music (file if provided, otherwise a soft generated ambience) ---------- */
  const Music = (() => {
    let ctx, master, padTimer, melodyTimer, audioEl, useFile = null, playing = false, chordIdx = 0;
    const chords = [
      { pad: [146.83, 185.0, 220.0, 293.66], mel: [587.33, 739.99, 880.0, 659.25] },
      { pad: [123.47, 146.83, 185.0, 246.94], mel: [493.88, 587.33, 739.99, 659.25] },
      { pad: [98.0, 123.47, 146.83, 196.0], mel: [493.88, 587.33, 783.99, 659.25] },
      { pad: [110.0, 138.59, 164.81, 220.0], mel: [554.37, 659.25, 880.0, 739.99] }
    ];

    const buildImpulse = (c, secs = 3) => {
      const len = c.sampleRate * secs, buf = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
      }
      return buf;
    };

    const initCtx = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      const wet = ctx.createGain(); wet.gain.value = .55;
      const dry = ctx.createGain(); dry.gain.value = .6;
      const verb = ctx.createConvolver(); verb.buffer = buildImpulse(ctx);
      const delay = ctx.createDelay(1); delay.delayTime.value = .42;
      const fb = ctx.createGain(); fb.gain.value = .32;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      delay.connect(lp); lp.connect(fb); fb.connect(delay);
      const bus = ctx.createGain();
      bus.connect(dry); bus.connect(verb); bus.connect(delay);
      verb.connect(wet); delay.connect(wet);
      dry.connect(comp); wet.connect(comp); comp.connect(master); master.connect(ctx.destination);
      ctx.bus = bus;
      return true;
    };

    const voice = (freq, type, start, attack, hold, release, peak) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(peak, start + attack);
      g.gain.setValueAtTime(peak, start + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, start + attack + hold + release);
      o.connect(g); g.connect(ctx.bus);
      o.start(start); o.stop(start + attack + hold + release + .1);
    };

    const playChord = () => {
      const now = ctx.currentTime, c = chords[chordIdx % chords.length];
      c.pad.forEach((f, i) => {
        voice(f, 'sine', now, 2.2, 3.8, 3.2, .05);
        voice(f * 1.003, 'triangle', now, 2.6, 3.4, 3.2, .018 + i * .002);
      });
      chordIdx++;
    };

    const playBell = () => {
      const c = chords[(chordIdx - 1 + chords.length) % chords.length];
      if (Math.random() < .35) return;
      const f = c.mel[Math.floor(Math.random() * c.mel.length)], now = ctx.currentTime;
      voice(f, 'sine', now, .01, .05, 2.6, .075);
      voice(f * 2, 'sine', now, .01, .02, 1.4, .02);
    };

    const start = async () => {
      if (useFile === null) {
        try { useFile = (await fetch('assets/music.mp3', { method: 'HEAD' })).ok; } catch { useFile = false; }
      }
      if (useFile) {
        audioEl = audioEl || Object.assign(new Audio('assets/music.mp3'), { loop: true, volume: .5 });
        try { await audioEl.play(); playing = true; } catch { playing = false; }
        return playing;
      }
      if (!ctx && !initCtx()) return false;
      await ctx.resume();
      playChord();
      clearInterval(padTimer); clearInterval(melodyTimer);
      padTimer = setInterval(playChord, 6000);
      melodyTimer = setInterval(playBell, 750);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(.55, ctx.currentTime + 2.5);
      playing = true;
      return true;
    };

    const stop = () => {
      playing = false;
      if (useFile && audioEl) { audioEl.pause(); return; }
      if (!ctx) return;
      clearInterval(padTimer); clearInterval(melodyTimer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + .8);
      setTimeout(() => { if (!playing) ctx.suspend(); }, 1000);
    };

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

  /* ---------- Calendar, directions, sharing ---------- */
  const eventTitle = 'Riya weds Dr. Ritesh — Wedding Celebrations';
  const eventDesc = '16 Jan: Pallav Saatson 8:00 am, Haldi Carnival 11:30 am (dress code: Skyblue), Shaam Shandar – Laada (Sangeet) 6:00 pm. 17 Jan: Barat Aagman 12:00 pm, Hast Melap 2:00 pm.';
  const startUTC = '20270116T023000Z', endUTC = '20270117T113000Z';
  $('#gcalBtn').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(eventTitle)}&dates=${startUTC}/${endUTC}`
    + `&details=${encodeURIComponent(eventDesc)}&location=${encodeURIComponent(VENUE_QUERY)}`;
  $('#icsBtn').addEventListener('click', e => {
    e.preventDefault();
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RiyaWedsRitesh//EN', 'BEGIN:VEVENT',
      'UID:riya-weds-ritesh-2027@riyawedsritesh', `DTSTAMP:${startUTC}`, `DTSTART:${startUTC}`, `DTEND:${endUTC}`,
      `SUMMARY:${eventTitle}`, `DESCRIPTION:${eventDesc}`, `LOCATION:${VENUE_QUERY}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'Riya-Weds-Ritesh.ics'
    });
    document.body.appendChild(a); a.click(); a.remove();
  });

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

  /* ---------- Gallery (drop photos in assets/gallery/1.jpg … 6.jpg) ---------- */
  const captions = ['Forever begins', 'Two hearts, one story', 'Blessings of the elders', 'Joyful moments', 'Written in the stars', 'Happily ever after'];
  const shapes = ['a', 'b', 'c', 'd', 'a', 'b'];
  const grid = $('#galleryGrid');
  captions.forEach((cap, i) => {
    const n = i + 1;
    const placeholder = () => {
      const f = document.createElement('figure');
      f.className = `shot shot--ph shot--${shapes[i]} reveal`;
      f.innerHTML = `${SVG_ROSETTE}<span>${cap}</span>`;
      return f;
    };
    const slot = placeholder();
    grid.appendChild(slot);
    io.observe(slot);
    const img = new Image();
    img.alt = `Riya & Dr. Ritesh — ${cap}`;
    img.loading = 'lazy';
    img.onload = () => {
      const f = document.createElement('figure');
      f.className = 'shot reveal';
      f.appendChild(img);
      f.addEventListener('click', () => openLightbox(img.src, img.alt));
      slot.replaceWith(f);
      io.observe(f);
    };
    img.src = `assets/gallery/${n}.jpg`;
  });

  const lb = $('#lightbox');
  const openLightbox = (src, alt) => { $('img', lb).src = src; $('img', lb).alt = alt; lb.hidden = false; };
  lb.addEventListener('click', () => { lb.hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

  /* ---------- RSVP → WhatsApp ---------- */
  const form = $('#rsvpForm');
  const more = $('#rsvpMore');
  $$('input[name=attend]', form).forEach(r => r.addEventListener('change', () => {
    more.hidden = form.attend.value === 'no';
  }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = $('#rsvpError');
    const name = $('#rsvpName').value.trim();
    if (!name) {
      err.textContent = 'Please tell us your name.'; err.hidden = false; $('#rsvpName').focus(); return;
    }
    err.hidden = true;
    const attending = form.attend.value === 'yes';
    const events = $$('input[name=events]:checked', form).map(c => c.value);
    const lines = [
      '*RSVP — Riya & Dr. Ritesh Wedding*',
      `Name: ${name}`,
      `Response: ${attending ? 'Joyfully accepts 🎉' : 'Regretfully declines'}`
    ];
    if (attending) {
      lines.push(`Guests: ${form.guests.value}`);
      lines.push(`Events: ${events.length ? events.join(', ') : 'To be confirmed'}`);
    }
    const msg = form.message.value.trim();
    if (msg) lines.push(`Wishes: ${msg}`);
    const url = `https://wa.me/${HOST_WA}?text=${encodeURIComponent(lines.join('\n'))}`;
    $('#rsvpRetry').href = url;
    form.hidden = true;
    $('#rsvpThanks').hidden = false;
    $('#rsvpThanks').scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.open(url, '_blank', 'noopener');
  });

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
