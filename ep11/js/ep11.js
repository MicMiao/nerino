// Episode 11 · 明天天气怎么样？ (Che tempo farà domani?). Unit 12.
//
// Part 1, "Il meteo della Papera": 十二月十三号，星期天, the day before Monday's train to Beijing. The tadpole is packed:
//   明天我们去北京！ The Carp wraps a huge scarf round it: 北京太冷了！ 明天天气怎么样？ The Duck presents the weather on
//   her board, with a big sun over the map: 明天天气很好，不冷不热！ The Crab asks the Cat (who lives in Beijing):
//   昨天北京的天气怎么样？ Her phone shows her flat (the radiator left on full, 28°): 太热了！ 太热了？！ Then the street
//   outside (snow, -8°): 太冷了！ The sky darkens; the Dragonfly flies lower and lower: 今天会下雨！ 今天会下雨吗？
//   今天不会下雨。 (the Duck stamps 不会 on her board). The Turtle knows the old saying: 蜻蜓在下面……会下雨。
//   王小姐今天会来吗？ (Dr Wang, for a visit before the trip). The Duck, on the phone: 不会来，天气太冷了。 The Crab:
//   太冷了？你说不冷不热！ A drop lands on the Duck's beak: 下雨了！ Lotus-leaf umbrellas for everyone but her;
//   the Dragonfly stamps 会 over 不会: 我说会下雨！ The tadpole shivers. Question: 明天天气怎么样？
// Part 2, "多喝热水！": 下午五点, grey and cold. The Crab lights the stove (请坐，请喝茶！) and the Cat lies on top of it.
//   你身体怎么样？ 我身体不太好…… The Carp video-calls Dr Wang (an egret in a white coat): 王小姐，你好！ 你身体怎么样？
//   The Cat jumps in front of the phone and answers first (the third dialogue, word for word): 我身体不太好。天气太热了，
//   我不爱吃饭。 你多吃些水果，多喝水。 谢谢你，医生。 The Crab: 不是小猫！是小黑！ The doctor, to the tadpole: 我身体不太好。
//   天气太冷了…… 多喝热水！ and everyone: 多喝热水！ Hot water in the red snowman cup; fruit from the Dragonfly
//   (这是水果！ 你爱吃水果吗？ 爱吃……, with a yawn). The Turtle, who sleeps every winter: 小黑身体很好。天气太冷了，
//   小黑想睡觉。 The Duck changes her board at last: 明天会下雨，天气太冷了。 对不起。 没关系…… Can it go tomorrow?
//   小黑不去，我们不去！ The Cat: 没关系！我们北京见！ Snow; Monday, two o'clock, a whistle far away. The Cat goes off to
//   her train; the tadpole sleeps. 下集：我在睡觉呢！

import { createEpisode } from './episode-kit.js';
import { Actor, burst, flutter, hideTitleCard, makeHatchling, showTitleCard, sparkleAt, svg, wait, waddle } from './stage.js';

const $ = (sel) => document.querySelector(sel);
const scene = $('.scene');
const actors = $('#actors');
const props = $('#props');
const front = $('#front');
const HAN = /\p{Script=Han}/u;

// Everyone who speaks stays within x 210-1390 (visible on a 4:3 projector).
const GROUND = 716; // the bank
const CALL = [1240, 290]; // the call window (right of the live-mode banner, above the board)
const BOARD = [960, 440]; // the Duck's weather board: top left corner (260 × 180, legs down to the bank)
const ICON = [BOARD[0] + 200, BOARD[1] + 80]; // where the weather symbol sits on the board
const DUCK_AT = [1310, 712];
const TURTLE_AT = [330, 712];
const CARP_AT = [470, 628];
const STOVE = 760; // the little iron stove (Part 2), its top at y 632
const STOVE_TOP = 632;
const TAD_S = 1.12;
const UI = '"Atkinson Hyperlegible Next","Atkinson Hyperlegible",sans-serif';
const BRUSH = '"Ma Shan Zheng","Kaiti SC",serif';

const turtle = new Actor(actors, 'ch-turtle', { x: TURTLE_AT[0], y: TURTLE_AT[1], w: 260, h: 200 });
const duck = new Actor(actors, 'ch-duck', { x: DUCK_AT[0], y: DUCK_AT[1], w: 200, h: 218 });
const carp = new Actor(actors, 'ch-carp', { x: CARP_AT[0], y: CARP_AT[1], w: 300, h: 204, anchor: 'center' });
const crab = new Actor(actors, 'ch-crab', { x: 590, y: GROUND, w: 230, h: 186 });
const cat = new Actor(actors, 'ch-cat', { x: 920, y: GROUND, w: 190, h: 150 });
const tadpole = makeHatchling(actors, { x: 770, y: 640, w: 240 });
const fly = new Actor(actors, 'ch-dragonfly', { x: 700, y: 400, w: 190, h: 139 });
const STACK = [turtle, duck, carp, crab, cat, tadpole, fly];

// The tadpole has had all four legs since the end of Episode 9.
tadpole.setSymbol('tp-legs4');
tadpole.use.setAttribute('height', String((tadpole.w * 160) / 220));
const tadY = (s = tadpole.scale) => GROUND - 67 * s;

function put(a, [x, y], { visible = true, facing = 1, scale = 1 } = {}) {
  a.x = x;
  a.y = y;
  a.scale = scale;
  a.place();
  a.face(facing);
  a.show(visible);
  a.pose.style.transform = '';
  a.talkG.style.transform = '';
}
// Bottom-anchored actors walk with their feet at y.
async function walkTo(a, [x, y, scale = a.scale], ms = 1200, { facing = a.facing ?? 1, step = 300 } = {}) {
  a.face(facing);
  const stop = waddle(a, 4, step);
  await a.moveTo(x, y, ms, 'ease-in-out', scale);
  stop();
}
async function tadWalk(x, ms = 1000, facing = tadpole.facing, s = tadpole.scale) {
  tadpole.face(facing);
  const stop = waddle(tadpole, 5, 280);
  await tadpole.moveTo(x, tadY(s), ms, 'ease-in-out', s);
  stop();
}
// The fish (the Carp) are placed by their centre.
async function swimTo(a, x, y, ms = 1200, facing = a.facing, scale = a.scale) {
  a.face(facing);
  const stop = a.loop([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }], { duration: 320, direction: 'alternate' });
  await a.moveTo(x, y, ms, 'ease-in-out', scale);
  stop();
}
// The drawings look left (facing 1); -1 turns them to look right.
const look = (a, x) => a.face(x < a.x ? 1 : -1);
const lookAll = (x, who = [tadpole, crab, carp, cat]) => who.forEach((a) => look(a, x));
const hop = (a, height = 18) =>
  a.gesture([{ transform: 'translateY(0)' }, { transform: `translateY(-${height}px)` }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out' });
const puff = (a, k = 1.14) =>
  a.gesture([{ transform: 'scale(1)' }, { transform: `scale(${k}) rotate(-3deg)`, offset: 0.3 }, { transform: `scale(${k}) rotate(3deg)`, offset: 0.6 }, { transform: 'scale(1)' }], { duration: 700 });
const lean = (a, deg = -8) => a.gesture([{ transform: 'rotate(0)' }, { transform: `rotate(${deg}deg) translateY(4px)`, offset: 0.5 }, { transform: 'rotate(0)' }], { duration: 700, easing: 'ease-in-out' });
const shake = (a) => a.gesture([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(0)' }], { duration: 800 });
const droop = (a) => a.gesture([{ transform: 'translateY(0) scale(1, 1)' }, { transform: 'translateY(12px) scale(1.04, 0.9)', offset: 0.5 }, { transform: 'translateY(0) scale(1, 1)' }], { duration: 1000, easing: 'ease-in-out' });
const wiggle = (a, times = 3) =>
  a.gesture([{ transform: 'rotate(0)' }, ...Array.from({ length: times }, (_, i) => ({ transform: `rotate(${i % 2 ? 6 : -6}deg)` })), { transform: 'rotate(0)' }], { duration: 160 * (times + 1) });
const shiver = (a) =>
  a.gesture([{ transform: 'translateX(0)' }, ...Array.from({ length: 10 }, (_, i) => ({ transform: `translateX(${i % 2 ? 3 : -3}px)` })), { transform: 'translateX(0)' }], { duration: 900 });
const twitch = (a) =>
  a.gesture([{ transform: 'translateY(0) scaleY(1)' }, { transform: 'translateY(-3px) scaleY(1.04)' }, { transform: 'translateY(0) scaleY(0.98)' }, { transform: 'translateY(-4px) scaleY(1.05)' }, { transform: 'translateY(0) scaleY(1)' }], { duration: 900 });
const at = (ms, fn) => wait(Math.max(0, ms)).then(fn);
const centred = (el) => {
  el.style.transformBox = 'fill-box';
  el.style.transformOrigin = '50% 50%';
  return el;
};

// ---- The doctor, on the video call (a guest: always the AI voice) --------------------------------------

const callScenes = {
  hot: svg('g', {}, $('#phone-cat')),
  snow: svg('g', {}, $('#phone-cat')),
  clinic: svg('g', {}, $('#phone-cat')),
};
const doctor = new Actor(callScenes.clinic, 'ch-egret', { x: 0, y: 26, w: 210, h: 210, anchor: 'center' });

const ep = await createEpisode({
  id: 'ep11',
  unitPage: '#',
  parts: { 1: partOne, 2: partTwo },
  reset,
  viewTop: 110,
  // The Duck's tag goes left of the call window when it is open (not over it).
  tagSpot: (who) => (who === 'duck' && $('#phone').style.opacity === '1' ? [1060, 400] : null),
  extraRoles: { doctor: { role: 'doctor', it: 'La dottoressa Wang', zh: '王医生' } },
  rewind: true, // ← goes back one line, as often as the class wants to hear it again
});
ep.stage = { duck, turtle, crab, carp, tadpole, dragonfly: fly, cat, doctor };
const { sound, fx } = ep;

// Whoever speaks steps to the front of the crowd.
const say = (id, who, opts) => {
  if (who && who.el.parentNode === actors) actors.append(who.el);
  return ep.say(id, who, opts);
};

// ---- Small marks and effects --------------------------------------------------------------------

function above(actor, lift = 50) {
  if (actor === doctor) return [CALL[0] - 170, CALL[1] - 60];
  const [x, y] = actor.top();
  return [Math.max(260, Math.min(1340, x)), Math.max(190, y - lift)];
}
function pop(x, y, text, { size = 64, color = '#1c1b18', ms = 1800, font } = {}) {
  const holder = svg('g', { transform: `translate(${x} ${y})` }, fx);
  const q = svg('text', { class: 'bubble-q', 'text-anchor': 'middle', style: `font-size:${size}px; fill:${color}${font ? `; font-family:${font}` : ''}` }, holder);
  q.textContent = text;
  q.animate(
    [
      { transform: 'translateY(10px)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1, offset: 0.2 },
      { transform: 'translateY(-6px)', opacity: 1, offset: 0.8 },
      { transform: 'translateY(-14px)', opacity: 0 },
    ],
    { duration: ms, easing: 'ease-out' },
  ).finished.then(() => holder.remove(), () => holder.remove());
  return holder;
}
const mark = (x, y, text = '？') => pop(x, y, text);
const markOver = (a, text = '？', lift = 20) => mark(...above(a, lift), text);
function hearts(x, y, n = 4) {
  for (let i = 0; i < n; i++) at(i * 220, () => pop(x + (Math.random() - 0.5) * 90, y - Math.random() * 30, '♥', { size: 34 + Math.random() * 20, color: '#c8453a', ms: 1600 }));
}
function puffs(x, y, n = 4, spread = 50, fill = '#e9e2d0') {
  for (let i = 0; i < n; i++) {
    const c = centred(svg('circle', { cx: x + (Math.random() - 0.5) * spread, cy: y + (Math.random() - 0.5) * spread * 0.6, r: 9 + Math.random() * 8, fill, opacity: 0.95 }, fx));
    c.animate([{ transform: 'translate(0, 0) scale(0.6)', opacity: 0.95 }, { transform: `translate(${(Math.random() - 0.5) * 60}px, -40px) scale(2)`, opacity: 0 }], { duration: 800, delay: i * 50, easing: 'ease-out' }).finished.then(
      () => c.remove(),
      () => c.remove(),
    );
  }
}
// Steam rising from a cup, for a few seconds.
function steam(x, y, times = 5) {
  for (let i = 0; i < times; i++) at(i * 450, () => puffs(x + (Math.random() - 0.5) * 10, y, 1, 10, '#f1ecdf'));
}
// The video call: a window, with its dotted line to whoever holds the phone.
function showCall(on, who = carp) {
  const [cx, cy] = CALL;
  const px = who.x + (who.facing === -1 ? 0.12 : -0.12) * who.w * who.scale;
  const py = who.anchor === 'center' ? who.y : who.y - 0.5 * who.h * who.scale;
  $('#phone-signal').setAttribute('d', `M0 124C60 210 ${px - cx - 70} ${(py - cy) * 0.62} ${px - cx} ${py - cy - 20}`);
  return $('#phone').animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: 450, fill: 'forwards' }).finished.then(() => {
    $('#phone').style.opacity = on ? '1' : '0';
  });
}
function callShows(which, label) {
  Object.entries(callScenes).forEach(([k, g]) => (g.style.display = k === which ? '' : 'none'));
  $('#phone-label').textContent = label;
}
// Zzz over someone asleep, until the returned function is called.
function snoring(who = turtle, { dx = -40, sound: snore = true } = {}) {
  let on = true;
  (async () => {
    await wait(600);
    while (on) {
      if (snore) sound.snore();
      for (let i = 0; i < 2 && on; i++) {
        const [x, y] = above(who, 10);
        pop(x + dx - i * 22 * Math.sign(dx || 1), y - i * 22, 'Z', { size: 38, color: '#8f897b', ms: 1500 });
        await wait(800);
      }
      await wait(900);
    }
  })();
  return () => (on = false);
}
// A prop that moves by translate (outside) and turns or grows (inside), so neither disturbs the other.
function mover(parent, draw, { x = 0, y = 0 } = {}) {
  const outer = svg('g', {}, parent);
  const inner = centred(svg('g', {}, outer));
  draw(inner);
  const pose = { x, y, r: 0, s: 1 };
  const inside = (q) => `rotate(${q.r}deg) scale(${q.s})`;
  const apply = () => {
    outer.style.transform = `translate(${pose.x}px, ${pose.y}px)`;
    inner.style.transform = inside(pose);
  };
  apply();
  return {
    outer,
    inner,
    pose,
    set(p) {
      outer.getAnimations().forEach((a) => a.cancel());
      inner.getAnimations().forEach((a) => a.cancel());
      Object.assign(pose, p);
      apply();
    },
    show(on) {
      outer.style.opacity = on ? '1' : '0';
    },
    // To a new spot, in an arc if asked (arc = how high it rises).
    async to(p, ms = 700, { arc = 0, easing = 'ease-in-out' } = {}) {
      const from = { ...pose };
      const end = { ...pose, ...p };
      const f = (q) => `translate(${q.x}px, ${q.y}px)`;
      const frames = [{ transform: f(from) }];
      if (arc) frames.push({ transform: f({ x: (from.x + end.x) / 2, y: Math.min(from.y, end.y) - arc }), offset: 0.5 });
      frames.push({ transform: f(end) });
      const a = outer.animate(frames, { duration: ms, easing, fill: 'forwards' });
      const b = inner.animate([{ transform: inside(from) }, { transform: inside(end) }], { duration: ms, easing, fill: 'forwards' });
      const [ok] = await Promise.all([a.finished.then(() => true, () => false), b.finished.then(() => true, () => false)]);
      if (!ok) return false; // cancelled by a reset (← or a new playing): the reset has placed it already
      Object.assign(pose, end);
      apply();
      a.cancel();
      b.cancel();
      return true;
    },
  };
}

// ---- Sounds made here: rain on the pond, a far-away train whistle --------------------------------------

// The rain: filtered noise on the music bus (like the pond's ambience), so it keeps going while the class
// goes back with ←; reset() stops it.
let rainNoise = null;
function rainSound(on) {
  const ctx = sound.ctx;
  if (!ctx) return;
  if (on && !rainNoise) {
    const src = ctx.createBufferSource();
    src.buffer = sound.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2400;
    f.Q.value = 0.4;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    g.gain.setTargetAtTime(0.5, ctx.currentTime, 0.8);
    src.connect(f).connect(g).connect(sound.musicBus);
    src.start();
    rainNoise = { src, g };
  } else if (!on && rainNoise) {
    const { src, g } = rainNoise;
    g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
    setTimeout(() => src.stop(), 1600);
    rainNoise = null;
  }
}
function whistle(seconds = 1.6, peak = 0.12) {
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.08);
  g.gain.setValueAtTime(peak, t + seconds - 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  for (const freq of [740, 932, 1108]) {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq * 0.97, t);
    o.frequency.linearRampToValueAtTime(freq, t + 0.12);
    o.connect(g);
    o.start(t);
    o.stop(t + seconds + 0.05);
  }
  g.connect(sound.sfxBus);
}

// ---- The sky, the rain and the snow ---------------------------------------------------------------------

const sky = (() => {
  const g = $('#sky');
  const tint = svg('rect', { x: 0, y: 0, width: 1600, height: 1100, fill: '#6f7f88', opacity: 0 }, g);
  const clouds = svg('g', {}, g);
  const cloud = (x, y, k, fill) =>
    svg('path', { d: `M${x} ${y}c${-60 * k} 0 ${-80 * k} ${-50 * k} ${-30 * k} ${-60 * k}c${10 * k} ${-50 * k} ${90 * k} ${-60 * k} ${110 * k} ${-20 * k}c${30 * k} ${-40 * k} ${110 * k} ${-20 * k} ${100 * k} ${30 * k}c${60 * k} ${0} ${60 * k} ${50 * k} ${10 * k} ${50 * k}Z`, fill, opacity: 0.9 }, clouds);
  [cloud(260, 250, 1.3, '#9ca7aa'), cloud(760, 220, 1.6, '#8e999d'), cloud(1260, 260, 1.4, '#9ca7aa'), cloud(1000, 300, 1.0, '#a9b2b3'), cloud(470, 320, 1.0, '#a9b2b3')];
  const LEVELS = [
    { tint: 0, y: -320 },
    { tint: 0.12, y: -170 },
    { tint: 0.24, y: -80 },
    { tint: 0.34, y: 0 },
  ];
  let level = 0;
  return {
    set(n) {
      level = n;
      [tint, clouds].forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
      tint.setAttribute('opacity', String(LEVELS[n].tint));
      clouds.style.transform = `translateY(${LEVELS[n].y}px)`;
    },
    async to(n, ms = 2500) {
      const from = LEVELS[level];
      level = n;
      const a = tint.animate([{ opacity: from.tint }, { opacity: LEVELS[n].tint }], { duration: ms, fill: 'forwards' });
      const b = clouds.animate([{ transform: `translateY(${from.y}px)` }, { transform: `translateY(${LEVELS[n].y}px)` }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
      await Promise.all([a.finished.catch(() => {}), b.finished.catch(() => {})]);
    },
  };
})();
// Night falls (Part 2's ending): a dark blue veil over everything but the snow.
const dusk = (() => {
  const g = svg('g', { 'pointer-events': 'none' });
  scene.insertBefore(g, $('#rain'));
  const r = svg('rect', { x: 0, y: 0, width: 1600, height: 1100, fill: '#26364a', opacity: 0 }, g);
  return {
    set(o) {
      r.getAnimations().forEach((a) => a.cancel());
      r.setAttribute('opacity', String(o));
    },
    to(o, ms = 3000) {
      return r.animate([{ opacity: r.getAttribute('opacity') }, { opacity: o }], { duration: ms, fill: 'forwards' }).finished.then(
        () => r.setAttribute('opacity', String(o)),
        () => {},
      );
    },
  };
})();
// Rain and snow: drops at random places, each falling for ever (CSS); the layers fade in and out.
for (let i = 0; i < 95; i++) {
  const x = Math.random() * 1700 - 50;
  const y = 110 + Math.random() * 900;
  const l = svg('line', { x1: x, y1: y, x2: x - 7, y2: y + 30, stroke: '#7d929c', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0.75 }, $('#rain'));
  l.style.animationDelay = `${-Math.random() * 0.75}s`;
}
for (let i = 0; i < 120; i++) {
  const c = svg('circle', { cx: Math.random() * 1600, cy: 110 + Math.random() * 900, r: 2.5 + Math.random() * 4, fill: '#fbf8f1', stroke: '#c9c2b1', 'stroke-width': 0.8 }, $('#snow'));
  c.style.animationDelay = `${-Math.random() * 7}s`;
  c.style.animationDuration = `${5 + Math.random() * 4}s`;
}
const rain = (on) => {
  $('#rain').classList.toggle('on', on);
  rainSound(on);
};
const snow = (on) => $('#snow').classList.toggle('on', on);

// ---- The Duck's weather board: the map of China, Beijing, and a symbol (sun, rain, snow) -----------------

const board = (() => {
  const [x0, y0] = BOARD;
  const g = svg('g', { transform: `translate(${x0} ${y0})` }, props);
  svg('rect', { x: 34, y: 176, width: 10, height: GROUND - y0 - 176, fill: '#3e4b45' }, g);
  svg('rect', { x: 216, y: 176, width: 10, height: GROUND - y0 - 176, fill: '#3e4b45' }, g);
  const frame = svg('rect', { x: 0, y: 0, width: 260, height: 180, rx: 10, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 3 }, g);
  svg('rect', { x: 10, y: 36, width: 240, height: 134, rx: 6, fill: '#dfeee6' }, g);
  const head = svg('text', { x: 130, y: 28, 'text-anchor': 'middle', style: `font: 400 26px ${BRUSH}; fill:#e9c46a` }, g);
  head.textContent = '天气';
  // China, roughly (a 200 × 150 drawing, shrunk), and Beijing.
  const map = svg('g', { transform: 'translate(16 42) scale(0.82)' }, g);
  svg('path', { d: 'M10 92C20 76 36 66 52 62C66 50 84 52 100 44C112 34 128 34 140 26C152 14 172 8 190 18C196 30 186 40 176 46C170 54 162 60 164 70C170 80 166 92 172 102C170 118 160 132 144 140C128 148 112 146 100 140C88 144 72 140 62 130C46 128 32 122 22 110C14 104 8 98 10 92Z', fill: '#b9d1a8', stroke: '#6f8f5f', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, map);
  svg('ellipse', { cx: 120, cy: 150, rx: 6, ry: 4, fill: '#b9d1a8', stroke: '#6f8f5f', 'stroke-width': 2 }, map);
  svg('ellipse', { cx: 180, cy: 124, rx: 3, ry: 7, fill: '#b9d1a8', stroke: '#6f8f5f', 'stroke-width': 2 }, map);
  svg('circle', { cx: 150, cy: 70, r: 6, fill: '#c8453a', stroke: '#fbf8f1', 'stroke-width': 2 }, map);
  const bj = svg('text', { x: 118, y: 90, 'text-anchor': 'middle', style: `font: 400 22px ${BRUSH}; fill:#1c1b18` }, map);
  bj.textContent = '北京';
  // The symbol, top right of the screen.
  const icon = centred(svg('g', {}, props));
  const icons = {};
  {
    const s = (icons.sun = svg('g', { transform: `translate(${ICON[0]} ${ICON[1]})` }, icon));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      svg('line', { x1: 24 * Math.cos(a), y1: 24 * Math.sin(a), x2: 33 * Math.cos(a), y2: 33 * Math.sin(a), stroke: '#d9a93a', 'stroke-width': 4, 'stroke-linecap': 'round' }, s);
    }
    svg('circle', { r: 19, fill: '#e9c46a', stroke: '#b5862a', 'stroke-width': 2.5 }, s);
    svg('path', { d: 'M-8 4q8 7 16 0', fill: 'none', stroke: '#8a6420', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, s);
    svg('circle', { cx: -6, cy: -4, r: 2.2, fill: '#8a6420' }, s);
    svg('circle', { cx: 6, cy: -4, r: 2.2, fill: '#8a6420' }, s);
  }
  const cloudShape = (p) => svg('path', { d: 'M-30 6c-12 0-14-16-2-18c0-14 20-18 28-8c6-10 26-8 26 6c12 0 14 20 0 20Z', fill: '#9ca7aa', stroke: '#5d6f78', 'stroke-width': 2.5 }, p);
  {
    const r = (icons.rain = svg('g', { transform: `translate(${ICON[0]} ${ICON[1] - 6})` }, icon));
    cloudShape(r);
    svg('path', { d: 'M-18 16l-5 12M-2 16l-5 12M14 16l-5 12', stroke: '#2b6c9e', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, r);
  }
  {
    const n = (icons.snow = svg('g', { transform: `translate(${ICON[0]} ${ICON[1] - 6})` }, icon));
    cloudShape(n);
    [-18, 0, 18].forEach((dx) =>
      svg('path', { d: `M${dx} 16v14M${dx - 6} 19l12 8M${dx + 6} 19l-12 8`, stroke: '#5d6f78', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, n),
    );
  }
  {
    const q = (icons.q = svg('g', { transform: `translate(${ICON[0]} ${ICON[1]})` }, icon));
    const t = svg('text', { y: 18, 'text-anchor': 'middle', style: 'font: 700 54px "Noto Serif SC", serif; fill:#b3392b' }, q);
    t.textContent = '？';
  }
  const stamps = svg('g', {}, props);
  let now = 'sun';
  const showIcon = (kind) => {
    now = kind;
    Object.entries(icons).forEach(([k, e]) => (e.style.display = k === kind ? '' : 'none'));
  };
  return {
    reset(kind = 'sun') {
      icon.getAnimations().forEach((a) => a.cancel());
      showIcon(kind);
      stamps.replaceChildren();
      head.textContent = '天气';
    },
    get icon() {
      return now;
    },
    head(text) {
      head.textContent = text;
    },
    // The symbol pops off, the new one pops on.
    async swap(kind) {
      await icon.animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 220, easing: 'ease-in' }).finished.catch(() => {});
      showIcon(kind);
      sound.pop();
      sparkleAt(fx, ICON[0], ICON[1]);
      await icon.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }).finished.catch(() => {});
    },
    async flash() {
      await frame.animate([{ fill: '#3e4b45' }, { fill: '#e9c46a' }, { fill: '#3e4b45' }], { duration: 500, iterations: 2 }).finished.catch(() => {});
    },
    // Wiped off with a feather.
    async wipe() {
      sound.whoosh();
      await stamps.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).finished.catch(() => {});
      stamps.replaceChildren();
    },
    // A seal on the screen (不会, then 会 over it), lower right.
    stamp(symbol, dx = 0, { quiet = false } = {}) {
      if (!quiet) sound.stamp(); // quiet in reset(): the audio has not started yet
      const u = svg('use', { href: `#${symbol}`, x: BOARD[0] + 150 + dx, y: BOARD[1] + 104, width: 58, height: 58, transform: `rotate(${dx ? 6 : -8} ${BOARD[0] + 179 + dx} ${BOARD[1] + 133})` }, stamps);
      u.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    },
  };
})();

// ---- The stove (Part 2): a little iron stove on the bank, the Cat lies on top ----------------------------

const stove = (() => {
  const g = svg('g', {}, props);
  const glow = svg('circle', { cx: STOVE, cy: 650, r: 170, fill: '#f3c06b', opacity: 0, filter: 'url(#soft-12)' }, g);
  svg('rect', { x: STOVE - 40, y: GROUND - 16, width: 10, height: 16, fill: '#1c1b18' }, g);
  svg('rect', { x: STOVE + 30, y: GROUND - 16, width: 10, height: 16, fill: '#1c1b18' }, g);
  svg('rect', { x: STOVE - 46, y: STOVE_TOP + 6, width: 92, height: GROUND - STOVE_TOP - 20, rx: 8, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 3 }, g);
  svg('rect', { x: STOVE - 54, y: STOVE_TOP, width: 108, height: 12, rx: 4, fill: '#2b2a27', stroke: '#1c1b18', 'stroke-width': 2 }, g);
  const coals = svg('rect', { x: STOVE - 24, y: STOVE_TOP + 30, width: 48, height: 28, rx: 5, fill: '#5d5047', stroke: '#1c1b18', 'stroke-width': 2.5 }, g);
  svg('path', { d: `M${STOVE - 24} ${STOVE_TOP + 40}H${STOVE + 24}M${STOVE - 24} ${STOVE_TOP + 49}H${STOVE + 24}`, stroke: '#1c1b18', 'stroke-width': 2 }, g);
  return {
    show(on) {
      g.style.display = on ? '' : 'none';
    },
    lit(on) {
      glow.getAnimations().forEach((a) => a.cancel());
      coals.classList.toggle('coals', on);
      coals.setAttribute('fill', '#5d5047');
      glow.setAttribute('opacity', on ? '0.35' : '0');
      if (on) glow.animate([{ opacity: 0.3 }, { opacity: 0.42 }], { duration: 900, iterations: Infinity, direction: 'alternate' });
    },
  };
})();

// ---- Props that come and go: the suitcase, lotus-leaf umbrellas, the red snowman cup, the fruit --------------

const suitcase = mover(front, (g) => {
  svg('path', { d: 'M-14 -50V-60Q-14 -66 -8 -66H8Q14 -66 14 -60V-50', fill: 'none', stroke: '#5e2118', 'stroke-width': 5 }, g);
  svg('rect', { x: -38, y: -52, width: 76, height: 54, rx: 8, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 3 }, g);
  svg('path', { d: 'M-20 -52V2M20 -52V2', stroke: '#9c2f25', 'stroke-width': 3 }, g);
  svg('rect', { x: -26, y: -40, width: 30, height: 18, rx: 3, fill: '#e9c46a', stroke: '#b5862a', 'stroke-width': 1.5, transform: 'rotate(-8)' }, g);
  const t = svg('text', { x: -12, y: -26, 'text-anchor': 'middle', transform: 'rotate(-8)', style: `font: 400 13px ${BRUSH}; fill:#7a2618` }, g);
  t.textContent = '北京';
});
let leaves = [];
function leafOver(a, { dx = 0, lift = 20, size = 1 } = {}) {
  const [x, y] = a.top();
  const m = mover(front, (g) => {
    svg('path', { d: 'M0 0Q8 60 2 120', fill: 'none', stroke: '#4a5a4c', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    svg('ellipse', { cx: 0, cy: 0, rx: 80 * size, ry: 22 * size, fill: '#6f8f5f', stroke: '#3f5a3a', 'stroke-width': 3 }, g);
    svg('path', { d: `M0 0L${-70 * size} -4M0 0L${-40 * size} -16M0 0L${40 * size} -16M0 0L${70 * size} -4M0 0L${-46 * size} 14M0 0L${46 * size} 14`, stroke: '#3f5a3a', 'stroke-width': 1.8, opacity: 0.7 }, g);
  }, { x: x + dx, y: y - lift });
  m.inner.animate([{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.1) rotate(4deg)', offset: 0.7 }, { transform: 'scale(1) rotate(0)' }], { duration: 450, easing: 'ease-out' });
  sound.pop();
  leaves.push(m);
  return m;
}
// The Crab's red cup with a snowman (Episode 7), full of hot water.
const redCup = mover(front, (g) => {
  svg('path', { d: 'M26 -46Q48 -44 46 -26Q44 -12 22 -14', fill: 'none', stroke: '#5e2118', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  svg('path', { d: 'M-27 -56H27L21 -4Q0 4 -21 -4Z', fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
  svg('ellipse', { cx: 0, cy: -56, rx: 27, ry: 6, fill: '#e9f1f4', stroke: '#5e2118', 'stroke-width': 3 }, g);
  svg('circle', { cx: 0, cy: -20, r: 10, fill: '#fbf8f1' }, g);
  svg('circle', { cx: 0, cy: -35, r: 7, fill: '#fbf8f1' }, g);
  svg('rect', { x: -6, y: -46, width: 12, height: 7, rx: 2, fill: '#2b4c7e' }, g);
  svg('circle', { cx: -2.5, cy: -36, r: 1.2, fill: '#1c1b18' }, g);
  svg('circle', { cx: 2.5, cy: -36, r: 1.2, fill: '#1c1b18' }, g);
  svg('path', { d: 'M0 -34L6 -32L0 -31Z', fill: '#e07a3f' }, g);
});
const fruit = mover(front, (g) => {
  svg('path', { d: 'M-44 -18Q0 -70 44 -18', fill: 'none', stroke: '#8a6420', 'stroke-width': 5 }, g);
  svg('circle', { cx: -20, cy: -22, r: 15, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 2 }, g);
  svg('path', { d: 'M-20 -36q2 -8 8 -10', fill: 'none', stroke: '#4a5a4c', 'stroke-width': 2.5 }, g);
  svg('circle', { cx: 8, cy: -24, r: 14, fill: '#e9a03a', stroke: '#a86a1a', 'stroke-width': 2 }, g);
  svg('path', { d: 'M14 -30Q34 -40 40 -18Q30 -28 16 -22Z', fill: '#f0d25a', stroke: '#b5862a', 'stroke-width': 2 }, g);
  [[26, -14], [32, -8], [22, -6], [28, -2]].forEach(([cx, cy]) => svg('circle', { cx, cy, r: 5, fill: '#7a4a8a', stroke: '#4a2a5a', 'stroke-width': 1.2 }, g));
  svg('path', { d: 'M-46 -14H46L36 22H-36Z', fill: '#c99560', stroke: '#6b4422', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: 'M-42 -2H42M-38 10H38M-20 -14L-16 22M0 -14V22M20 -14L16 22', stroke: '#8a6420', 'stroke-width': 1.8, opacity: 0.7 }, g);
});

// ---- The tadpole's scarf and sleepy eyes (drawn on the tadpole itself, so they move and turn with it) ----------

const K = tadpole.w / 220;
const H0 = (tadpole.w * 140) / 220; // makeHatchling placed the drawing for the 220 × 140 hatchling
const loc = (sx, sy) => `${(-tadpole.w / 2 + sx * K).toFixed(1)} ${(-H0 / 2 + sy * K).toFixed(1)}`;
const scarf = (() => {
  const g = svg('g', {}, tadpole.talkG);
  svg('path', { d: `M${loc(58, 102)}L${loc(48, 136)}L${loc(64, 138)}L${loc(72, 104)}Z`, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: `M${loc(52, 120)}L${loc(67, 122)}`, stroke: '#fbf8f1', 'stroke-width': 4 }, g);
  svg('path', { d: `M${loc(32, 90)}Q${loc(72, 106)} ${loc(114, 86)}L${loc(116, 100)}Q${loc(72, 122)} ${loc(30, 104)}Z`, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: `M${loc(50, 96)}L${loc(48, 110)}M${loc(72, 100)}L${loc(72, 114)}M${loc(94, 96)}L${loc(96, 108)}`, stroke: '#fbf8f1', 'stroke-width': 4 }, g);
  return {
    show(on) {
      g.style.display = on ? '' : 'none';
    },
    async wrap() {
      g.style.display = '';
      sound.whoosh();
      await g.animate([{ opacity: 0, transform: 'translateY(-30px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 500, easing: 'ease-out' }).finished.catch(() => {});
    },
  };
})();
// Lids over the four-legged tadpole's eyes: 0 open, 1 shut.
const lids = [[56, 61, 12], [84, 57, 11]].map(([sx, sy, r]) => {
  const [cx, cy] = loc(sx, sy).split(' ').map(Number);
  const R = (r + 1.8) * K;
  const lid = svg('g', {}, tadpole.talkG);
  lid.style.transformBox = 'fill-box';
  lid.style.transformOrigin = '50% 0%';
  lid.style.transform = 'scaleY(0)';
  svg('ellipse', { cx, cy, rx: R, ry: R, fill: '#26332b' }, lid);
  svg('path', { d: `M${cx - R * 0.65} ${cy + 2}q${R * 0.65} ${R * 0.5} ${R * 1.3} 0`, fill: 'none', stroke: '#f1ecdf', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, lid);
  return lid;
});
let eyesNow = 0;
function eyes(to, ms = 500) {
  const from = eyesNow;
  eyesNow = to;
  return Promise.all(lids.map((l) => l.animate([{ transform: `scaleY(${from})` }, { transform: `scaleY(${to})` }], { duration: ms, fill: 'forwards' }).finished.catch(() => {})));
}
function eyesSet(v) {
  eyesNow = v;
  lids.forEach((l) => {
    l.getAnimations().forEach((a) => a.cancel());
    l.style.transform = `scaleY(${v})`;
  });
}
// A big yawn: eyes half shut, a little stretch.
async function yawn() {
  sound.sigh();
  await Promise.all([eyes(0.7, 600), tadpole.gesture([{ transform: 'scale(1, 1)' }, { transform: 'scale(0.96, 1.08)', offset: 0.5 }, { transform: 'scale(1, 1)' }], { duration: 1200, easing: 'ease-in-out' })]);
  await eyes(0, 400);
}

// ---- What the phone shows: the Cat's flat in Beijing (hot), the street outside (snow), Dr Wang's surgery -----

(() => {
  // The flat, with the radiator on full and the thermometer at 28°.
  const h = callScenes.hot;
  svg('rect', { x: -120, y: -120, width: 240, height: 240, fill: '#f6dcc0' }, h);
  svg('rect', { x: -120, y: 62, width: 240, height: 60, fill: '#d6b48a' }, h);
  svg('ellipse', { cx: -40, cy: 30, rx: 70, ry: 50, fill: '#f0a060', opacity: 0.45, filter: 'url(#soft-12)' }, h);
  svg('rect', { x: -88, y: 0, width: 96, height: 62, rx: 6, fill: '#efe9dc', stroke: '#8a7f6a', 'stroke-width': 3 }, h);
  svg('path', { d: 'M-72 4V58M-56 4V58M-40 4V58M-24 4V58M-8 4V58', stroke: '#c8453a', 'stroke-width': 4, opacity: 0.75 }, h);
  const heat = svg('g', { class: 'heat' }, h);
  [-70, -40, -10].forEach((x, i) => {
    const p = svg('path', { d: `M${x} -10q8 -10 0 -20t0 -20 0 -20`, fill: 'none', stroke: '#e07a3f', 'stroke-width': 3, 'stroke-linecap': 'round' }, heat);
    p.style.animationDelay = `${-i * 0.45}s`;
  });
  svg('rect', { x: 48, y: -82, width: 16, height: 100, rx: 8, fill: '#fbf8f1', stroke: '#8a7f6a', 'stroke-width': 2.5 }, h);
  svg('rect', { x: 52, y: -70, width: 8, height: 86, rx: 4, fill: '#c8453a' }, h);
  svg('circle', { cx: 56, cy: 24, r: 12, fill: '#c8453a', stroke: '#8a7f6a', 'stroke-width': 2.5 }, h);
  const t = svg('text', { x: 56, y: 70, 'text-anchor': 'middle', style: `font: 700 34px ${UI}; fill:#b3392b` }, h);
  t.textContent = '28°';
  // The window: snow in the street, -8°.
  const s = callScenes.snow;
  svg('rect', { x: -120, y: -120, width: 240, height: 240, fill: '#e7d7bf' }, s);
  svg('rect', { x: -84, y: -88, width: 130, height: 150, fill: '#9fb8c4', stroke: '#6b4422', 'stroke-width': 7 }, s);
  svg('path', { d: 'M-48 52Q-30 28 -8 40Q10 26 40 46V58H-78V50Q-62 40 -48 52Z', fill: '#fbf8f1' }, s);
  svg('path', { d: 'M-60 -40h22v50h-22ZM-6 -30h26v60h-26Z', fill: '#7d929c', opacity: 0.7 }, s);
  const flakes = svg('g', { class: 'call-snow' }, s);
  for (let i = 0; i < 22; i++) {
    const c = svg('circle', { cx: -78 + Math.random() * 118, cy: -60 + Math.random() * 100, r: 2 + Math.random() * 2.5, fill: '#fbf8f1' }, flakes);
    c.style.animationDelay = `${-Math.random() * 3}s`;
  }
  svg('path', { d: 'M-19 -88V62M-84 -14H46', stroke: '#6b4422', 'stroke-width': 6 }, s);
  svg('rect', { x: 62, y: -64, width: 14, height: 90, rx: 7, fill: '#fbf8f1', stroke: '#8a7f6a', 'stroke-width': 2.5 }, s);
  svg('rect', { x: 66, y: 0, width: 6, height: 20, rx: 3, fill: '#2b6c9e' }, s);
  svg('circle', { cx: 69, cy: 30, r: 10, fill: '#2b6c9e', stroke: '#8a7f6a', 'stroke-width': 2.5 }, s);
  const t2 = svg('text', { x: 62, y: 76, 'text-anchor': 'middle', style: `font: 700 32px ${UI}; fill:#2b4c7e` }, s);
  t2.textContent = '-8°';
  // The surgery: a pale wall with a red cross, and the doctor.
  const c = callScenes.clinic;
  svg('rect', { x: -120, y: -120, width: 240, height: 240, fill: '#eef3f1' }, c);
  svg('rect', { x: 52, y: -86, width: 40, height: 40, rx: 6, fill: '#fbf8f1', stroke: '#c9c2b1', 'stroke-width': 2 }, c);
  svg('path', { d: 'M72 -80V-52M58 -66H86', stroke: '#c8453a', 'stroke-width': 7 }, c);
  c.append(doctor.el);
})();
const callClip = svg('clipPath', { id: 'call-clip' }, $('#phone'));
svg('circle', { r: 112 }, callClip);
$('#phone-cat').setAttribute('clip-path', 'url(#call-clip)');
$('#phone').setAttribute('transform', `translate(${CALL[0]} ${CALL[1]})`);

// ---- Little scenes ------------------------------------------------------------------------------------

// The first raindrop, right on the Duck's beak.
async function firstDrop() {
  const [bx, by] = [duck.x - 62 * duck.scale, duck.y - 160 * duck.scale];
  const d = svg('path', { d: 'M0 -12Q8 0 0 6Q-8 0 0 -12Z', fill: '#7d929c', stroke: '#4d5f68', 'stroke-width': 1.5 }, fx);
  await d.animate([{ transform: `translate(${bx}px, 120px)` }, { transform: `translate(${bx}px, ${by}px)` }], { duration: 900, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
  d.remove();
  sound.plop();
  puffs(bx, by, 3, 20, '#b9c8cf');
}
// Small cups of tea pop up in front of the friends (and vanish after a while).
function teaFor(who) {
  who.forEach((a, i) =>
    at(i * 180, () => {
      const x = a.x - 50 * a.facing * a.scale;
      const y = a.anchor === 'center' ? a.y + 40 : a.y - 6;
      const u = svg('use', { href: '#cup', x: x - 20, y: y - 32, width: 40, height: 32 }, fx);
      u.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      sound.tap();
      steam(x, y - 40, 3);
      at(3200, () => u.remove());
    }),
  );
}

// ---- Resetting the scene ------------------------------------------------------------------------------

let stopZ = () => {};
let stopTadZ = () => {};
function reset(part) {
  STACK.forEach((a) => actors.append(a.el));
  scene.getAnimations().forEach((a) => a.cancel());
  stopZ();
  stopTadZ();
  leaves.forEach((m) => m.outer.remove());
  leaves = [];
  rainSound(false);
  $('#phone').getAnimations().forEach((a) => a.cancel());
  $('#phone').style.opacity = '0';
  callShows('hot', '北京 · Pechino');
  tadpole.lids.forEach((l) => (l.style.transform = 'scaleY(0)'));
  eyesSet(0);
  board.reset('sun');
  suitcase.show(false);
  fruit.show(false);
  redCup.show(false);
  dusk.set(0);
  snow(false);
  put(turtle, TURTLE_AT, { facing: -1, scale: 0.8 });
  put(duck, DUCK_AT, { facing: 1, scale: 0.8 });
  put(doctor, [0, 26], { facing: 1 });
  if (part === 1) {
    sky.set(0);
    rain(false);
    stove.show(false);
    stove.lit(false);
    scarf.show(false);
    put(carp, CARP_AT, { facing: -1, scale: 0.85 });
    put(crab, [620, GROUND], { facing: -1, scale: 0.85 });
    put(cat, [930, GROUND], { facing: 1, scale: 0.78 });
    put(tadpole, [-160, tadY(TAD_S)], { facing: -1, scale: TAD_S });
    put(fly, [700, 400], { facing: -1 });
  } else {
    // Five o'clock: grey sky, the rain has stopped. The board shows the rain (and the 会 stamp over 不会).
    sky.set(3);
    rain(false);
    board.reset('rain');
    board.stamp('seal-buhui', 0, { quiet: true });
    board.stamp('seal-hui', 26, { quiet: true });
    stove.show(true);
    stove.lit(false);
    scarf.show(true);
    put(carp, CARP_AT, { facing: -1, scale: 0.85 });
    put(crab, [610, GROUND], { facing: -1, scale: 0.85 });
    put(cat, [940, GROUND], { facing: 1, scale: 0.78 });
    put(tadpole, [-160, tadY(1)], { facing: -1, scale: 1 });
    put(fly, [930, 380], { facing: 1 });
    suitcase.set({ x: 1060, y: GROUND + 2, r: 0, s: 1 });
    suitcase.show(true);
  }
}

// ---- Part 1: the Duck's forecast ---------------------------------------------------------------------------

async function partOne() {
  sound.startAmbience();
  await ep.loadName();
  ep.prepareNameClips();
  const titleEl = $('#title-card');
  await showTitleCard(titleEl, ep.EP.title);
  await say('a_title', null, { subtitles: false, keep: 500 });
  await hideTitleCard(titleEl);
  let hover = flutter(fly);
  stopZ = snoring();

  // Sunday at the pond. A pale sky. Tomorrow is the train.
  sound.chime();
  await say('a_date', null);

  // The tadpole hops in with its suitcase.
  suitcase.set({ x: -100, y: GROUND + 2, r: 0, s: 1 });
  suitcase.show(true);
  await Promise.all([tadWalk(770, 2600, -1), suitcase.to({ x: 640 + 230, y: GROUND + 2 }, 2600)]);
  await hop(tadpole, 28);
  await say('a_tad_go', tadpole);
  await Promise.all([hop(crab, 14), hop(cat, 12), hop(carp, 10)]);

  // The Carp worries: Beijing is cold! A huge scarf.
  look(tadpole, carp.x);
  await swimTo(carp, 540, CARP_AT[1], 700, -1);
  await scarf.wrap();
  await say('a_carp_cold', carp);
  await shiver(tadpole);

  // So what will the weather be tomorrow? The Duck presents the forecast, like on television.
  look(tadpole, duck.x);
  await say('a_tad_q', tadpole);
  look(duck, BOARD[0]);
  await board.flash();
  await board.swap('sun');
  look(duck, 600);
  await Promise.all([puff(duck, 1.12), say('a_duck_tv', duck)]);
  sparkleAt(fx, ICON[0], ICON[1]);
  await Promise.all([hop(tadpole, 22), hop(crab, 12)]);

  // And in Beijing? The Crab asks the Cat, who lives there: her phone shows her flat.
  look(crab, cat.x);
  look(cat, crab.x);
  await say('a_crab_bj', crab);
  callShows('hot', '北京 · Pechino');
  sound.tap();
  await showCall(true, cat);
  await say('a_cat_hot', cat);
  lookAll(CALL[0], [tadpole, crab, carp]);
  look(fly, CALL[0]);
  await Promise.all([
    hop(tadpole, 14),
    puff(duck, 1.1),
    ep.sayAll('a_all_hot', [tadpole, duck, crab, carp, fly, turtle], { keep: 400 }),
  ]);
  stopZ();
  stopZ = snoring();
  // The radiator was left on full! She swipes: the street outside.
  await wait(400);
  sound.whoosh();
  callShows('snow', '北京 · Pechino');
  await say('a_cat_cold', cat);
  await showCall(false);
  look(cat, 600);
  // Even the Turtle shivers, in his sleep.
  stopZ();
  await shiver(turtle);
  await say('a_turtle_cold', turtle);
  stopZ = snoring();

  // Clouds come in. The Dragonfly flies lower, and lower, over the water.
  await sky.to(1, 2500);
  hover();
  await fly.moveTo(1110, 748, 1400, 'ease-in');
  let skim = fly.loop([{ transform: 'translateX(-40px) rotate(-4deg)' }, { transform: 'translateX(40px) rotate(4deg)' }], { duration: 900, direction: 'alternate', easing: 'ease-in-out' });
  look(fly, 300);
  await say('a_fly_rain', fly);
  look(tadpole, duck.x);
  await say('a_tad_rain', tadpole);
  look(duck, BOARD[0]);
  board.stamp('seal-buhui');
  await wait(400);
  look(duck, 600);
  await Promise.all([puff(duck, 1.12), say('a_duck_norain', duck)]);

  // The Turtle half-wakes: he knows the old saying.
  stopZ();
  await twitch(turtle);
  lookAll(turtle.x, [tadpole, crab, carp]);
  await say('a_turtle_low', turtle);
  markOver(tadpole, '？');
  skim();
  await sky.to(2, 2000);
  stopZ = snoring();

  // Will Dr Wang come today? The Duck answers the phone… and gives herself away.
  look(carp, duck.x);
  await say('a_carp_wang', carp);
  sound.ring();
  look(duck, 600);
  await wiggle(duck, 2);
  pop(duck.x - 70, duck.y - 190, '☎', { size: 48, color: '#2f6a5a' });
  await say('a_duck_cold', duck);
  look(crab, duck.x);
  await walkTo(crab, [800, GROUND], 900, { facing: -1, step: 200 });
  markOver(duck, '！');
  await Promise.all([puff(crab, 1.16), say('a_crab_catch', crab)]);
  await Promise.all([droop(duck), walkTo(crab, [620, GROUND], 1000, { facing: -1, step: 200 })]);

  // A drop. Right on her beak.
  await sky.to(3, 1600);
  await firstDrop();
  markOver(duck, '…');
  await wait(500);
  look(tadpole, duck.x);
  rain(true);
  await say('a_tad_yu', tadpole);
  // Lotus leaves for everyone… but the Duck.
  hover = flutter(fly);
  leafOver(tadpole, { dx: -10, lift: 30 });
  await wait(250);
  leafOver(crab, { lift: 30, size: 0.8 });
  await wait(250);
  leafOver(cat, { lift: 30, size: 0.8 });
  await wait(250);
  leafOver(carp, { lift: 10, size: 0.9 });
  await wait(250);
  leafOver(turtle, { dx: 20, lift: 20, size: 0.9 });
  await Promise.all([droop(duck), shake(duck)]);
  // The Dragonfly comes up from the water, and stamps 会 over the Duck's 不会.
  hover();
  await fly.moveTo(ICON[0] - 120, BOARD[1] + 60, 900, 'ease-out');
  hover = flutter(fly);
  look(fly, ICON[0]);
  board.stamp('seal-hui', 26);
  burst(fx, BOARD[0] + 205, BOARD[1] + 133, 8);
  await wait(400);
  look(fly, 600);
  await say('a_fly_told', fly);
  await board.swap('rain');

  // The tadpole shivers under its leaf. A yawn.
  await shiver(tadpole);
  await yawn();
  await say('a_tad_brr', tadpole);

  // 明天天气怎么样？ The board asks too.
  board.head('明天？');
  await board.swap('q');
  await board.flash();
  await say('a_ask', null, { keep: 300 });
  ep.showQuestion(); // stays up for the class to discuss: A, B or C?
  hover();
  stopZ();
  sound.stopAmbience(2);
  return [];
}

// ---- Part 2: 多喝热水！ ------------------------------------------------------------------------------------

async function partTwo() {
  sound.startAmbience();
  await ep.loadName();
  ep.prepareNameClips();
  let hover = flutter(fly);
  stopZ = snoring();
  await wait(600);
  sound.chime();
  await say('b_time', null);

  // The tadpole shuffles in, wrapped in its scarf, and the Crab lights the stove.
  await tadWalk(960 - 40, 2600, -1, 1);
  look(tadpole, STOVE);
  await shiver(tadpole);
  look(crab, STOVE);
  await walkTo(crab, [670, GROUND], 600, { facing: -1, step: 200 });
  sound.crack();
  puffs(STOVE, STOVE_TOP + 40, 6, 50, '#c9c2b1');
  stove.lit(true);
  sparkleAt(fx, STOVE, STOVE_TOP + 40);
  // The Cat takes the best place at once: on top of the stove.
  await walkTo(cat, [STOVE + 60, GROUND], 600, { facing: 1, step: 180 });
  await cat.moveTo(STOVE, STOVE_TOP + 2, 500, 'ease-out', 0.62);
  hearts(STOVE, STOVE_TOP - 90, 3);
  look(crab, tadpole.x);
  await say('b_crab_tea', crab);
  teaFor([tadpole, carp, crab, fly]);
  await wait(1200);

  // How are you? Not very well.
  look(carp, tadpole.x);
  await say('b_carp_body', carp);
  await shiver(tadpole);
  await say('b_tad_body', tadpole);
  markOver(carp, '！');

  // The Carp video-calls Dr Wang.
  sound.ring();
  look(carp, CALL[0]);
  callShows('clinic', '王医生');
  await showCall(true, carp);
  const bob = doctor.loop([{ transform: 'translateY(0) rotate(-2deg)' }, { transform: 'translateY(-5px) rotate(2deg)' }], { duration: 900, direction: 'alternate', easing: 'ease-in-out' });
  await say('b_carp_hi', carp);
  await say('b_doc_q', doctor);
  // The Cat jumps down and pushes in front of the phone, and answers first.
  await cat.moveTo(cat.x, STOVE_TOP - 40, 220, 'ease-out', 0.62);
  await walkTo(cat, [500, GROUND, 0.78], 900, { facing: -1, step: 160 });
  actors.append(cat.el);
  look(cat, CALL[0]);
  await say('b_cat_body', cat);
  await say('b_doc_fruit', doctor);
  await say('b_cat_thanks', cat);
  hearts(cat.x, cat.y - 140, 3);
  // Not you! The Crab pushes the Cat back to her stove, and the tadpole comes over.
  await Promise.all([puff(crab, 1.16), walkTo(crab, [600, GROUND], 500, { facing: 1, step: 160 })]);
  await say('b_crab_no', crab);
  await Promise.all([
    (async () => {
      await walkTo(cat, [STOVE + 60, GROUND], 900, { facing: -1, step: 180 });
      await cat.moveTo(STOVE, STOVE_TOP + 2, 400, 'ease-out', 0.62);
    })(),
    tadWalk(640 + 60, 1600, -1, 1),
  ]);
  actors.append(tadpole.el);
  look(tadpole, CALL[0]);
  await say('b_doc_q2', doctor);
  await shiver(tadpole);
  await say('b_tad_body2', tadpole);
  // The doctor's advice, the most famous in China.
  await say('b_doc_hot', doctor);
  bob();
  pop(CALL[0], CALL[1] + 170, '多喝热水！', { size: 56, color: '#b3392b', ms: 2600, font: BRUSH });
  await Promise.all([
    hop(crab, 14),
    hop(carp, 10),
    hop(duck, 10),
    ep.sayAll('b_all_hot', [duck, crab, carp, fly, cat, turtle], { keep: 400 }),
  ]);
  await showCall(false);

  // Hot water, in the red snowman cup.
  redCup.set({ x: crab.x - 40, y: GROUND - 40, r: 0, s: 0.2 });
  redCup.show(true);
  await redCup.to({ s: 1 }, 300, { easing: 'ease-out' });
  look(crab, tadpole.x);
  await say('b_crab_water', crab);
  await redCup.to({ x: tadpole.x - 40, y: GROUND + 6 }, 800, { arc: 70 });
  steam(tadpole.x - 40, GROUND - 60, 6);
  hearts(tadpole.x, tadpole.y - 120, 3);

  // Fruit, by Dragonfly express.
  hover();
  fruit.set({ x: 1700, y: 360, r: 0, s: 1 });
  fruit.show(true);
  put(fly, [1700, 260], { facing: 1 });
  sound.whoosh();
  await Promise.all([fly.moveTo(tadpole.x + 140, 380, 1400, 'ease-out'), fruit.to({ x: tadpole.x + 140, y: 480 }, 1400, { easing: 'ease-out' })]);
  hover = flutter(fly);
  look(fly, tadpole.x);
  await say('b_fly_fruit', fly);
  await fruit.to({ x: tadpole.x + 120, y: GROUND + 4 }, 600, { arc: 40 });
  sound.pop();
  hover();
  await fly.moveTo(930, 380, 700, 'ease-in-out');
  hover = flutter(fly);
  look(carp, tadpole.x);
  await say('b_carp_ai', carp);
  await yawn();
  await say('b_tad_ai', tadpole);
  await eyes(0.6, 600);

  // The Turtle wakes up: he knows this feeling. Every winter.
  stopZ();
  await twitch(turtle);
  lookAll(turtle.x, [crab, carp]);
  await say('b_turtle_ok', turtle);
  await say('b_turtle_sleep', turtle);
  await yawn();
  await eyes(0.6, 400);

  // The Duck, at last, the real forecast. Then she says sorry.
  look(duck, BOARD[0]);
  await board.wipe();
  await board.swap('snow');
  board.head('明天');
  look(duck, 600);
  await say('b_duck_true', duck);
  await droop(duck);
  look(duck, tadpole.x);
  await say('b_duck_sorry', duck);
  await say('b_tad_ok', tadpole);
  hearts(duck.x - 40, duck.y - 180, 3);

  // Can it go tomorrow? Then nobody goes.
  look(fly, tadpole.x);
  await say('b_fly_go', fly);
  await eyes(0.85, 800);
  look(crab, 600);
  await Promise.all([puff(crab, 1.14), say('b_crab_stay', crab)]);
  await Promise.all([hop(carp, 10), hop(duck, 10)]);
  // The Cat has to go home tomorrow. She'll wait for them in Beijing.
  await cat.moveTo(cat.x, STOVE_TOP - 30, 220, 'ease-out', 0.62);
  await walkTo(cat, [STOVE + 140, GROUND, 0.78], 700, { facing: -1, step: 180 });
  look(cat, tadpole.x);
  await say('b_cat_bj', cat);
  hearts(cat.x, cat.y - 130, 4);

  // Night. Snow. The tadpole falls asleep next to the stove, with its cup.
  await eyes(1, 1200);
  stopTadZ = snoring(tadpole, { dx: 50, sound: false });
  stopZ = snoring();
  snow(true);
  await dusk.to(0.38, 3500);
  await wait(1200);

  // Monday, two o'clock. Far away, the train whistles. The Cat goes off to catch it, waving.
  await say('b_mon', null);
  whistle(1.8, 0.05);
  await wait(400);
  look(cat, 1700);
  await hop(cat, 14);
  await walkTo(cat, [1750, GROUND], 3200, { facing: -1, step: 220 });
  await wait(400);
  whistle(1.4, 0.03);
  await wait(1800);

  const nextEl = $('#title-card');
  await showTitleCard(nextEl, ep.EP.next);
  await say('b_next', null, { subtitles: false, keep: 1500 });
  hover();
  stopZ();
  stopTadZ();
  sound.stopAmbience(2.5);
}

// ---- The start screen: has the class chosen the name yet? -----------------------------------

async function nameStatus() {
  const el = $('#name-status');
  const n = await ep.loadName();
  if (!n) return;
  const show = (ready, total) => {
    el.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = `${n.zh} ${n.display}`;
    el.append('Il nome: ', strong, ready === total ? ' · voci pronte ✓' : ` · preparo le voci ${ready}/${total}… (se non sono pronte, quelle battute restano mute)`);
  };
  show(0, Object.values(ep.EP.lines).filter((l) => l.name).length);
  ep.prepareNameClips(show);
}

// Behind the start screen: the pond as Part 1 begins.
reset(1);
