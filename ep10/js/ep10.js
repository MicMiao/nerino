// Episode 10 · 现在几点？ (Che ore sono?). Unit 11.
//
// Part 1, "Il treno delle due": 十二月九号，星期三, at the pond's little railway station. The tadpole is off to Beijing:
//   今天我们去北京！ The Duck, now selling tickets: 去北京？下午两点！ 下午二点？ 不是二点，是两点！ 现在几点？ The Turtle,
//   asleep on the bench, opens his pocket watch: 现在十点十分。 (true: the big station clock says so too). 中午几点吃饭？
//   十二点吃饭。 我们十二点吃饭，两点去北京！ Time passes on the station clock, but every time someone asks the Turtle,
//   his watch says 十点十分 (the class sees the difference; the friends never look at the clock behind them). The
//   Crab's tummy is a better clock: 十二点！吃饭！ The Dragonfly delivers the Duck a new computer (这是你的电脑！
//   我的电脑！) with a film about Beijing on it (电脑里有什么？ 有一个北京的电影！ 我们看电影！). 现在几点？ 十点十分。 They
//   watch, backs to the clock; at 1:50 the train glides in behind them. Question: 现在几点？ (the station clock and
//   the watch side by side).
// Part 2, "L'orologio fermo": the Carp's grandson calls (奶奶，爸爸什么时候回家？下午五点。我们什么时候去看电影？
//   六点三十分。现在几点？现在两点！). 两点？！ The whistle: the train leaves without them. 我们不能去北京…… The Dragonfly
//   asks again (十点十分), listens to the watch: no tick. 十点十分？不是十点十分！ The Cat points at the clock: 你们看！
//   两点零五分！ The Turtle understands: 十点十分……五十年！ (that is why he is always late) 小黑，对不起…… 没关系。 The
//   Crab fixes it (我看看。好了！), tick-tock: 现在两点十分！ The next train: 去北京？星期一，下午两点！ 两点！不是二点！
//   我星期一去北京。你想在北京住几天？住三天。小黑，星期五前能回家吗？能！ 星期一，我回家！ Tickets for everyone:
//   我们星期一去北京！ A cold wind blows the Dragonfly down low over the water. 下集：明天天气怎么样？

import { createEpisode } from './episode-kit.js';
import { Actor, burst, flutter, hideTitleCard, makeHatchling, showTitleCard, sparkleAt, stampSeal, svg, wait, waddle } from './stage.js';

const $ = (sel) => document.querySelector(sel);
const scene = $('.scene');
const actors = $('#actors');
const props = $('#props');
const front = $('#front');
const HAN = /\p{Script=Han}/u;

// Everyone who speaks stays within x 210-1390 (visible on a 4:3 projector).
const GROUND = 716; // the platform
const CLOCK = [300, 300]; // the station clock, on its post
const CLOCK_R = 84;
const BENCH = 690; // the bench's middle (x 580-800)
const TURTLE_AT = [700, 676]; // asleep on the bench
const DUCK_AT = [1240, 682]; // in the ticket booth (x 1100-1410), her head in its window
const PC = [1326, 584]; // the Duck's new computer, on the booth's counter
const MOVIE = [1180, 300]; // the film, in a window over the booth
const CALL = [1180, 320]; // the video call window (right of the live-mode banner)
const FUNNEL = [268, 446]; // the engine's chimney, with the train at the platform
const T_START = 10 * 60 + 10; // 10:10 on the station clock
const TAD_S = 1.12;
const BRUSH = 'font: 400 46px "Ma Shan Zheng","Kaiti SC",serif; fill:#1c1b18';
const UI = '"Atkinson Hyperlegible Next","Atkinson Hyperlegible",sans-serif';

const turtle = new Actor(actors, 'ch-turtle', { x: TURTLE_AT[0], y: TURTLE_AT[1], w: 260, h: 200 });
const duck = new Actor(actors, 'ch-duck', { x: DUCK_AT[0], y: DUCK_AT[1], w: 200, h: 218 });
const carp = new Actor(actors, 'ch-carp', { x: 410, y: 620, w: 300, h: 204, anchor: 'center' });
const crab = new Actor(actors, 'ch-crab', { x: 520, y: GROUND, w: 230, h: 186 });
const cat = new Actor(actors, 'ch-cat', { x: 870, y: GROUND, w: 190, h: 150 });
const tadpole = makeHatchling(actors, { x: 960, y: 640, w: 240 });
const fly = new Actor(actors, 'ch-dragonfly', { x: 840, y: 420, w: 190, h: 139 });
const kid = new Actor($('#phone-cat'), 'carp-baby', { x: 0, y: 40, w: 176, h: 96, anchor: 'center' });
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

const ep = await createEpisode({
  id: 'ep10',
  unitPage: '#',
  parts: { 1: partOne, 2: partTwo },
  reset,
  viewTop: 110,
  // Name tags that would cover something: the Duck's goes above the booth roof (not over the board), unless
  // the film window is there; while his watch is open the Turtle's goes to the left of it (not over its face,
  // not under the cue banner).
  tagSpot: (who) =>
    who === 'duck' ? (movie.el.style.opacity === '1' ? null : [1255, 360]) : who === 'turtle' && watch.outer.style.opacity === '1' ? [watch.pose.x - 190, watch.pose.y - 60] : null,
  extraRoles: { kid: { role: 'kid', it: 'Il nipotino Carpa', zh: '小鲤鱼' } },
  rewind: true, // ← goes back one line, as often as the class wants to hear it again
});
ep.stage = { duck, turtle, crab, carp, tadpole, dragonfly: fly, cat, kid };
const { sound, fx } = ep;

// Whoever speaks steps to the front of the crowd (the Duck stays inside her booth: its front is in #front).
const say = (id, who, opts) => {
  if (who && who.el.parentNode === actors) actors.append(who.el);
  return ep.say(id, who, opts);
};
// Something that happens at the last word of a line: by the word timings when the voice plays. In live mode
// (no voice) call fire() after the line.
function atLastWord(fn, fallback = 1600) {
  let fired = false;
  const fire = () => {
    if (fired) return;
    fired = true;
    fn();
  };
  return {
    onPlay: ({ startedAt, timings, ctx }) => {
      const words = (timings?.words || []).filter((w) => HAN.test(w.text));
      const last = words[words.length - 1];
      at(last ? (startedAt + last.start - ctx.currentTime) * 1000 : fallback, fire);
    },
    fire,
  };
}

// ---- Small marks and effects --------------------------------------------------------------------

function above(actor, lift = 50) {
  if (actor === kid) return [CALL[0] + 150, CALL[1] - 70];
  const [x, y] = actor.top();
  return [Math.max(260, Math.min(1340, x)), Math.max(190, y - lift)];
}
function pop(x, y, text, { size = 64, color = '#1c1b18', ms = 1800 } = {}) {
  const holder = svg('g', { transform: `translate(${x} ${y})` }, fx);
  const q = svg('text', { class: 'bubble-q', 'text-anchor': 'middle', style: `font-size:${size}px; fill:${color}` }, holder);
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
function puffs(x, y, n = 4, spread = 50) {
  for (let i = 0; i < n; i++) {
    const c = centred(svg('circle', { cx: x + (Math.random() - 0.5) * spread, cy: y + (Math.random() - 0.5) * spread * 0.6, r: 9 + Math.random() * 8, fill: '#e9e2d0', opacity: 0.95 }, fx));
    c.animate([{ transform: 'translate(0, 0) scale(0.6)', opacity: 0.95 }, { transform: `translate(${(Math.random() - 0.5) * 60}px, -40px) scale(2)`, opacity: 0 }], { duration: 800, delay: i * 50, easing: 'ease-out' }).finished.then(
      () => c.remove(),
      () => c.remove(),
    );
  }
}
// The video call: a window onto the Carp's home, with its dotted line to her phone.
function showCall(on, who = carp) {
  const [cx, cy] = CALL;
  const px = who.x + (who.facing === -1 ? 0.12 : -0.12) * who.w * who.scale;
  const py = who.anchor === 'center' ? who.y : who.y - 0.5 * who.h * who.scale;
  $('#phone-signal').setAttribute('d', `M0 124C60 210 ${px - cx - 70} ${(py - cy) * 0.62} ${px - cx} ${py - cy - 20}`);
  return $('#phone').animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: 450, fill: 'forwards' }).finished;
}
// Zzz over the Turtle on his bench, until the returned function is called.
function snoring() {
  let on = true;
  (async () => {
    await wait(600);
    while (on) {
      sound.snore();
      for (let i = 0; i < 2 && on; i++) {
        const [x, y] = above(turtle, 10);
        pop(x - 40 - i * 22, y - i * 22, 'Z', { size: 38, color: '#8f897b', ms: 1500 });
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

// ---- Sounds made here: the clock's tick, the train, a hungry tummy ------------------------------------
// (Always through sound.sfxBus at the time of playing: going back with ← swaps it for a silent one.)

function noiseBurst({ freq = 3000, q = 1, type = 'bandpass', peak = 0.2, len = 0.04, attack = 0.004 } = {}) {
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = sound.noise;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(f).connect(g).connect(sound.sfxBus);
  src.start(t, Math.random() * 0.5, len + 0.05);
}
const tick = (high = true) => noiseBurst({ freq: high ? 4200 : 3000, q: 6, peak: 0.25, len: 0.035 });
const chuff = () => noiseBurst({ freq: 500, q: 0.8, peak: 0.35, len: 0.22, attack: 0.02 });
function whistle(seconds = 1.4) {
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.08);
  g.gain.setValueAtTime(0.12, t + seconds - 0.25);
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
  noiseBurst({ freq: 2500, q: 0.7, peak: 0.08, len: seconds, attack: 0.05 });
}
function tummy() {
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(90, t);
  o.frequency.linearRampToValueAtTime(60, t + 0.5);
  o.frequency.linearRampToValueAtTime(80, t + 0.9);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 14;
  const depth = ctx.createGain();
  depth.gain.value = 12;
  lfo.connect(depth).connect(o.frequency);
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 320;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.35, t + 0.1);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
  o.connect(f).connect(g).connect(sound.sfxBus);
  o.start(t);
  lfo.start(t);
  o.stop(t + 1.05);
  lfo.stop(t + 1.05);
}

// ---- Clocks: the station clock on its post, the Turtle's pocket watch, the wall clock at the Carp's home -------

// A clock face with numbers and two hands (three for the watch, once it works). Time in minutes after midnight.
// Each hand sits in a group whose box is centred on the pivot (an invisible circle as long as the hand), so the
// group turns about the clock's centre.
function clockFace(parent, { r, x = 0, y = 0, rim = '#3e4b45', rimWidth = 0.1, numbers = true, seconds = false }) {
  const g = svg('g', { transform: `translate(${x} ${y})` }, parent);
  svg('circle', { r: r * (1 + rimWidth), fill: rim, stroke: '#1c1b18', 'stroke-width': Math.max(1.5, r * 0.02) }, g);
  svg('circle', { r, fill: '#fbf8f1' }, g);
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;
    if (!big && r < 60) continue;
    const a = (i * Math.PI) / 30;
    const r1 = r * (big ? 0.84 : 0.9);
    const r2 = r * 0.95;
    svg('line', { x1: r1 * Math.sin(a), y1: -r1 * Math.cos(a), x2: r2 * Math.sin(a), y2: -r2 * Math.cos(a), stroke: '#3e4b45', 'stroke-width': big ? r * 0.04 : r * 0.015, 'stroke-linecap': 'round' }, g);
  }
  if (numbers) {
    for (let n = 1; n <= 12; n++) {
      const a = (n * Math.PI) / 6;
      const rr = r * 0.68;
      const t = svg('text', { x: rr * Math.sin(a), y: -rr * Math.cos(a) + r * 0.075, 'text-anchor': 'middle', style: `font: 700 ${Math.round(r * 0.2)}px ${UI}; fill:#1c1b18` }, g);
      t.textContent = String(n);
    }
  }
  const hand = (len, width, color) => {
    const h = centred(svg('g', {}, g));
    svg('circle', { r: len, fill: 'none', stroke: 'none' }, h);
    svg('path', { d: `M${-width / 2} ${len * 0.16}L${-width * 0.3} ${-len}L${width * 0.3} ${-len}L${width / 2} ${len * 0.16}Z`, fill: color, 'stroke-linejoin': 'round' }, h);
    return h;
  };
  const hourHand = hand(r * 0.5, r * 0.09, '#1c1b18');
  const minHand = hand(r * 0.78, r * 0.06, '#1c1b18');
  const secHand = seconds ? hand(r * 0.82, r * 0.025, '#b3392b') : null;
  svg('circle', { r: r * 0.06, fill: '#b3392b' }, g);
  let minutes = 0;
  const angles = (m) => [((m / 60) % 12) * 30, (m % 60) * 6];
  const face = {
    g,
    get minutes() {
      return minutes;
    },
    set(m) {
      [hourHand, minHand].forEach((h) => h.getAnimations().forEach((a) => a.cancel()));
      minutes = m;
      const [ha, ma] = angles(m);
      hourHand.style.transform = `rotate(${ha}deg)`;
      minHand.style.transform = `rotate(${ma}deg)`;
    },
    // The hands run from now to `to`, with fast ticking (a time-lapse).
    async run(to, ms = 2400, { ticking = true } = {}) {
      const from = minutes;
      const [h0, m0] = angles(from);
      const opts = { duration: ms, easing: 'ease-in-out', fill: 'forwards' };
      const a = hourHand.animate([{ transform: `rotate(${h0}deg)` }, { transform: `rotate(${h0 + (to - from) * 0.5}deg)` }], opts);
      const b = minHand.animate([{ transform: `rotate(${m0}deg)` }, { transform: `rotate(${m0 + (to - from) * 6}deg)` }], opts);
      let going = true;
      if (ticking) {
        (async () => {
          let k = 0;
          while (going) {
            tick(k++ % 2 === 0);
            await wait(110);
          }
        })();
      }
      const [ok] = await Promise.all([a.finished.then(() => true, () => false), b.finished.then(() => true, () => false)]);
      going = false;
      if (ok) face.set(to); // (if cancelled, a reset has set the time already)
    },
    // The seconds hand: still (a stopped watch), or ticking round (with a tick each second).
    ticking(on) {
      if (!secHand) return () => {};
      secHand.getAnimations().forEach((a) => a.cancel());
      secHand.style.transform = 'rotate(0deg)';
      if (!on) return () => {};
      secHand.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 60000, iterations: Infinity, easing: 'steps(60, end)' });
      let going = true;
      (async () => {
        let k = 0;
        while (going) {
          tick(k++ % 2 === 0);
          await wait(1000);
        }
      })();
      return () => (going = false);
    },
  };
  return face;
}

// The station clock on its post, left of the bench: what the class sees, and the friends never look at.
const bigClock = (() => {
  const [x, y] = CLOCK;
  svg('rect', { x: x - 9, y: y + CLOCK_R, width: 18, height: GROUND - y - CLOCK_R - 8, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2 }, props);
  svg('rect', { x: x - 26, y: GROUND - 14, width: 52, height: 14, rx: 3, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2 }, props);
  svg('path', { d: `M${x - 30} ${y - CLOCK_R - 6}Q${x} ${y - CLOCK_R - 34} ${x + 30} ${y - CLOCK_R - 6}Z`, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2 }, props);
  const glowRing = svg('circle', { cx: x, cy: y, r: CLOCK_R + 18, fill: 'none', stroke: '#e9c46a', 'stroke-width': 10, opacity: 0 }, props);
  const face = clockFace(props, { r: CLOCK_R, x, y });
  return {
    ...face,
    get minutes() {
      return face.minutes;
    },
    // Look here! (a golden ring pulses round the clock).
    glow(times = 3) {
      glowRing.getAnimations().forEach((a) => a.cancel());
      glowRing.animate([{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }], { duration: 700, iterations: times });
    },
  };
})();

// The Turtle's pocket watch, close up over his head when he opens it. Stopped at 10:10, for fifty years.
const watch = (() => {
  let face;
  const m = mover(front, (g) => {
    svg('path', { d: 'M-8 -96Q-60 -150 -110 -60', fill: 'none', stroke: '#b5862a', 'stroke-width': 5, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round' }, g);
    svg('circle', { cx: 0, cy: -86, r: 13, fill: 'none', stroke: '#b5862a', 'stroke-width': 6 }, g);
    svg('rect', { x: -9, y: -82, width: 18, height: 12, rx: 3, fill: '#d9a93a', stroke: '#8a6420', 'stroke-width': 2 }, g);
    face = clockFace(g, { r: 62, rim: '#d9a93a', rimWidth: 0.13, seconds: true });
  });
  const back = svg('g', { opacity: 0 }, m.inner); // the open back: wheels and a spring
  svg('circle', { r: 58, fill: '#e3c77a', stroke: '#8a6420', 'stroke-width': 3 }, back);
  [[-18, -10, 22], [20, 8, 16], [-4, 26, 12]].forEach(([cx, cy, r]) => {
    const w = centred(svg('g', {}, back));
    svg('circle', { cx, cy, r, fill: '#c9a24a', stroke: '#8a6420', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }, w);
    svg('circle', { cx, cy, r: r * 0.3, fill: '#8a6420' }, w);
  });
  const spring = svg('path', { d: 'M10 -30q8 -8 16 0t16 0 16 0', fill: 'none', stroke: '#5e4a33', 'stroke-width': 3, opacity: 0 }, back);
  let stopTicks = () => {};
  const spot = () => ({ x: turtle.x + 30, y: turtle.y - 250 * turtle.scale });
  return {
    ...m,
    face,
    reset(minutes) {
      m.set({ ...spot(), r: 0, s: 0.1 });
      m.show(false);
      face.set(minutes);
      stopTicks();
      stopTicks = face.ticking(false);
      back.setAttribute('opacity', '0');
      spring.setAttribute('opacity', '0');
    },
    async open() {
      m.set({ ...spot(), r: -20, s: 0.15 });
      m.show(true);
      sound.pop();
      await m.to({ s: 1, r: 0 }, 450, { easing: 'ease-out' });
    },
    async close() {
      if (!(await m.to({ ...spot(), s: 0.15, r: 20 }, 350, { easing: 'ease-in' }))) return;
      m.show(false);
      stopTicks(); // the hand goes on, but the tick-tock stays in his pocket
    },
    // Opened at the back: the Crab's claw fixes it (a spring jumps out and is put back).
    async repair() {
      back.setAttribute('opacity', '1');
      sound.crack();
      spring.setAttribute('opacity', '1');
      await spring.animate([{ transform: 'translate(0, 0) rotate(0)' }, { transform: 'translate(30px, -60px) rotate(40deg)', offset: 0.5 }, { transform: 'translate(0, 0) rotate(0)' }], { duration: 1100, easing: 'ease-in-out' }).finished.catch(() => {});
      for (let i = 0; i < 4; i++) {
        sound.tap();
        sparkleAt(fx, m.pose.x + (Math.random() - 0.5) * 70, m.pose.y + (Math.random() - 0.5) * 70);
        await wait(260);
      }
      back.setAttribute('opacity', '0');
      spring.setAttribute('opacity', '0');
    },
    start() {
      stopTicks();
      stopTicks = face.ticking(true);
    },
    // The Dragonfly listens to it, and shakes it: nothing.
    async rattle() {
      await m.inner.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(0)' }], { duration: 900 }).finished.catch(() => {});
    },
  };
})();

// The wall clock at the Carp's home, in the call window (the grandson reads it: 两点!).
const homeClock = (() => {
  const marks = $('#phone-marks');
  svg('rect', { x: -120, y: -120, width: 240, height: 240, fill: '#f3e6d0', opacity: 0.6 }, $('#phone-cat'));
  svg('rect', { x: -120, y: 66, width: 240, height: 60, fill: '#d6c3a0', opacity: 0.8 }, $('#phone-cat'));
  $('#phone-cat').append(kid.el);
  const face = clockFace(marks, { r: 26, x: 52, y: -58, rim: '#2f6a5a', rimWidth: 0.16, numbers: false });
  return face;
})();
const callClip = svg('clipPath', { id: 'call-clip' }, $('#phone'));
svg('circle', { r: 112 }, callClip);
$('#phone-cat').setAttribute('clip-path', 'url(#call-clip)');
$('#phone-marks').setAttribute('clip-path', 'url(#call-clip)');
$('#phone').setAttribute('transform', `translate(${CALL[0]} ${CALL[1]})`);

// ---- The train: an engine and two coaches, behind the platform. Stopped at x 180-1290 ----------------------

let wheels = [];
const train = (() => {
  const m = mover(props, (g) => {
    const wheel = (cx, r) => {
      const w = centred(svg('g', {}, g));
      svg('circle', { cx, cy: 650 - r, r, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 3 }, w);
      svg('path', { d: `M${cx - r * 0.8} ${650 - r}H${cx + r * 0.8}M${cx} ${650 - r * 1.8}V${650 - r * 0.2}`, stroke: '#9aa39c', 'stroke-width': 3 }, w);
      svg('circle', { cx, cy: 650 - r, r: r * 0.22, fill: '#b3392b' }, w);
      wheels.push(w);
    };
    // The engine, facing left: cowcatcher, boiler, chimney, dome, cab.
    svg('path', { d: 'M184 640L214 598H232V640Z', fill: '#b3392b', stroke: '#7a2618', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    svg('rect', { x: 200, y: 614, width: 340, height: 22, fill: '#1c1b18' }, g);
    svg('rect', { x: 222, y: 516, width: 206, height: 100, rx: 34, fill: '#2f6a5a', stroke: '#1c4a3e', 'stroke-width': 3 }, g);
    svg('path', { d: 'M282 520V614M342 520V614M392 520V614', stroke: '#e9c46a', 'stroke-width': 5 }, g);
    svg('ellipse', { cx: 226, cy: 566, rx: 16, ry: 46, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 3 }, g);
    svg('circle', { cx: 222, cy: 540, r: 10, fill: '#e9c46a', stroke: '#8a6420', 'stroke-width': 2.5 }, g);
    svg('path', { d: 'M252 518V466H284V518Z', fill: '#1c1b18' }, g);
    svg('path', { d: 'M244 468L248 446H288L292 468Z', fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2.5 }, g);
    svg('path', { d: 'M318 518Q318 488 344 488Q370 488 370 518Z', fill: '#e9c46a', stroke: '#8a6420', 'stroke-width': 2.5 }, g);
    svg('rect', { x: 424, y: 474, width: 116, height: 142, fill: '#2f6a5a', stroke: '#1c4a3e', 'stroke-width': 3 }, g);
    svg('rect', { x: 412, y: 460, width: 140, height: 18, rx: 5, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2.5 }, g);
    svg('rect', { x: 444, y: 494, width: 76, height: 50, rx: 6, fill: '#cfe1e6', stroke: '#1c4a3e', 'stroke-width': 3 }, g);
    svg('path', { d: 'M424 566H540', stroke: '#e9c46a', 'stroke-width': 5 }, g);
    [[246, 18], [306, 32], [376, 32], [484, 24]].forEach(([cx, r]) => wheel(cx, r));
    // Two coaches, with 北京 on the side.
    [550, 930].forEach((x0) => {
      svg('rect', { x: x0 - 16, y: 596, width: 20, height: 12, fill: '#1c1b18' }, g);
      svg('rect', { x: x0, y: 470, width: 360, height: 162, rx: 12, fill: '#f1ecdf', stroke: '#8a8f88', 'stroke-width': 3 }, g);
      svg('rect', { x: x0 - 6, y: 456, width: 372, height: 20, rx: 8, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2.5 }, g);
      [0, 1, 2, 3, 4].forEach((i) => svg('rect', { x: x0 + 22 + i * 66, y: 496, width: 52, height: 48, rx: 7, fill: '#cfe1e6', stroke: '#8a8f88', 'stroke-width': 3 }, g));
      svg('rect', { x: x0, y: 566, width: 360, height: 12, fill: '#2f6a5a' }, g);
      svg('rect', { x: x0 + 140, y: 584, width: 80, height: 34, rx: 5, fill: '#e9c46a', stroke: '#b5862a', 'stroke-width': 2.5 }, g);
      const t = svg('text', { x: x0 + 180, y: 612, 'text-anchor': 'middle', style: 'font: 400 28px "Ma Shan Zheng","Kaiti SC",serif; fill:#7a2618' }, g);
      t.textContent = '北京';
      [x0 + 50, x0 + 96, x0 + 264, x0 + 310].forEach((cx) => wheel(cx, 16));
    });
  });
  let spinning = [];
  const spin = (on) => {
    spinning.forEach((a) => a.cancel());
    spinning = on ? wheels.map((w) => w.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: 650, iterations: Infinity })) : [];
  };
  // Steam from the chimney, until the returned function is called.
  const steam = (every = 500) => {
    let on = true;
    (async () => {
      while (on) {
        const x = FUNNEL[0] + m.pose.x;
        const c = centred(svg('circle', { cx: x + (Math.random() - 0.5) * 12, cy: FUNNEL[1], r: 12 + Math.random() * 6, fill: '#e3ddd0', opacity: 0.85 }, fx));
        c.animate([{ transform: 'translate(0, 0) scale(0.6)', opacity: 0.85 }, { transform: `translate(${30 + Math.random() * 40}px, -110px) scale(2.4)`, opacity: 0 }], { duration: 2000, easing: 'ease-out' }).finished.then(
          () => c.remove(),
          () => c.remove(),
        );
        await wait(every);
      }
    })();
    return () => (on = false);
  };
  return {
    ...m,
    reset(x) {
      spin(false);
      m.set({ x, y: 0, r: 0, s: 1 });
    },
    // In from the right, slowing to a stop at the platform.
    async arrive(ms = 4200) {
      spin(true);
      const stopSteam = steam(450);
      const ok = await m.to({ x: 0 }, ms, { easing: 'ease-out' });
      stopSteam();
      if (!ok) return;
      spin(false);
      chuff();
      puffs(FUNNEL[0], FUNNEL[1] + 160, 6, 120);
    },
    // Off to the left, faster and faster: chuff, chuff…
    async depart(ms = 6000) {
      spin(true);
      const stopSteam = steam(260);
      let going = true;
      (async () => {
        let gap = 520;
        while (going) {
          chuff();
          await wait(gap);
          gap = Math.max(180, gap * 0.88);
        }
      })();
      const ok = await m.to({ x: -1500 }, ms, { easing: 'ease-in' });
      going = false;
      stopSteam();
      if (ok) spin(false);
    },
    steam,
  };
})();

// ---- The bench, and the ticket booth: its dark inside behind the Duck, its front (with the window) in front -------

(() => {
  const C = { wood: '#a5794a', dark: '#6b4422' };
  svg('rect', { x: 588, y: 612, width: 204, height: 14, rx: 4, fill: C.wood, stroke: C.dark, 'stroke-width': 2.5 }, props);
  svg('rect', { x: 588, y: 634, width: 204, height: 14, rx: 4, fill: C.wood, stroke: C.dark, 'stroke-width': 2.5 }, props);
  svg('rect', { x: 576, y: 664, width: 228, height: 14, rx: 4, fill: '#c99560', stroke: C.dark, 'stroke-width': 2.5 }, props);
  [[596, 612], [776, 612]].forEach(([x, y]) => svg('rect', { x: x - 5, y, width: 10, height: GROUND - y, fill: '#3e4b45' }, props));
  svg('rect', { x: 1108, y: 470, width: 294, height: GROUND - 470, fill: '#4d331d' }, props);
  svg('rect', { x: 1150, y: 600, width: 210, height: 20, fill: '#6b4422' }, props);
})();
const booth = (() => {
  const g = svg('g', {}, front);
  svg('path', { d: 'M1100 470H1410V716H1100ZM1150 515V614H1360V515Z', 'fill-rule': 'evenodd', fill: '#a5794a', stroke: '#6b4422', 'stroke-width': 3 }, g);
  svg('path', { d: 'M1100 650H1410M1100 684H1410', stroke: '#6b4422', 'stroke-width': 2, opacity: 0.5 }, g);
  svg('rect', { x: 1138, y: 610, width: 234, height: 14, rx: 3, fill: '#c99560', stroke: '#6b4422', 'stroke-width': 2.5 }, g);
  svg('path', { d: 'M1078 478L1255 406L1432 478Z', fill: '#8c3b2e', stroke: '#4d241b', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
  svg('rect', { x: 1166, y: 478, width: 178, height: 34, rx: 4, fill: '#1c1b18' }, g);
  const board = svg('text', { x: 1255, y: 503, 'text-anchor': 'middle', style: 'font: 700 21px "Noto Serif SC", serif; fill:#e9c46a' }, g);
  // The new computer, on the counter: hidden until the Dragonfly delivers it.
  const pc = svg('g', {}, g);
  svg('rect', { x: PC[0] - 6, y: PC[1] + 22, width: 12, height: 12, fill: '#3e4b45' }, pc);
  svg('rect', { x: PC[0] - 18, y: PC[1] + 30, width: 36, height: 6, rx: 2, fill: '#3e4b45' }, pc);
  svg('rect', { x: PC[0] - 30, y: PC[1] - 20, width: 60, height: 44, rx: 5, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2 }, pc);
  const screen = svg('rect', { x: PC[0] - 25, y: PC[1] - 15, width: 50, height: 34, rx: 3, fill: '#5d6f78' }, pc);
  return {
    board(text) {
      board.textContent = text;
    },
    async flash() {
      await board.animate([{ fill: '#e9c46a' }, { fill: '#fbf1cf' }, { fill: '#e9c46a' }], { duration: 500, iterations: 2 }).finished.catch(() => {});
    },
    pc(on) {
      pc.style.opacity = on ? '1' : '0';
    },
    screen(on) {
      screen.getAnimations().forEach((a) => a.cancel());
      screen.setAttribute('fill', on ? '#dfeee6' : '#5d6f78');
      if (on) screen.animate([{ fill: '#dfeee6' }, { fill: '#f3dcb4' }, { fill: '#cfe1e6' }], { duration: 2400, iterations: Infinity, direction: 'alternate' });
    },
  };
})();

// ---- The film about Beijing, in a window over the booth: the Great Wall, the Forbidden City's gate, the Temple
// of Heaven, lanterns, slowly panning ----------------------------------------------------------------------------

const movie = (() => {
  const g = svg('g', { transform: `translate(${MOVIE[0]} ${MOVIE[1]})` });
  scene.insertBefore(g, $('#phone'));
  const inner = centred(svg('g', {}, g));
  svg('path', { d: `M${PC[0] - MOVIE[0]} ${PC[1] - MOVIE[1] - 22}C${PC[0] - MOVIE[0] + 30} 200 40 170 20 118`, fill: 'none', stroke: '#9aa39c', 'stroke-width': 4, 'stroke-dasharray': '2 12', 'stroke-linecap': 'round' }, inner);
  svg('rect', { x: -182, y: -117, width: 364, height: 234, rx: 16, fill: '#1c1b18' }, inner);
  const clip = svg('clipPath', { id: 'movie-clip' }, inner);
  svg('rect', { x: -170, y: -105, width: 340, height: 210, rx: 8 }, clip);
  const view = svg('g', { 'clip-path': 'url(#movie-clip)' }, inner);
  svg('rect', { x: -170, y: -105, width: 340, height: 210, fill: '#f6e2bd' }, view);
  svg('circle', { cx: 110, cy: -50, r: 26, fill: '#f2b56b', opacity: 0.8 }, view);
  const strip = svg('g', {}, view);
  // The Great Wall over ink hills.
  svg('path', { d: 'M-180 60Q-120 -20 -60 30Q0 -40 60 20Q120 -30 200 40V110H-180Z', fill: '#8fa08f' }, strip);
  svg('path', { d: 'M-170 50L-120 4L-80 22L-40 -14L10 18L60 -6L110 20L170 0', fill: 'none', stroke: '#c9b48a', 'stroke-width': 10, 'stroke-linejoin': 'round' }, strip);
  [[-120, 4], [-40, -14], [60, -6], [170, 0]].forEach(([x, y]) => svg('rect', { x: x - 10, y: y - 22, width: 20, height: 22, fill: '#b59c6e', stroke: '#7a6644', 'stroke-width': 2 }, strip));
  svg('path', { d: 'M-180 90H220V110H-180Z', fill: '#6f806f' }, strip);
  // The gate of the Forbidden City.
  svg('rect', { x: 250, y: 0, width: 260, height: 110, fill: '#b3392b' }, strip);
  [300, 380, 460].forEach((x) => svg('path', { d: `M${x - 18} 110V64Q${x} 44 ${x + 18} 64V110Z`, fill: '#5e2016' }, strip));
  svg('rect', { x: 290, y: -40, width: 180, height: 40, fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2 }, strip);
  svg('path', { d: 'M266 -38Q380 -60 494 -38L470 -22H290Z', fill: '#e9b23a', stroke: '#8a6420', 'stroke-width': 2 }, strip);
  svg('path', { d: 'M286 -68Q380 -88 474 -68L456 -52H304Z', fill: '#e9b23a', stroke: '#8a6420', 'stroke-width': 2 }, strip);
  svg('rect', { x: 320, y: -52, width: 120, height: 14, fill: '#c8453a' }, strip);
  // The Temple of Heaven.
  svg('rect', { x: 600, y: 60, width: 160, height: 50, fill: '#f1ecdf', stroke: '#8a8f88', 'stroke-width': 2 }, strip);
  [[680, 40, 90], [680, 6, 70], [680, -26, 50]].forEach(([cx, cy, w]) => {
    svg('rect', { x: cx - w * 0.36, y: cy, width: w * 0.72, height: 22, fill: '#b3392b' }, strip);
    svg('path', { d: `M${cx - w / 2} ${cy + 2}Q${cx} ${cy - 22} ${cx + w / 2} ${cy + 2}Z`, fill: '#2b4c7e', stroke: '#1c2f50', 'stroke-width': 2 }, strip);
  });
  svg('circle', { cx: 680, cy: -46, r: 7, fill: '#e9b23a' }, strip);
  // Lanterns, and the title.
  [820, 870, 920].forEach((x, i) => {
    svg('path', { d: `M${x} -105V${-60 + i * 8}`, stroke: '#3e4b45', 'stroke-width': 2 }, strip);
    svg('ellipse', { cx: x, cy: -40 + i * 8, rx: 18, ry: 22, fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2 }, strip);
  });
  const title = svg('text', { x: 1020, y: 30, 'text-anchor': 'middle', style: 'font: 400 84px "Ma Shan Zheng","Kaiti SC",serif; fill:#b3392b' }, strip);
  title.textContent = '北京';
  let pan;
  return {
    el: g,
    reset(on) {
      inner.getAnimations().forEach((a) => a.cancel());
      inner.style.transform = '';
      g.style.opacity = on ? '1' : '0';
      pan?.cancel();
      pan = on ? strip.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-960px)' }], { duration: 26000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }) : null;
    },
    async open(on) {
      g.style.opacity = '1';
      if (on) this.reset(true);
      const a = inner.animate([{ transform: `scale(${on ? 0.2 : 1})`, opacity: on ? 0 : 1 }, { transform: `scale(${on ? 1 : 0.2})`, opacity: on ? 1 : 0 }], { duration: 450, easing: on ? 'ease-out' : 'ease-in' });
      const ok = await a.finished.then(() => true, () => false);
      if (ok && !on) this.reset(false);
    },
  };
})();

// ---- Close up, before the question: the station clock and the Turtle's watch, side by side -------------------

const closeup = (() => {
  const g = svg('g', {}, front);
  const inner = centred(svg('g', {}, g));
  svg('rect', { x: 226, y: 436, width: 560, height: 270, rx: 26, fill: '#fbf8f1', stroke: '#b9ad96', 'stroke-width': 3, opacity: 0.97 }, inner);
  const station = clockFace(inner, { r: 104, x: 380, y: 572 });
  svg('path', { d: 'M690 484Q730 462 760 452', fill: 'none', stroke: '#b5862a', 'stroke-width': 5, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round' }, inner);
  svg('circle', { cx: 648, cy: 498, r: 10, fill: 'none', stroke: '#b5862a', 'stroke-width': 5 }, inner);
  const pocket = clockFace(inner, { r: 70, x: 648, y: 584, rim: '#d9a93a', rimWidth: 0.13 });
  return {
    reset() {
      inner.getAnimations().forEach((a) => a.cancel());
      g.style.opacity = '0';
    },
    async show(stationMinutes, watchMinutes) {
      station.set(stationMinutes);
      pocket.set(watchMinutes);
      g.style.opacity = '1';
      await inner.animate([{ transform: 'scale(0.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 450, easing: 'ease-out' }).finished.catch(() => {});
    },
  };
})();

// ---- Lunch, tickets, the 二点 mistake, the cold wind -------------------------------------------------------

// A bowl of rice in front of each friend, with steam; a few happy bites.
async function lunch(who) {
  const spots = who.map((a) => [a.x - 60 * a.facing * a.scale, a.anchor === 'center' ? a.y + 30 : a.y - 40 * a.scale]);
  const bowls = spots.map(([x, y]) => {
    const b = svg('g', { transform: `translate(${x} ${y})` }, fx);
    const inner = centred(svg('g', {}, b));
    svg('path', { d: 'M-26 -6Q-24 22 0 24Q24 22 26 -6Z', fill: '#f6f1e3', stroke: '#2b4c7e', 'stroke-width': 2.5 }, inner);
    svg('path', { d: 'M-22 2H22', stroke: '#2b4c7e', 'stroke-width': 2 }, inner);
    svg('path', { d: 'M-24 -6Q0 -24 24 -6Z', fill: '#fbf8f1', stroke: '#d6cebb', 'stroke-width': 1.5 }, inner);
    svg('path', { d: 'M6 -14L30 -40M12 -12L36 -36', stroke: '#8a6420', 'stroke-width': 3, 'stroke-linecap': 'round' }, inner);
    inner.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
    return b;
  });
  sound.pop();
  for (let i = 0; i < 6; i++) {
    sound.tap();
    who.forEach((a, k) => {
      if ((i + k) % 2 === 0) hop(a, 6);
    });
    const [x, y] = spots[i % spots.length];
    puffs(x, y - 30, 2, 30);
    await wait(380);
  }
  await wait(400);
  bowls.forEach((b) => b.remove());
}
// Golden tickets fly out of the booth's window, one to each friend.
function ticketsTo(who, label) {
  who.forEach((a, i) =>
    at(i * 200, () => {
      sound.tap();
      const g = svg('g', {}, fx);
      svg('rect', { x: -28, y: -17, width: 56, height: 34, rx: 4, fill: '#e9c46a', stroke: '#b5862a', 'stroke-width': 2 }, g);
      const t = svg('text', { x: 0, y: -1, 'text-anchor': 'middle', style: 'font: 400 18px "Ma Shan Zheng","Kaiti SC",serif; fill:#7a2618' }, g);
      t.textContent = '北京';
      const d = svg('text', { x: 0, y: 13, 'text-anchor': 'middle', style: `font: 700 11px ${UI}; fill:#6b4422` }, g);
      d.textContent = label;
      const [x0, y0] = [1200, 560];
      const [x1, y1] = above(a, 6);
      g.animate(
        [
          { transform: `translate(${x0}px, ${y0}px) rotate(0deg) scale(0.4)` },
          { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 170}px) rotate(200deg) scale(1)`, offset: 0.5 },
          { transform: `translate(${x1}px, ${y1}px) rotate(360deg) scale(1)` },
        ],
        { duration: 1100, easing: 'ease-out', fill: 'forwards' },
      );
      at(2600, () => g.remove());
    }),
  );
}
// The Duck's stamp over the tadpole's 二点, then the right 两点 in green.
async function correction() {
  const [x, y] = above(tadpole, 30);
  const wrong = svg('g', { transform: `translate(${x} ${y})` }, fx);
  const t = svg('text', { 'text-anchor': 'middle', style: BRUSH.replace('46px', '64px') }, wrong);
  t.textContent = '二点';
  await wait(500);
  const s = stampSeal(fx, 'seal-bu', x - 30, y - 22, 62);
  sound.stamp();
  await wait(900);
  wrong.remove();
  s.remove();
  pop(x, y, '两点', { size: 72, color: '#2f6a5a', ms: 2200 });
}
// The cold wind: leaves blow across, the light turns grey-blue, the Dragonfly is pushed down over the water.
async function coldWind() {
  sound.whoosh();
  at(900, () => sound.whoosh());
  const tint = svg('rect', { x: 0, y: 0, width: 1600, height: 1100, fill: '#9fb8c4', opacity: 0 }, fx);
  tint.animate([{ opacity: 0 }, { opacity: 0.28 }], { duration: 2500, fill: 'forwards' });
  for (let i = 0; i < 14; i++) {
    at(i * 160, () => {
      const y = 260 + Math.random() * 420;
      const g = svg('g', {}, fx);
      const leaf = centred(svg('g', {}, g));
      svg('path', { d: 'M0 -12C10 -4 10 6 0 12C-10 6 -10 -4 0 -12Z', fill: i % 3 ? '#c9a24a' : '#b5651d', stroke: '#6b4422', 'stroke-width': 1.5 }, leaf);
      g.animate([{ transform: `translate(1700px, ${y}px)` }, { transform: `translate(-100px, ${y + (Math.random() - 0.3) * 160}px)` }], { duration: 2200 + Math.random() * 900, easing: 'ease-in' }).finished.then(
        () => g.remove(),
        () => g.remove(),
      );
      leaf.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-720deg)' }], { duration: 1500, iterations: 2 });
    });
  }
}

// ---- Resetting the scene ------------------------------------------------------------------------------

let stopZ = () => {};
function reset(part) {
  STACK.forEach((a) => actors.append(a.el));
  scene.getAnimations().forEach((a) => a.cancel());
  stopZ();
  closeup.reset();
  $('#phone').getAnimations().forEach((a) => a.cancel());
  $('#phone').style.opacity = '0';
  kid.show(false);
  homeClock.set(13 * 60 + 58);
  booth.board('北京 · 下午 2:00');
  tadpole.lids.forEach((l) => (l.style.transform = 'scaleY(0)'));
  put(turtle, TURTLE_AT, { facing: 1, scale: 0.8 });
  watch.reset(T_START);
  put(duck, DUCK_AT, { facing: 1, scale: 0.8 });
  if (part === 1) {
    bigClock.set(T_START);
    train.reset(1700);
    booth.pc(false);
    booth.screen(false);
    movie.reset(false);
    put(carp, [410, 620], { facing: -1, scale: 0.85 });
    put(crab, [520, GROUND], { facing: -1, scale: 0.85 });
    put(cat, [870, GROUND], { facing: -1, scale: 0.8 });
    put(tadpole, [-160, tadY(TAD_S)], { facing: -1, scale: TAD_S });
    put(fly, [840, 420], { facing: -1 });
  } else {
    // At the film, backs to the clock; the train waits behind them.
    bigClock.set(13 * 60 + 50);
    train.reset(0);
    booth.pc(true);
    booth.screen(true);
    movie.reset(true);
    put(carp, [410, 620], { facing: -1, scale: 0.85 });
    put(crab, [520, GROUND], { facing: -1, scale: 0.85 });
    put(cat, [870, GROUND], { facing: -1, scale: 0.8 });
    put(tadpole, [960, tadY(TAD_S)], { facing: -1, scale: TAD_S });
    put(fly, [900, 430], { facing: -1 });
    actors.append(tadpole.el);
  }
}

// When the Turtle is asked the time: he wakes a little, opens his watch, answers, and dozes off again.
async function turtleTells(id) {
  stopZ();
  await twitch(turtle);
  await watch.open();
  await say(id, turtle);
  await wait(300);
  await watch.close();
  stopZ = snoring();
}

// ---- Part 1: the two o'clock train -----------------------------------------------------------------------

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

  // The station: ten past ten on the big clock. Today is the day.
  bigClock.glow();
  sound.chime();
  await say('a_date', null);

  // The tadpole hops in, all four legs, off to Beijing.
  await tadWalk(960, 2600, -1);
  await hop(tadpole, 28);
  await say('a_tad_go', tadpole);
  await Promise.all([hop(crab, 14), hop(cat, 12), hop(carp, 10)]);

  // The Duck, at the ticket window: two o'clock. The tadpole gets it wrong, on purpose.
  look(duck, tadpole.x);
  booth.flash();
  await say('a_duck_two', duck);
  markOver(tadpole, '？');
  await say('a_tad_er', tadpole);
  await Promise.all([puff(duck, 1.12), correction(), say('a_duck_liang', duck)]);
  await wait(400);
  ticketsTo([tadpole, crab, carp, cat, fly], '2:00');
  await wait(1600);

  // What time is it now? The Turtle, asleep on the bench, has a watch.
  look(tadpole, turtle.x);
  await tadHop();
  await say('a_tad_now', tadpole);
  await turtleTells('a_turtle_1010');
  bigClock.glow(2); // and the station clock agrees: 10:10

  // Lunch? And the plan for the day.
  look(crab, carp.x);
  await say('a_crab_lunch', crab);
  look(carp, crab.x);
  await say('a_carp_12', carp);
  hover();
  await fly.moveTo(700, 420, 600, 'ease-in-out');
  hover = flutter(fly);
  await say('a_fly_plan', fly);
  // Off on a delivery, fast.
  hover();
  sound.whoosh();
  await fly.moveTo(1750, 260, 900, 'ease-in');
  fly.show(false);

  // Time passes. The station clock runs on…
  await bigClock.run(11 * 60, 3000);
  bigClock.glow(2);
  look(cat, turtle.x);
  await shake(cat);
  await say('a_cat_now', cat);
  await turtleTells('a_turtle_1010b');
  markOver(cat, '？');
  bigClock.glow(3); // the class can see it: 11:00
  await wait(1200);

  // …to twelve. The Crab's tummy knows.
  await bigClock.run(12 * 60, 3000);
  tummy();
  await wiggle(crab, 4);
  await say('a_crab_eat', crab);
  await lunch([crab, carp, cat, tadpole]);

  // The Dragonfly comes back with a parcel: a new computer for the Duck.
  const passing = bigClock.run(12 * 60 + 50, 3600);
  const parcel = mover(fx, (g) => {
    svg('rect', { x: -34, y: -24, width: 68, height: 48, rx: 4, fill: '#c99560', stroke: '#6b4422', 'stroke-width': 2.5 }, g);
    svg('path', { d: 'M0 -24V24M-34 0H34', stroke: '#b3392b', 'stroke-width': 4 }, g);
  });
  put(fly, [1750, 260], { facing: 1 });
  parcel.set({ x: 1750, y: 330 });
  await passing;
  await Promise.all([fly.moveTo(1080, 400, 1300, 'ease-out'), parcel.to({ x: 1080, y: 470 }, 1300, { easing: 'ease-out' })]);
  hover = flutter(fly);
  look(fly, duck.x);
  await say('a_fly_pc', fly);
  await parcel.to({ x: PC[0], y: PC[1] }, 600, { arc: 60 });
  sound.pop();
  puffs(PC[0], PC[1], 6, 70);
  parcel.show(false);
  booth.pc(true);
  await Promise.all([puff(duck, 1.16), say('a_duck_pc', duck)]);
  hearts(duck.x - 40, duck.y - 190, 4);
  booth.screen(true);
  sparkleAt(fx, PC[0], PC[1]);
  hover();
  await fly.moveTo(900, 430, 700, 'ease-in-out');
  hover = flutter(fly);

  // What's in it? A film about Beijing!
  look(tadpole, PC[0]);
  await say('a_tad_pc', tadpole);
  await movie.open(true);
  await say('a_duck_film', duck);
  await hop(cat, 16);
  await say('a_cat_film', cat);
  // The Carp, careful, asks the time. (The clock says one.)
  await bigClock.run(13 * 60, 1200);
  look(carp, turtle.x);
  await say('a_carp_now', carp);
  await turtleTells('a_turtle_1010c');
  bigClock.glow(3);
  await wait(600);

  // Everyone turns to watch, backs to the clock. And behind them, at ten to two, the train comes in.
  lookAll(MOVIE[0]);
  look(fly, MOVIE[0]);
  await Promise.all([hop(crab, 10), hop(carp, 8), hop(cat, 10), hop(tadpole, 12)]);
  await Promise.all([bigClock.run(13 * 60 + 50, 7000), at(2400, () => train.arrive(4200))]);
  await wait(800);
  bigClock.glow(3);
  await wait(1200);

  // 现在几点？ Close up: the station clock, and the Turtle's watch.
  await closeup.show(13 * 60 + 50, T_START);
  await say('a_ask', null, { keep: 300 });
  ep.showQuestion(); // stays up for the class to discuss: A, B or C?
  hover();
  stopZ();
  sound.stopAmbience(2);
  return [];
}

// ---- Part 2: the stopped watch ------------------------------------------------------------------------

async function partTwo() {
  sound.startAmbience();
  await ep.loadName();
  ep.prepareNameClips();
  let hover = flutter(fly);
  stopZ = snoring();
  await wait(800);
  const creeping = bigClock.run(13 * 60 + 58, 5000, { ticking: false });
  await wait(2200);

  // The Carp's phone rings: her grandson, at home.
  sound.ring();
  await movie.open(false);
  look(carp, CALL[0]);
  kid.show(true);
  homeClock.set(13 * 60 + 58);
  await showCall(true, carp);
  const bob = kid.loop([{ transform: 'translateY(0) rotate(-3deg)' }, { transform: 'translateY(-8px) rotate(3deg)' }], { duration: 700, direction: 'alternate', easing: 'ease-in-out' });
  await say('g_kid_dad', kid);
  await say('b_carp_five', carp);
  await say('g_kid_film', kid);
  await say('b_carp_630', carp);
  await creeping;
  await say('b_carp_now', carp);
  // He looks at the clock on the wall: two o'clock. So does the station clock.
  await Promise.all([homeClock.run(14 * 60, 900), bigClock.run(14 * 60, 900)]);
  await say('g_kid_two', kid);
  bob();
  await showCall(false);

  // Two?! The whistle: the train is leaving!
  whistle(1.6);
  puffs(FUNNEL[0], FUNNEL[1] - 10, 8, 60);
  lookAll(300);
  look(fly, 300);
  markOver(tadpole, '！');
  markOver(crab, '！');
  bigClock.glow(2);
  await say('b_tad_two', tadpole);
  // Everyone runs after it, along the platform. The Turtle sleeps on.
  hover();
  const leaving = train.depart(6500);
  await Promise.all([
    leaving,
    at(400, () => tadWalk(390, 2600, 1)),
    at(300, () => walkTo(crab, [470, GROUND], 1800, { facing: 1, step: 180 })),
    at(500, () => walkTo(cat, [560, GROUND], 2400, { facing: 1, step: 180 })),
    at(200, () => swimTo(carp, 300, 610, 2400, 1)),
    at(600, () => fly.moveTo(-120, 380, 3200, 'ease-in')),
  ]);
  put(fly, [-120, 380], { facing: -1 });
  sound.sigh();
  await Promise.all([droop(crab), droop(carp), droop(cat), droop(tadpole)]);
  await say('b_crab_nogo', crab);

  // What time is it, really? The Dragonfly comes back and asks the Turtle.
  await fly.moveTo(820, 470, 1300, 'ease-out');
  hover = flutter(fly);
  look(fly, turtle.x);
  lookAll(turtle.x);
  await say('b_fly_now', fly);
  stopZ();
  await twitch(turtle);
  await watch.open();
  await say('b_turtle_1010', turtle);
  // She listens to it: no tick. A shake: nothing.
  hover();
  await fly.moveTo(watch.pose.x + 70, watch.pose.y + 10, 600, 'ease-in-out');
  mark(watch.pose.x + 20, watch.pose.y - 100, '…');
  await wait(1200);
  await watch.rattle();
  bigClock.run(14 * 60 + 5, 900);
  await say('b_fly_no', fly);

  // The Cat points at the big clock. Everyone looks at it, for the first time.
  await fly.moveTo(900, 420, 600, 'ease-in-out');
  hover = flutter(fly);
  lookAll(CLOCK[0]);
  look(fly, CLOCK[0]);
  await hop(cat, 18);
  bigClock.glow(4);
  await say('b_cat_look', cat);
  markOver(crab, '！');
  markOver(carp, '！');

  // The Turtle understands: that's why he is always late.
  await shake(turtle);
  await say('b_turtle_years', turtle);
  puffs(watch.pose.x, watch.pose.y, 8, 90); // fifty years of dust
  sound.sigh();
  await droop(turtle);
  await say('b_turtle_sorry', turtle);
  // The tadpole hops over to him.
  await Promise.all([tadWalk(600, 900, -1), walkTo(crab, [870, GROUND], 1500, { facing: -1 }), at(300, () => walkTo(cat, [450, GROUND], 900, { facing: 1 }))]);
  look(cat, turtle.x);
  look(tadpole, turtle.x);
  await lean(tadpole, 10);
  await say('b_tad_ok', tadpole);
  hearts(turtle.x - 20, turtle.top()[1], 5);

  // The Crab can fix anything with a claw.
  look(crab, watch.pose.x);
  await say('b_crab_look', crab);
  await watch.repair();
  watch.start();
  await say('b_crab_ok', crab);
  burst(fx, watch.pose.x, watch.pose.y, 10);
  sound.sparkle();
  // He sets it by the station clock. For the first time in fifty years, the right time.
  bigClock.run(14 * 60 + 10, 1400);
  await watch.face.run(14 * 60 + 10, 1400, { ticking: false });
  bigClock.glow(2);
  await say('b_turtle_now', turtle);
  await Promise.all([hop(tadpole, 24), hop(crab, 18), hop(carp, 14), hop(cat, 16), hop(turtle, 8)]);
  sound.chime();
  await wait(300);
  await watch.close();

  // The next train: Monday.
  booth.board('星期一 · 下午 2:00');
  booth.flash();
  look(duck, 600);
  await say('b_duck_mon', duck);
  look(tadpole, duck.x);
  await hop(tadpole, 26);
  await say('b_tad_liang', tadpole);
  pop(duck.x - 40, duck.y - 200, '✓', { size: 80, color: '#2f6a5a' });
  sound.chime();
  // A ticket for Monday, there and back.
  await Promise.all([tadWalk(990, 1600, -1), swimTo(carp, 860, 590, 1700, -1), walkTo(cat, [520, GROUND], 900, { facing: 1 }), walkTo(crab, [420, GROUND], 1900, { facing: 1 })]);
  [cat, crab].forEach((a) => look(a, duck.x));
  actors.append(tadpole.el);
  await say('b_tad_mon', tadpole);
  await say('b_duck_days', duck);
  await say('b_tad_three', tadpole);
  look(tadpole, carp.x);
  await say('b_carp_fri', carp);
  await hop(tadpole, 20);
  await say('b_tad_neng', tadpole);
  hearts(carp.x - 40, carp.y - 100, 3);
  look(cat, duck.x);
  await hop(cat, 16);
  await say('b_cat_home', cat);
  ticketsTo([tadpole, carp, cat, crab, fly, turtle], '星期一');
  await wait(1700);
  await Promise.all([
    hop(tadpole, 24),
    hop(crab, 18),
    hop(carp, 16),
    hop(cat, 14),
    hop(duck, 10),
    hop(turtle, 8),
    ep.sayAll('b_all_mon', [tadpole, duck, crab, carp, fly, cat, turtle], { keep: 500 }),
  ]);
  burst(fx, 700, 520, 16);
  sound.sparkle();
  await wait(800);

  // A cold wind. The Dragonfly flies low, very low, over the water.
  await coldWind();
  hover();
  await fly.moveTo(760, 850, 1600, 'ease-in'); // below the platform's edge, just above the water
  const skim = fly.loop([{ transform: 'translateX(-40px) rotate(-4deg)' }, { transform: 'translateX(40px) rotate(4deg)' }], { duration: 900, direction: 'alternate', easing: 'ease-in-out' });
  await Promise.all([shiver(tadpole), shiver(cat), shiver(crab), shiver(carp)]);
  markOver(tadpole, '？');
  await wait(1600);
  skim();

  const nextEl = $('#title-card');
  await showTitleCard(nextEl, ep.EP.next);
  await say('b_next', null, { subtitles: false, keep: 1500 });
  stopZ();
  sound.stopAmbience(2.5);
}
// A hop for the tadpole (no ticket to carry this time).
function tadHop(h = 20) {
  return hop(tadpole, h);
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

// Behind the start screen: the station as Part 1 begins (the train not in yet, the film and close-up hidden).
reset(1);
