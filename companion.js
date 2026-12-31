'use strict';
/* The everyday things: humming, gifts that stay, breathing, bedtime and a note a day. Everything is kept on this device only. */
(() => {
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  state.gifts = state.gifts || []; state.days = state.days || []; state.sound = state.sound !== false;
  const GIFTS = { scarf: ['🧣', 'Scarf', 'Oh. It’s warm. I’m never taking it off. Probably.'], blanket: ['🧶', 'Quilt', 'There’s room under here. I’m just saying.'], flower: ['🌼', 'Flowers', 'You picked these? For the room? For me in the room?'], honey: ['🍯', 'Honey', 'I will have one spoon. A reasonable spoon. A large one.'], book: ['📘', 'Storybook', 'Read it later? I like the parts where you do the voices.'], balloon: ['🎈', 'Balloon', 'It keeps looking at the window. I told it to stay.'] };
  const NOTES = ['You don’t have to do anything big today.', 'I looked out the window and thought you’d like that cloud.', 'Drink some water. I’ll wait.', 'It’s all right if today was only an ordinary day.', 'I saved you the soft side of the rug.', 'Slow is still moving.', 'Have you stretched? I did. Once.', 'Someone would be glad to hear from you today. Maybe send them a hello.', 'You can leave your shoulders down now.', 'I practised a new hum. It is mostly the old hum.', 'Open a window if you can. New air is nice.', 'Not everything needs an answer tonight.', 'You did show up. That counts.', 'Eat something warm if you haven’t.', 'The kettle and I think you’re doing fine.', 'Rest is not a prize you have to earn.', 'Tell me nothing. Just sit a while.', 'I like how the room sounds when you’re in it.', 'Go outside for one minute. Tell the sky I said hi.', 'Small things still happened today. Some were good.', 'If it’s heavy, you can share it with a person who cares about you.'];
  const say2 = (a, b) => { $('speaker').textContent = 'MISO'; $('line').textContent = a; $('subline').textContent = b; };
  const float = (char, left) => { const e = document.createElement('span'); e.className = 'float'; e.textContent = char; e.style.left = left + '%'; e.style.top = '40%'; $('scene').append(e); setTimeout(() => e.remove(), 2600); };

  /* ---------- soft sounds ---------- */
  let ac = null, out = null;
  function audio() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = state.sound ? 1 : 0; const low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 1400; out.connect(low).connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; }
  function note(freq, when, len, vol = .09) { const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = freq; o2.frequency.value = freq / 2; v.frequency.value = 5; vg.gain.value = freq * .006; v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + .12); g.gain.linearRampToValueAtTime(vol * .7, when + len * .7); g.gain.linearRampToValueAtTime(0, when + len); o.connect(g); o2.connect(g); g.connect(out); for (const n of [o, o2, v]) { n.start(when); n.stop(when + len + .05); } }
  const TUNES = [[0, 2, 4, 2, 0, -3, 0], [4, 4, 5, 4, 2, 0, 2], [0, 4, 7, 5, 4, 2, 4], [2, 0, -3, 0, 2, 4, 2, 0], [7, 5, 4, 2, 4, 5, 4]];
  function hum(tune = TUNES[Math.random() * TUNES.length | 0], slow = 1) {
    if (document.hidden) return; audio(); let t = ac.currentTime + .05; const start = t;
    tune.forEach((s, i) => { const len = (i === tune.length - 1 ? 1.3 : .55) * slow; note(262 * Math.pow(2, s / 12), t, len * 1.05); t += len; });
    Room.hum(t - start); for (let i = 0; i < 4; i++) setTimeout(() => float(i % 2 ? '♪' : '♫', 38 + Math.random() * 24), i * 700);
  }
  const busy = () => mode || $('start').classList.contains('hidden') === false;
  let mode = null; // 'sleep' or 'breathe'
  (function idle() { setTimeout(() => { if (!busy() && !document.hidden) hum(); idle(); }, 30000 + Math.random() * 45000); })();

  /* ---------- gifts ---------- */
  function drawTray() {
    $('tray').replaceChildren(...Object.entries(GIFTS).map(([k, [icon, name]]) => { const b = document.createElement('button'), i = document.createElement('span'), has = state.gifts.includes(k); i.textContent = icon; i.setAttribute('aria-hidden', 'true'); b.append(i, name); b.setAttribute('aria-pressed', has);
      b.onclick = () => { wake(); if (has) { state.gifts = state.gifts.filter(x => x !== k); say2('Okay. I’ll put it somewhere safe.', 'You can bring it out again whenever you like.'); } else { state.gifts.push(k); Room.react('gift'); heart(); say2(GIFTS[k][2], 'He will have it next time too.'); addMemory('You gave him: ' + name.toLowerCase(), 'It stays in the room.'); } Room.give(state.gifts); save(); update(); drawTray(); }; return b; }));
  }

  /* ---------- breathing and bedtime ---------- */
  let raf = 0, lull = 0;
  function stopBreath(done) { cancelAnimationFrame(raf); mode = null; Room.breathe(null); $('breath').hidden = true; if (done) { say2('That was nice. Your shoulders look further from your ears.', 'He liked doing it with you.'); addMemory('A slow minute', 'You breathed together.'); save(); update(); } }
  function breathe() {
    if (mode === 'breathe') return stopBreath(false); wake(); mode = 'breathe'; audio(); $('breath').hidden = false; say2('With me. In... and slowly out.', 'Tap “Breathe together” again to stop.'); $('scene').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const t0 = performance.now(); let last = '';
    const tick = now => { const t = (now - t0) / 1000; if (t >= 60) return stopBreath(true); const c = t % 10, inhale = c < 4, v = inhale ? (1 - Math.cos(c / 4 * Math.PI)) / 2 : (1 + Math.cos((c - 4) / 6 * Math.PI)) / 2, word = inhale ? 'breathe in' : 'and out'; Room.breathe(v); if (word !== last) { last = word; $('breathWord').textContent = word; note(inhale ? 294 : 220, ac.currentTime, inhale ? 3.6 : 5.4, .045); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  function wake() { if (mode === 'breathe') stopBreath(false); if (mode !== 'sleep') return; mode = null; clearInterval(lull); Room.sleep(false); $('sleepLabel').textContent = 'Tuck him in'; $('sceneCaption').textContent = 'HE’S UP, SORT OF'; }
  function bedtime() {
    if (mode === 'sleep') { wake(); say2('Mm. Five more minutes. ...Oh, it’s you. Hi.', 'He doesn’t mind being woken by you.'); return; }
    wake(); mode = 'sleep'; Room.sleep(true); $('sleepLabel').textContent = 'Wake him gently'; $('sceneCaption').textContent = 'SHH'; say2('Goodnight. Stay till I drift off?', 'A soft lullaby plays. Put the phone down whenever you like.');
    let n = 0; const lullaby = () => { if (document.hidden) return; audio(); let t = ac.currentTime + .1; [4, 2, 0, 2, 0, -3, -5, 0].forEach((s, i) => { note(196 * Math.pow(2, s / 12), t, 1.15, Math.max(.02, .065 - n * .007)); t += i === 7 ? 1.6 : 1; }); float('z', 56); n++; };
    lullaby(); lull = setInterval(() => { if (n > 6) { clearInterval(lull); return; } lullaby(); }, 11000);
  }

  $('tray').hidden = true;
  document.querySelectorAll('[data-extra]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.extra; if (k === 'gift') { $('tray').hidden = !$('tray').hidden; drawTray(); if (!$('tray').hidden) $('tray').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } else if (k === 'breathe') breathe(); else bedtime(); }));
  document.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', wake, true));
  Room.onStroke(() => { if (mode === 'breathe') return; wake(); action('pet'); });
  const soundLabel = () => { $('soundBtn').textContent = state.sound ? 'SOUND ON' : 'SOUND OFF'; $('soundBtn').setAttribute('aria-pressed', !state.sound); };
  $('soundBtn').onclick = () => { state.sound = !state.sound; if (out) out.gain.value = state.sound ? 1 : 0; soundLabel(); save(); };

  /* ---------- once a day ---------- */
  function arrive() {
    if (!state.days.includes(today())) { state.days.push(today()); if (state.days.length > 2000) state.days.shift(); }
    $('days').textContent = state.days.length; const d = new Date(), i = Math.floor((d - d.getTimezoneOffset() * 60000) / 86400000) % NOTES.length; $('noteText').textContent = NOTES[i]; $('note').hidden = false; save();
  }
  $('begin').addEventListener('click', () => { arrive(); audio(); setTimeout(() => hum(TUNES[0]), 2600); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ac) ac.suspend(); } else { if (ac) ac.resume(); if ($('start').classList.contains('hidden')) arrive(); } });
  Room.give(state.gifts); soundLabel(); $('days').textContent = Math.max(1, state.days.length);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
