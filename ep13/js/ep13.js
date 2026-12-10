// Episode 13 · 她买了不少衣服！ (Ha comprato un sacco di vestiti!). Unit 14.
//
// Part 1, "Il negozio del Granchio": 一月十三号，星期三，上午十点. The Crab opens his shop for the Spring Festival (我的商店！
//   你们来买衣服吧！). The tadpole comes back from the shops pushing an apple bigger than itself (the first dialogue, p. 104):
//   小黑，昨天上午你去哪儿了？ 我去商店买东西了。 你买什么了？ 我买了一点儿苹果。 一点儿？！ A tower of shopping bags walks
//   in (这是谁？) and topples: the Duck, in a red dress, a straw hat and sunglasses. 是我！ (the third dialogue, p. 105)
//   鸭子的衣服太漂亮了！ 是啊，她买了不少衣服！ The Dragonfly, loaded with parcels: 你买什么了？ 我没买，这些都是鸭子的
//   东西。 太多了！ 小黑，你买衣服了吗？ 我没买。 The Crab tries a hat on it: it vanishes underneath (这些衣服都太大了！).
//   The Turtle needs no clothes (我有这个！, knocking on his shell). The Cat calls the Duck: 你们在做什么呢？ 我们在买衣服呢！
//   北京很冷，你们都买些衣服吧！ Meanwhile the Turtle slips away past the 学车 sign. 乌龟老师呢？ Question: 乌龟老师去哪儿了？
// Part 2, "Quaranta minuti dopo": 上午十一点 (the second dialogue, p. 105). 你们看见乌龟老师了吗？ 看见了，他去学开车了。
//   他什么时候能回来？ 四十分钟后回来。 乌龟老师开车？！ The Duck's bags are presents: 这些不是我的东西，都是你们的！ Red knots
//   for the Carp, the Dragonfly and the Crab; nothing for the tadpole (对不起……). The Crab has made it a tiny red jacket:
//   这是你的衣服！我做的！ 太漂亮了！ 四十分钟后: the Turtle putters in, in a learner's car (我回来了！ 你开车去哪儿了？
//   我开车来商店了！ 四十分钟？！). A last parcel, from Beijing: seven plane tickets. 你们坐飞机来北京吧！ 坐飞机去北京！
//   The Turtle: 飞机？我开车去！ 下集：我是坐飞机来的。

import { createEpisode } from './episode-kit.js';
import { Actor, burst, flutter, hideTitleCard, makeHatchling, showTitleCard, sparkleAt, svg, wait, waddle } from './stage.js';

const $ = (sel) => document.querySelector(sel);
const scene = $('.scene');
const actors = $('#actors');
const props = $('#props');
const front = $('#front');

// Everyone who speaks stays within x 210-1390 (visible on a 4:3 projector).
const GROUND = 716; // the bank
const CALL = [1240, 290]; // the call window (right of the live-mode banner)
const CAL = [620, 396]; // the calendar on its post, mid-bank
const SHOP_X = 1170; // the Crab's shop (awning, rack, counter)
const SIGN_X = 275; // the driving school's sign, behind the Turtle
const APPLE_X = 860; // where the big apple stops
const PARCELS_X = 1150; // the heap of the Duck's parcels, in front of the counter
const TURTLE_AT = [330, 712];
const CARP_AT = [500, 628];
const CRAB_AT = [1010, GROUND];
const DUCK_AT = [1320, 712];
const TAD_X = 720;
const FLY_AT = [820, 400];
const UI = '"Atkinson Hyperlegible Next","Atkinson Hyperlegible",sans-serif';
const BRUSH = '"Ma Shan Zheng","Kaiti SC",serif';

const turtle = new Actor(actors, 'ch-turtle', { x: TURTLE_AT[0], y: TURTLE_AT[1], w: 260, h: 200 });
const carp = new Actor(actors, 'ch-carp', { x: CARP_AT[0], y: CARP_AT[1], w: 300, h: 204, anchor: 'center' });
const crab = new Actor(actors, 'ch-crab', { x: CRAB_AT[0], y: GROUND, w: 230, h: 186 });
const duck = new Actor(actors, 'ch-duck', { x: DUCK_AT[0], y: DUCK_AT[1], w: 200, h: 218 });
const tadpole = makeHatchling(actors, { x: TAD_X, y: 640, w: 240 });
const fly = new Actor(actors, 'ch-dragonfly', { x: FLY_AT[0], y: FLY_AT[1], w: 190, h: 139 });
const STACK = [turtle, carp, crab, duck, tadpole, fly];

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
const lookAll = (x, who = [tadpole, crab, carp, duck]) => who.forEach((a) => look(a, x));
const hop = (a, height = 18) =>
  a.gesture([{ transform: 'translateY(0)' }, { transform: `translateY(-${height}px)` }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out' });
const puff = (a, k = 1.14) =>
  a.gesture([{ transform: 'scale(1)' }, { transform: `scale(${k}) rotate(-3deg)`, offset: 0.3 }, { transform: `scale(${k}) rotate(3deg)`, offset: 0.6 }, { transform: 'scale(1)' }], { duration: 700 });
const lean = (a, deg = -8) => a.gesture([{ transform: 'rotate(0)' }, { transform: `rotate(${deg}deg) translateY(4px)`, offset: 0.5 }, { transform: 'rotate(0)' }], { duration: 700, easing: 'ease-in-out' });
const shake = (a) => a.gesture([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(0)' }], { duration: 800 });
const droop = (a) => a.gesture([{ transform: 'translateY(0) scale(1, 1)' }, { transform: 'translateY(12px) scale(1.04, 0.9)', offset: 0.5 }, { transform: 'translateY(0) scale(1, 1)' }], { duration: 1000, easing: 'ease-in-out' });
const wiggle = (a, times = 3) =>
  a.gesture([{ transform: 'rotate(0)' }, ...Array.from({ length: times }, (_, i) => ({ transform: `rotate(${i % 2 ? 6 : -6}deg)` })), { transform: 'rotate(0)' }], { duration: 160 * (times + 1) });
const twitch = (a) =>
  a.gesture([{ transform: 'translateY(0) scaleY(1)' }, { transform: 'translateY(-3px) scaleY(1.04)' }, { transform: 'translateY(0) scaleY(0.98)' }, { transform: 'translateY(-4px) scaleY(1.05)' }, { transform: 'translateY(0) scaleY(1)' }], { duration: 900 });
// Everyone laughs (a quick double hop).
const laugh = (who) => Promise.all(who.map((a, i) => wait(i * 90).then(() => hop(a, 10)).then(() => hop(a, 8))));
const at = (ms, fn) => wait(Math.max(0, ms)).then(fn).catch(() => {});
const centred = (el) => {
  el.style.transformBox = 'fill-box';
  el.style.transformOrigin = '50% 50%';
  return el;
};

// ---- On the phone: the Cat in Beijing ----------------------------------------------------------------------------

const callScenes = { cat: svg('g', {}, $('#phone-cat')) };
const callCat = new Actor(callScenes.cat, 'ch-cat', { x: 0, y: 34, w: 220, h: 174, anchor: 'center' });

const ep = await createEpisode({
  id: 'ep13',
  unitPage: '#',
  parts: { 1: partOne, 2: partTwo },
  reset,
  viewTop: 110,
  // The Cat is only ever in the call window: her tag goes just left of it.
  tagSpot: (who) => (who === 'cat' ? [1045, 330] : null),
  rewind: true, // ← goes back one line, as often as the class wants to hear it again
});
ep.stage = { duck, turtle, crab, carp, tadpole, dragonfly: fly, cat: callCat };
const { sound, fx } = ep;

// Whoever speaks steps to the front of the crowd.
const say = (id, who, opts) => {
  if (who && who.el.parentNode === actors) actors.append(who.el);
  return ep.say(id, who, opts);
};

// ---- Small marks and effects --------------------------------------------------------------------

function above(actor, lift = 50) {
  if (actor === callCat) return [CALL[0] - 170, CALL[1] - 60];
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
// Fireworks for the new year.
function fireworks() {
  [[420, 250], [1000, 220], [700, 300], [1150, 330]].forEach(([x, y], i) =>
    at(i * 260, () => {
      burst(fx, x, y, 10);
      sound.sparkle();
    }),
  );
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

// ---- The tadpole's scarf (Episode 11), drawn on it so it moves and turns with it -------------------------------

const K = tadpole.w / 220;
const H0 = (tadpole.w * 140) / 220; // makeHatchling placed the drawing for the 220 × 140 hatchling
const loc = (sx, sy) => `${(-tadpole.w / 2 + sx * K).toFixed(1)} ${(-H0 / 2 + sy * K).toFixed(1)}`;
const scarf = (() => {
  const g = svg('g', {}, tadpole.talkG);
  svg('path', { d: `M${loc(58, 102)}L${loc(48, 136)}L${loc(64, 138)}L${loc(72, 104)}Z`, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: `M${loc(52, 120)}L${loc(67, 122)}`, stroke: '#fbf8f1', 'stroke-width': 4 }, g);
  svg('path', { d: `M${loc(32, 90)}Q${loc(72, 106)} ${loc(114, 86)}L${loc(116, 100)}Q${loc(72, 122)} ${loc(30, 104)}Z`, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: `M${loc(50, 96)}L${loc(48, 110)}M${loc(72, 100)}L${loc(72, 114)}M${loc(94, 96)}L${loc(96, 108)}`, stroke: '#fbf8f1', 'stroke-width': 4 }, g);
  return g;
})();

// ---- Drawing on a character: symbol coordinates, inside its talkG (so it moves and turns with it) ---------

function wearOn(a, [vw, vh]) {
  const k = Math.min(a.w / vw, a.h / vh);
  const ox = -a.w / 2 + (a.w - vw * k) / 2;
  const oy = (a.anchor === 'bottom' ? -a.h : -a.h / 2) + (a.h - vh * k) / 2;
  const g = svg('g', { transform: `translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${k.toFixed(4)})` }, a.talkG);
  g.style.display = 'none';
  return g;
}
// A red Chinese knot (中国结) with a tassel, centred on (x, y).
function knot(g, x, y, k = 1) {
  const o = svg('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
  svg('path', { d: 'M0 -26V-16', stroke: '#b5862a', 'stroke-width': 2.5 }, o);
  svg('rect', { x: -11, y: -11, width: 22, height: 22, rx: 3, transform: 'rotate(45)', fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2.2 }, o);
  svg('path', { d: 'M-8 0H8M0 -8V8', stroke: '#e9c46a', 'stroke-width': 2 }, o);
  svg('path', { d: 'M-4 16V36M0 16V40M4 16V36', stroke: '#c8453a', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, o);
  svg('rect', { x: -6, y: 14, width: 12, height: 5, rx: 2, fill: '#e9c46a' }, o);
  return o;
}

// ---- The Crab's shop: an awning, a rack of clothes, a counter, two lanterns -------------------------------

const shop = (() => {
  const g = svg('g', {}, props);
  const [x1, x2] = [SHOP_X - 120, SHOP_X + 120];
  [x1 + 8, x2 - 8].forEach((x) => svg('rect', { x: x - 5, y: 470, width: 10, height: GROUND - 470, fill: '#6b4422' }, g));
  // The rack, and the clothes on it.
  svg('path', { d: `M${x1 + 20} 540H${x2 - 20}`, stroke: '#3a2412', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
  [['#c8453a', '#7a2618'], ['#2b6c9e', '#1c3f5e'], ['#e9c46a', '#b5862a'], ['#4a7a4c', '#2f4a30']].forEach(([fill, stroke], i) => {
    const x = x1 + 52 + i * 46;
    svg('path', { d: `M${x} 540v8M${x - 14} 556Q${x} 544 ${x + 14} 556`, fill: 'none', stroke: '#3a2412', 'stroke-width': 2.5 }, g);
    svg('path', { d: `M${x - 16} 556L${x - 26} 572L${x - 18} 578V${612 + (i % 2) * 10}H${x + 18}V578L${x + 26} 572L${x + 16} 556Q${x} 564 ${x - 16} 556Z`, fill, stroke, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
  });
  // The counter, with a 春 diamond.
  svg('rect', { x: x1 + 10, y: GROUND - 74, width: x2 - x1 - 20, height: 74, rx: 4, fill: '#a8743f', stroke: '#5e3a1c', 'stroke-width': 3 }, g);
  svg('path', { d: `M${x1 + 10} ${GROUND - 60}H${x2 - 10}`, stroke: '#5e3a1c', 'stroke-width': 2 }, g);
  svg('rect', { x: SHOP_X - 18, y: GROUND - 54, width: 36, height: 36, transform: `rotate(45 ${SHOP_X} ${GROUND - 36})`, fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2 }, g);
  const spring = svg('text', { x: SHOP_X, y: GROUND - 26, 'text-anchor': 'middle', style: `font: 400 26px ${BRUSH}; fill:#e9c46a` }, g);
  spring.textContent = '春';
  // The awning (it rolls down when the shop opens), with 商店 on it.
  const awning = svg('g', {}, g);
  awning.style.transformBox = 'fill-box';
  awning.style.transformOrigin = '50% 0%';
  svg('rect', { x: x1 - 10, y: 450, width: x2 - x1 + 20, height: 46, fill: '#fbf8f1', stroke: '#7a2618', 'stroke-width': 3 }, awning);
  for (let i = 0; i < 6; i++) svg('rect', { x: x1 - 10 + i * 45, y: 450, width: 22, height: 46, fill: '#c8453a' }, awning);
  svg('path', { d: `M${x1 - 10} 496${Array.from({ length: 6 }, (_, i) => `q22.5 18 45 0`).join('')}`, fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 3 }, awning);
  svg('rect', { x: SHOP_X - 62, y: 456, width: 124, height: 36, rx: 6, fill: '#fbf8f1', stroke: '#7a2618', 'stroke-width': 2.5 }, awning);
  const sign = svg('text', { x: SHOP_X, y: 484, 'text-anchor': 'middle', style: `font: 400 32px ${BRUSH}; fill:#b3392b` }, awning);
  sign.textContent = '商店';
  // Two lanterns from the awning's corners.
  [x1 - 4, x2 + 4].forEach((x, i) => {
    const l = svg('g', { class: 'lantern' }, g);
    l.style.animationDelay = `${-i * 0.7}s`;
    svg('path', { d: `M${x} 500V514`, stroke: '#3a2412', 'stroke-width': 2 }, l);
    svg('ellipse', { cx: x, cy: 538, rx: 22, ry: 20, fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2 }, l);
    svg('rect', { x: x - 9, y: 514, width: 18, height: 6, rx: 2, fill: '#e9c46a' }, l);
    svg('rect', { x: x - 8, y: 556, width: 16, height: 5, rx: 2, fill: '#e9c46a' }, l);
    svg('path', { d: `M${x - 4} 561V576M${x} 561V580M${x + 4} 561V576`, stroke: '#c8453a', 'stroke-width': 2 }, l);
  });
  return {
    shut() {
      awning.getAnimations().forEach((a) => a.cancel());
      awning.style.transform = 'scaleY(0.25)';
    },
    open() {
      awning.getAnimations().forEach((a) => a.cancel());
      awning.style.transform = '';
    },
    async rollDown() {
      sound.whoosh();
      await awning.animate([{ transform: 'scaleY(0.25)' }, { transform: 'scaleY(1.06)', offset: 0.8 }, { transform: 'scaleY(1)' }], { duration: 700, easing: 'ease-out' }).finished.catch(() => {});
      awning.style.transform = '';
      sparkleAt(fx, SHOP_X, 470);
      sound.chime();
    },
  };
})();

// ---- The driving school's sign, on the left: 学车 ------------------------------------------------------------

const schoolSign = (() => {
  const g = svg('g', {}, props);
  const x = SIGN_X;
  svg('rect', { x: x - 5, y: 540, width: 10, height: GROUND - 540, fill: '#6b4422' }, g);
  const board = centred(svg('g', {}, g));
  svg('rect', { x: x - 62, y: 494, width: 124, height: 56, rx: 6, fill: '#e9c46a', stroke: '#8a6420', 'stroke-width': 3 }, board);
  const t = svg('text', { x: x - 14, y: 534, 'text-anchor': 'middle', style: `font: 400 34px ${BRUSH}; fill:#1c1b18` }, board);
  t.textContent = '学车';
  // A tiny car, and an arrow out to the left.
  svg('path', { d: `M${x + 22} 530h28v-8l-6-8h-14l-6 8Z`, fill: '#c8453a', stroke: '#1c1b18', 'stroke-width': 1.5 }, board);
  svg('circle', { cx: x + 28, cy: 532, r: 3.5, fill: '#1c1b18' }, board);
  svg('circle', { cx: x + 44, cy: 532, r: 3.5, fill: '#1c1b18' }, board);
  return {
    async glow() {
      sparkleAt(fx, x, 500);
      await board.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 600 }).finished.catch(() => {});
    },
  };
})();

// ---- The calendar on its post (one page today) -----------------------------------------------------------------

const calendar = (() => {
  const [cx, cy] = CAL;
  const g = svg('g', {}, props);
  svg('rect', { x: cx - 5, y: cy + 60, width: 10, height: GROUND - cy - 70, fill: '#6b4422' }, g);
  const card = centred(svg('g', {}, g));
  svg('rect', { x: cx - 64, y: cy - 70, width: 128, height: 136, rx: 8, fill: '#fbf8f1', stroke: '#8a7f6a', 'stroke-width': 3 }, card);
  svg('path', { d: `M${cx - 64} ${cy - 36}V${cy - 62}Q${cx - 64} ${cy - 70} ${cx - 56} ${cy - 70}H${cx + 56}Q${cx + 64} ${cy - 70} ${cx + 64} ${cy - 62}V${cy - 36}Z`, fill: '#c8453a', stroke: '#8a7f6a', 'stroke-width': 3 }, card);
  [-30, 30].forEach((dx) => svg('circle', { cx: cx + dx, cy: cy - 70, r: 6, fill: '#3e4b45' }, card));
  const text = (y, style, s) => (svg('text', { x: cx, y, 'text-anchor': 'middle', style }, card).textContent = s);
  text(cy - 44, `font: 400 24px ${BRUSH}; fill:#fbf8f1`, '一月');
  text(cy + 26, `font: 700 62px ${UI}; fill:#1c1b18`, '13');
  text(cy + 56, `font: 400 22px ${BRUSH}; fill:#57534a`, '星期三');
  return {
    async glow() {
      sparkleAt(fx, cx, cy - 10);
      await card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 600 }).finished.catch(() => {});
    },
  };
})();

// ---- Props that come and go --------------------------------------------------------------------------------------

// "A little" apple: bigger than the tadpole. Drawn standing on (0, 0).
const apple = mover(front, (g) => {
  svg('path', { d: 'M0 -112Q34 -136 60 -100Q78 -62 52 -18Q30 6 0 -6Q-30 6 -52 -18Q-78 -62 -60 -100Q-34 -136 0 -112Z', fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: 'M-38 -92Q-48 -70 -40 -48', fill: 'none', stroke: '#f1a89a', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.8 }, g);
  svg('path', { d: 'M0 -112Q-2 -130 6 -142', fill: 'none', stroke: '#5e3a1c', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  svg('path', { d: 'M6 -134Q28 -150 42 -132Q22 -120 6 -134Z', fill: '#6a9a4c', stroke: '#2f4a30', 'stroke-width': 2.5 }, g);
});
apple.inner.style.transformOrigin = '50% 55%';

// A shopping bag (handles, a colour, maybe 衣服 on it), standing on (0, 0).
function drawBag(g, fill, stroke, label) {
  svg('path', { d: 'M-16 -62Q-16 -82 0 -82Q16 -82 16 -62', fill: 'none', stroke: '#3a2412', 'stroke-width': 4 }, g);
  svg('path', { d: 'M-32 -64H32L36 0H-36Z', fill, stroke, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
  if (label) {
    const t = svg('text', { y: -22, 'text-anchor': 'middle', style: `font: 400 24px ${BRUSH}; fill:${stroke}` }, g);
    t.textContent = label;
  }
}
const BAGS = [
  ['#e9c46a', '#8a6420', '衣服'],
  ['#c8453a', '#5e2118', ''],
  ['#2b6c9e', '#1c3f5e', '衣服'],
  ['#e8a0b0', '#9c4a5d', ''],
  ['#4a7a4c', '#2f4a30', '衣服'],
];
// The tower: five bags, one on the other, with the Duck hidden behind. It topples into a pile.
const tower = (() => {
  const bags = BAGS.map(([f, s, l]) => mover(front, (g) => drawBag(g, f, s, l)));
  const stack = (x) => bags.map((b, i) => ({ x: x + (i % 2 ? 8 : -6), y: GROUND + 4 - i * 70, r: (i % 2 ? 4 : -3), s: 1.15 }));
  const PILE = [
    { x: 1218, y: GROUND + 8, r: -14, s: 1 },
    { x: 1262, y: GROUND + 12, r: 8, s: 1 },
    { x: 1384, y: GROUND + 10, r: 12, s: 1 },
    { x: 1236, y: GROUND - 52, r: 24, s: 0.9 },
    { x: 1408, y: GROUND - 40, r: -30, s: 0.9 },
  ];
  return {
    at(x) {
      stack(x).forEach((p, i) => bags[i].set(p));
      bags.forEach((b) => b.show(true));
    },
    pile() {
      PILE.forEach((p, i) => bags[i].set(p));
      bags.forEach((b) => b.show(true));
    },
    // In from the right, wobbling.
    async walkIn(to, ms = 2600) {
      const steps = 6;
      const from = bags[0].pose.x;
      for (let k = 1; k <= steps; k++) {
        const x = from + ((to - from) * k) / steps;
        sound.tap();
        await Promise.all(stack(x).map((p, i) => bags[i].to({ ...p, r: p.r + (k % 2 ? 4 : -4) }, ms / steps)));
      }
    },
    async topple() {
      sound.whoosh();
      await Promise.all(PILE.map((p, i) => wait(i * 70).then(() => bags[i].to(p, 650, { arc: 60 + i * 20, easing: 'ease-in' }))));
      sound.bump();
      puffs(1310, GROUND - 20, 6, 120, '#efe9dc');
    },
    bags,
  };
})();

// The Dragonfly's parcels: hanging under it, then in a heap in front of the counter.
const parcelsHanging = (() => {
  const g = wearOn(fly, [260, 190]);
  svg('path', { d: 'M116 110V130', stroke: '#7a5e3c', 'stroke-width': 3 }, g);
  [[96, 128, 44, 30, '#c99560'], [102, 158, 36, 26, '#d8b07a'], [92, 184, 52, 32, '#b88a52']].forEach(([x, y, w, h, fill]) => {
    svg('rect', { x, y, width: w, height: h, rx: 3, fill, stroke: '#6b4422', 'stroke-width': 2.5 }, g);
    svg('path', { d: `M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`, stroke: '#8a5a32', 'stroke-width': 2 }, g);
  });
  return (on) => (g.style.display = on ? '' : 'none');
})();
const parcelPile = mover(front, (g) => {
  [[-60, -34, 60, 36, '#c99560'], [4, -30, 50, 30, '#d8b07a'], [-30, -64, 54, 32, '#b88a52']].forEach(([x, y, w, h, fill]) => {
    svg('rect', { x, y, width: w, height: h, rx: 3, fill, stroke: '#6b4422', 'stroke-width': 2.5 }, g);
    svg('path', { d: `M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`, stroke: '#8a5a32', 'stroke-width': 2 }, g);
  });
});

// The Duck's new look: a straw hat with a flower, sunglasses (in January) and a red dress.
const outfit = (() => {
  const g = wearOn(duck, [220, 240]);
  svg('path', { d: 'M56 150Q58 120 94 116Q124 114 140 130L142 200Q100 214 54 200Q46 174 56 150Z', fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: 'M84 118Q96 130 112 118', fill: 'none', stroke: '#e9c46a', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  svg('path', { d: 'M54 196Q100 210 142 196', fill: 'none', stroke: '#e9c46a', 'stroke-width': 4 }, g);
  [[80, 158], [112, 176], [76, 184]].forEach(([cx, cy]) => svg('circle', { cx, cy, r: 5, fill: '#e9c46a' }, g));
  // The hat (over her cap).
  svg('path', { d: 'M64 58Q66 22 96 22Q126 22 128 58Z', fill: '#e9c46a', stroke: '#8a6420', 'stroke-width': 2.5 }, g);
  svg('ellipse', { cx: 96, cy: 58, rx: 62, ry: 11, fill: '#efd38a', stroke: '#8a6420', 'stroke-width': 2.5 }, g);
  svg('path', { d: 'M66 48H126', stroke: '#c8453a', 'stroke-width': 6 }, g);
  svg('circle', { cx: 120, cy: 42, r: 9, fill: '#e8a0b0', stroke: '#9c4a5d', 'stroke-width': 2 }, g);
  svg('circle', { cx: 120, cy: 42, r: 3, fill: '#e9c46a' }, g);
  // The sunglasses: they slide down her bill in Part 2.
  const glasses = svg('g', {}, g);
  svg('ellipse', { cx: 84, cy: 80, rx: 14, ry: 10, fill: '#1c1b18', stroke: '#3a2412', 'stroke-width': 2 }, glasses);
  svg('path', { d: 'M98 78L122 74M70 80L62 82', stroke: '#1c1b18', 'stroke-width': 3, 'stroke-linecap': 'round' }, glasses);
  svg('path', { d: 'M78 76q4 -3 8 -1', stroke: '#fbf8f1', 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' }, glasses);
  return {
    show(on) {
      g.style.display = on ? '' : 'none';
      glasses.getAnimations().forEach((a) => a.cancel());
    },
    glassesDown() {
      glasses.animate([{ transform: 'translate(0, 0)' }, { transform: 'translate(-6px, 12px)' }], { duration: 350, fill: 'forwards', easing: 'ease-in' });
    },
  };
})();

// A hat far too big for the tadpole (from the Crab's shop): it covers it completely.
const bigHat = mover(front, (g) => {
  svg('path', { d: 'M-96 0Q-100 -150 0 -156Q100 -150 96 0Z', fill: '#2b6c9e', stroke: '#1c3f5e', 'stroke-width': 4 }, g);
  svg('path', { d: 'M-96 -40H96', stroke: '#c8453a', 'stroke-width': 14 }, g);
  svg('ellipse', { cx: 0, cy: 0, rx: 150, ry: 20, fill: '#3a7fb5', stroke: '#1c3f5e', 'stroke-width': 4 }, g);
  svg('circle', { cx: 62, cy: -40, r: 14, fill: '#e9c46a', stroke: '#8a6420', 'stroke-width': 2 }, g);
});
bigHat.inner.style.transformOrigin = '50% 100%';

// Red knots from the Duck's bags, for the Carp, the Dragonfly and the Crab.
const knots = [
  [carp, [280, 190], [150, 64]],
  [fly, [260, 190], [92, 122]],
  [crab, [260, 210], [130, 118]],
].map(([a, vb, [x, y]]) => {
  const g = wearOn(a, vb);
  knot(g, x, y, 1.1);
  return { a, g };
});
const flyingKnot = mover(fx, (g) => knot(g, 0, 0, 1.1));

// The tadpole's tiny red jacket, made by the Crab: on the tadpole (under its scarf).
const jacket = (() => {
  const g = svg('g', {}, tadpole.talkG);
  tadpole.talkG.insertBefore(g, scarf);
  svg('path', { d: `M${loc(34, 100)}Q${loc(24, 124)} ${loc(40, 140)}L${loc(108, 140)}Q${loc(124, 122)} ${loc(116, 96)}Q${loc(74, 110)} ${loc(34, 100)}Z`, fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: `M${loc(74, 106)}L${loc(74, 140)}`, stroke: '#e9c46a', 'stroke-width': 3 }, g);
  [118, 130].forEach((sy) => svg('path', { d: `M${loc(66, sy)}L${loc(82, sy)}`, stroke: '#e9c46a', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g));
  g.style.display = 'none';
  return (on) => (g.style.display = on ? '' : 'none');
})();
// The same jacket, carried by the Crab.
const jacketHeld = mover(front, (g) => {
  svg('path', { d: 'M-26 -30Q-34 -6 -24 10H24Q34 -6 26 -30Q0 -20 -26 -30Z', fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: 'M0 -24V10M-6 -6H6M-6 2H6', stroke: '#e9c46a', 'stroke-width': 3 }, g);
});

// The Turtle's little open car, with a 学 sign on a pole (a learner). Drawn on (0, 0), facing right.
const car = (() => {
  const m = mover(front, (g) => {
    const body = svg('g', {}, g);
    svg('path', { d: 'M-56 -92V-58', stroke: '#3a2412', 'stroke-width': 4 }, body);
    svg('rect', { x: -76, y: -122, width: 40, height: 34, rx: 4, fill: '#e9c46a', stroke: '#8a6420', 'stroke-width': 2.5 }, body);
    const t = svg('text', { x: -56, y: -96, 'text-anchor': 'middle', style: `font: 400 26px ${BRUSH}; fill:#1c1b18` }, body);
    t.textContent = '学';
    svg('path', { d: 'M-92 -16Q-96 -50 -70 -56H34Q46 -56 56 -44L86 -40Q98 -36 96 -16Z', fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 3, 'stroke-linejoin': 'round' }, body);
    svg('path', { d: 'M40 -56L54 -84', stroke: '#9fb8c4', 'stroke-width': 6, 'stroke-linecap': 'round' }, body);
    svg('circle', { cx: 90, cy: -30, r: 5, fill: '#e9c46a' }, body);
    [-54, 58].forEach((cx) => {
      svg('circle', { cx, cy: -16, r: 18, fill: '#2e2b26', stroke: '#1c1b18', 'stroke-width': 2 }, body);
      svg('circle', { cx, cy: -16, r: 7, fill: '#d6cebb' }, body);
    });
  });
  return m;
})();
// Putt-putt: low notes, little shakes and exhaust puffs until stopped.
function putter() {
  let on = true;
  const body = car.inner.firstChild;
  body.classList.add('car-shake');
  (async () => {
    try {
      while (on) {
        sound.pluck(98, undefined, 0.5);
        puffs(car.pose.x - 104, car.pose.y - 20, 1, 10, '#d6cebb');
        await wait(300);
      }
    } catch {
      // wound back with ←
    }
  })();
  return () => {
    on = false;
    body.classList.remove('car-shake');
  };
}
const CAR_SEAT = 34; // the Turtle sits this far above the road
const TURTLE_IN_CAR = 0.5;

// The last parcel, from Beijing, and the seven plane tickets in it.
const bjBox = mover(front, (g) => {
  svg('rect', { x: -40, y: -56, width: 80, height: 56, rx: 4, fill: '#c99560', stroke: '#6b4422', 'stroke-width': 3 }, g);
  svg('rect', { x: -30, y: -46, width: 60, height: 26, rx: 3, fill: '#fbf8f1', stroke: '#8a7f6a', 'stroke-width': 1.5 }, g);
  const t = svg('text', { y: -26, 'text-anchor': 'middle', style: `font: 400 22px ${BRUSH}; fill:#b3392b` }, g);
  t.textContent = '北京';
});
const PLANE = 'M-16 0L12 -2Q18 0 12 2Z M-2 -1L-10 -12H-5L6 -1Z M-2 1L-10 12H-5L6 1Z M-16 0L-20 -6H-16L-12 0Z';
const tickets = Array.from({ length: 7 }, () =>
  mover(front, (g) => {
    svg('rect', { x: -34, y: -22, width: 68, height: 44, rx: 5, fill: '#dceff2', stroke: '#2b6c9e', 'stroke-width': 2.5 }, g);
    svg('path', { d: 'M14 -22V22', stroke: '#2b6c9e', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, g);
    svg('path', { d: PLANE, fill: '#2b6c9e', transform: 'translate(-12 -4)' }, g);
    const t = svg('text', { x: -12, y: 16, 'text-anchor': 'middle', style: `font: 400 13px ${BRUSH}; fill:#1c1b18` }, g);
    t.textContent = '北京';
  }),
);

// ---- What the phone shows: the Cat in her café in Beijing -------------------------------------------------------

(() => {
  const c = callScenes.cat;
  svg('rect', { x: -120, y: -120, width: 240, height: 240, fill: '#f3e2c4' }, c);
  svg('rect', { x: -96, y: -96, width: 88, height: 96, fill: '#9fb8c4', stroke: '#7a2618', 'stroke-width': 6 }, c);
  svg('path', { d: 'M-52 -96V0M-96 -48H-8', stroke: '#7a2618', 'stroke-width': 4 }, c);
  svg('path', { d: 'M-90 -14Q-70 -26 -50 -16Q-30 -28 -14 -16V-4H-90Z', fill: '#fbf8f1' }, c);
  svg('path', { d: 'M54 -120V-96', stroke: '#3a2412', 'stroke-width': 2 }, c);
  svg('ellipse', { cx: 54, cy: -76, rx: 22, ry: 20, fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2 }, c);
  svg('rect', { x: 46, y: -58, width: 16, height: 5, fill: '#e9c46a' }, c);
  svg('rect', { x: -120, y: 74, width: 240, height: 50, fill: '#8a5a32' }, c);
  svg('path', { d: 'M-120 74H120', stroke: '#3a2412', 'stroke-width': 3 }, c);
  c.append(callCat.el);
  svg('path', { d: 'M60 74Q56 50 76 48Q96 50 92 74Z', fill: '#4a7a8a', stroke: '#1c3f5e', 'stroke-width': 2 }, c);
  svg('path', { d: 'M92 60Q104 56 104 48', fill: 'none', stroke: '#1c3f5e', 'stroke-width': 3 }, c);
})();
const callClip = svg('clipPath', { id: 'call-clip' }, $('#phone'));
svg('circle', { r: 112 }, callClip);
$('#phone-cat').setAttribute('clip-path', 'url(#call-clip)');
$('#phone').setAttribute('transform', `translate(${CALL[0]} ${CALL[1]})`);

// ---- Resetting the scene ------------------------------------------------------------------------------

let stopRing = () => {};
let stopPutter = () => {};
function reset(part) {
  STACK.forEach((a) => actors.append(a.el));
  scene.getAnimations().forEach((a) => a.cancel());
  stopRing();
  stopPutter();
  $('#phone').getAnimations().forEach((a) => a.cancel());
  $('#phone').style.opacity = '0';
  callShows('cat', '北京 · Pechino');
  tadpole.lids.forEach((l) => (l.style.transform = 'scaleY(0)'));
  put(carp, CARP_AT, { facing: -1, scale: 0.85 });
  put(crab, CRAB_AT, { facing: -1, scale: 0.85 });
  put(callCat, [0, 34], { facing: 1 });
  scarf.style.display = '';
  outfit.show(true);
  parcelsHanging(false);
  knots.forEach((k) => (k.g.style.display = 'none'));
  jacket(false);
  [flyingKnot, bigHat, jacketHeld, bjBox, ...tickets].forEach((m) => m.show(false));
  if (part === 1) {
    // Ten in the morning: the shop is still shut; the tadpole and the Duck are out shopping, the Dragonfly delivering.
    shop.shut();
    put(turtle, TURTLE_AT, { facing: -1, scale: 0.8 });
    put(tadpole, [-200, tadY(1)], { facing: -1, scale: 1 });
    apple.set({ x: -60, y: GROUND + 4, r: 0, s: 1 });
    put(duck, DUCK_AT, { facing: 1, scale: 0.8, visible: false });
    tower.at(1720);
    put(fly, [1760, 300], { facing: 1 });
    parcelPile.show(false);
    car.set({ x: -200, y: GROUND + 6, r: 0, s: 1 });
  } else {
    // Eleven: the Turtle is at the driving school. The bags and the parcels lie where they fell.
    shop.open();
    put(turtle, [-200, GROUND + 6 - CAR_SEAT], { facing: -1, scale: TURTLE_IN_CAR, visible: false });
    put(tadpole, [TAD_X, tadY(1)], { facing: -1, scale: 1 });
    apple.set({ x: APPLE_X, y: GROUND + 4, r: 0, s: 1 });
    put(duck, DUCK_AT, { facing: 1, scale: 0.8 });
    tower.pile();
    put(fly, FLY_AT, { facing: 1 });
    parcelPile.set({ x: PARCELS_X, y: GROUND + 8, r: 0, s: 1 });
    parcelPile.show(true);
    car.set({ x: -200, y: GROUND + 6, r: 0, s: 1 });
  }
  apple.show(true);
  car.show(true);
}

// ---- Part 1: 她买了不少衣服！ -------------------------------------------------------------------------------------

async function partOne() {
  sound.startAmbience();
  await ep.loadName();
  ep.prepareNameClips();
  const titleEl = $('#title-card');
  await showTitleCard(titleEl, ep.EP.title);
  await say('a_title', null, { subtitles: false, keep: 500 });
  await hideTitleCard(titleEl);
  let hover = () => {};

  // Wednesday 13 January. The Crab opens his shop.
  calendar.glow();
  sound.chime();
  await say('a_date', null);
  look(crab, SHOP_X);
  await shop.rollDown();
  look(crab, 600);
  await Promise.all([puff(crab, 1.14), say('a_crab_open', crab)]);

  // The tadpole comes back from the shops, pushing… a little apple.
  lookAll(0, [carp, crab, turtle]);
  sound.bump();
  await Promise.all([tadWalk(TAD_X, 2600, -1), apple.to({ x: APPLE_X, r: 720 }, 2600)]);
  sound.bump();
  look(carp, tadpole.x);
  look(tadpole, carp.x);
  await say('a_carp_where', carp);
  await say('a_tad_shop', tadpole);
  await say('a_carp_what', carp);
  look(tadpole, APPLE_X);
  await Promise.all([hop(tadpole, 20), say('a_tad_apple', tadpole)]);
  look(crab, APPLE_X);
  markOver(crab, '！？');
  await Promise.all([shake(crab), say('a_crab_little', crab)]);
  await laugh([carp, turtle, crab]);

  // A tower of shopping bags walks in…
  lookAll(1500, [tadpole, crab, carp, turtle]);
  await tower.walkIn(DUCK_AT[0] - 10);
  markOver(turtle, '？');
  await say('a_turtle_who', turtle);
  // …and topples. Inside: the Duck, all new.
  await tower.topple();
  duck.show(true);
  sparkleAt(fx, duck.x - 20, duck.y - 150);
  sound.sparkle();
  lookAll(duck.x, [tadpole, crab, carp, turtle]);
  await Promise.all([puff(duck, 1.12), say('a_duck_me', duck)]);
  hearts(duck.x - 30, duck.y - 220, 3);
  await say('a_carp_pretty', carp);
  look(crab, duck.x);
  await Promise.all([hop(crab, 16), say('a_crab_yes', crab)]);

  // The Dragonfly, loaded with parcels.
  parcelsHanging(true);
  await fly.moveTo(PARCELS_X + 20, 470, 1500, 'ease-in-out');
  hover = flutter(fly);
  lookAll(fly.x, [tadpole, carp, turtle]);
  await say('a_turtle_fly', turtle);
  look(fly, turtle.x);
  await say('a_fly_none', fly);
  // The parcels drop in a heap.
  parcelsHanging(false);
  parcelPile.set({ x: fly.x - 20, y: fly.y - 10, r: 0, s: 1 });
  parcelPile.show(true);
  await parcelPile.to({ x: PARCELS_X, y: GROUND + 8 }, 450, { easing: 'ease-in' });
  sound.bump();
  puffs(PARCELS_X, GROUND - 10, 4, 80, '#efe9dc');
  hover();
  await fly.moveTo(FLY_AT[0], FLY_AT[1], 900, 'ease-in-out');
  hover = flutter(fly);
  await Promise.all([laugh([tadpole, crab, carp, turtle]), ep.sayAll('a_all_many', [tadpole, crab, carp, fly, turtle], { keep: 300 })]);

  // And the tadpole? Nothing.
  look(duck, tadpole.x);
  look(tadpole, duck.x);
  await say('a_duck_you', duck);
  await Promise.all([droop(tadpole), say('a_tad_no', tadpole)]);
  // The Crab brings a hat from his shop. Far too big.
  look(crab, tadpole.x);
  bigHat.set({ x: SHOP_X - 60, y: 600, r: 0, s: 0.3 });
  bigHat.show(true);
  await bigHat.to({ s: 0.5 }, 250);
  await say('a_crab_hat', crab);
  await bigHat.to({ x: tadpole.x - 10, y: GROUND + 8, s: 1 }, 800, { arc: 140 });
  sound.bump();
  const wob = bigHat.inner.animate([{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }], { duration: 260, iterations: 8, direction: 'alternate' });
  await say('a_tad_big', tadpole);
  wob.cancel();
  await laugh([crab, carp, duck, turtle]);
  await bigHat.to({ x: SHOP_X - 60, y: 600, s: 0.4 }, 700, { arc: 100 });
  bigHat.show(false);
  look(tadpole, crab.x);
  await droop(tadpole);

  // The Turtle needs no clothes.
  look(crab, turtle.x);
  await say('a_crab_turtle', crab);
  look(turtle, crab.x);
  for (let i = 0; i < 2; i++) {
    sound.tap();
    pop(turtle.x + 10, turtle.y - 150, '咚', { size: 40, color: '#5c4526', ms: 900, font: BRUSH });
    await wait(260);
  }
  await say('a_turtle_shell', turtle);
  await laugh([crab, carp, duck, tadpole]);

  // The Cat calls the Duck from Beijing.
  sound.ring();
  await wiggle(duck, 2);
  look(duck, CALL[0]);
  await showCall(true, duck);
  lookAll(CALL[0], [tadpole, crab, carp, fly]);
  await say('a_cat_wei', callCat);
  await say('a_duck_buy', duck);
  // While everyone looks at the call, the Turtle slips away, past the driving-school sign.
  await Promise.all([say('a_cat_cold', callCat), walkTo(turtle, [-240, GROUND], 6000, { facing: 1, step: 420 })]);
  turtle.show(false);
  await showCall(false);
  look(fly, 200);
  await say('a_fly_where', fly);
  lookAll(200, [tadpole, crab, carp, duck]);
  markOver(tadpole, '？');
  markOver(crab, '？');
  schoolSign.glow();

  await say('a_ask', null, { keep: 300 });
  ep.showQuestion(); // stays up for the class to discuss: A, B or C?
  hover();
  sound.stopAmbience(2);
  return [];
}

// ---- Part 2: 四十分钟后 -----------------------------------------------------------------------------------------

async function partTwo() {
  sound.startAmbience();
  await ep.loadName();
  ep.prepareNameClips();
  let hover = flutter(fly);
  await wait(600);
  sound.chime();
  await say('b_time', null);

  // Where is the Turtle?
  lookAll(TURTLE_AT[0], [tadpole, crab, duck]);
  await say('b_tad_see', tadpole);
  look(carp, SIGN_X);
  schoolSign.glow();
  await say('b_carp_see', carp);
  look(tadpole, carp.x);
  await say('b_tad_when', tadpole);
  look(carp, tadpole.x);
  await say('b_carp_40', carp);
  // The Turtle, driving?! The Duck's sunglasses slide down.
  look(duck, tadpole.x);
  outfit.glassesDown();
  markOver(duck, '！？');
  await Promise.all([puff(duck, 1.12), say('b_duck_car', duck)]);
  await laugh([crab, carp, tadpole]);

  // The Duck's bags: presents for everyone.
  look(duck, 600);
  sound.chime();
  sparkleAt(fx, 1240, GROUND - 60);
  await Promise.all([hop(duck, 14), say('b_duck_gifts', duck)]);
  lookAll(duck.x, [tadpole, crab, carp]);
  look(fly, duck.x);
  for (const [i, k] of knots.entries()) {
    const [tx, ty] = above(k.a, -40);
    flyingKnot.set({ x: 1240, y: GROUND - 80, r: 0, s: 0.6 });
    flyingKnot.show(true);
    sound.pop();
    await flyingKnot.to({ x: tx, y: ty, s: 1 }, 700, { arc: 120 });
    flyingKnot.show(false);
    k.g.style.display = '';
    sparkleAt(fx, tx, ty);
    sound.sparkle();
    if (k.a === carp) {
      hearts(carp.x, carp.y - 90, 3);
      await say('b_carp_thanks', carp);
    } else if (k.a === fly) {
      hearts(fly.x, fly.y - 120, 3);
      await say('b_fly_thanks', fly);
    } else {
      await hop(crab, 16);
    }
    await wait(i === 2 ? 300 : 100);
  }
  // Nothing for the tadpole: everything is too big.
  look(duck, tadpole.x);
  look(tadpole, duck.x);
  await say('b_duck_sorry', duck);
  await droop(tadpole);
  // The Crab has made it one himself.
  look(crab, tadpole.x);
  jacketHeld.set({ x: crab.x - 70, y: crab.y - 80, r: 0, s: 0.3 });
  jacketHeld.show(true);
  await jacketHeld.to({ s: 1 }, 300, { easing: 'ease-out' });
  await walkTo(crab, [APPLE_X + 140, GROUND], 700, { facing: 1, step: 200 });
  jacketHeld.set({ x: crab.x - 70, y: crab.y - 80 });
  await say('b_crab_tiny', crab);
  await jacketHeld.to({ x: tadpole.x, y: tadpole.y + 10, s: 0.6 }, 600, { arc: 80 });
  jacketHeld.show(false);
  jacket(true);
  sparkleAt(fx, tadpole.x, tadpole.y);
  sound.sparkle();
  look(tadpole, crab.x);
  await Promise.all([hop(tadpole, 26), say('b_tad_thanks', tadpole)]);
  hearts(tadpole.x, tadpole.y - 110, 5);
  await walkTo(crab, CRAB_AT, 700, { facing: 1, step: 200 });
  look(crab, tadpole.x);
  await Promise.all([hop(duck, 12), hop(crab, 14), hop(carp, 10), ep.sayAll('b_all_pretty', [duck, crab, carp, fly], { keep: 300 })]);

  // Forty minutes later: putt-putt-putt…
  sound.chime();
  await say('b_time40', null);
  lookAll(0, [tadpole, crab, carp, duck]);
  look(fly, 0);
  turtle.show(true);
  turtle.face(-1);
  stopPutter = putter();
  const X = TURTLE_AT[0] + 10;
  await Promise.all([car.to({ x: X }, 7000, { easing: 'linear' }), turtle.moveTo(X + 6, GROUND + 6 - CAR_SEAT, 7000, 'linear', TURTLE_IN_CAR)]);
  stopPutter();
  sound.bump();
  await say('b_turtle_back', turtle);
  look(fly, turtle.x);
  await say('b_fly_where', fly);
  await Promise.all([hop(turtle, 8), say('b_turtle_shop', turtle)]);
  look(crab, turtle.x);
  markOver(crab, '？！');
  await Promise.all([shake(crab), say('b_crab_40', crab)]);
  await laugh([tadpole, carp, duck, crab]);

  // One last parcel: from Beijing.
  hover();
  await fly.moveTo(1700, 260, 900, 'ease-in');
  bjBox.set({ x: 1700, y: 330, r: 0, s: 0.8 });
  bjBox.show(true);
  await Promise.all([fly.moveTo(TAD_X + 170, 470, 1300, 'ease-out'), bjBox.to({ x: TAD_X + 160, y: 540 }, 1300, { easing: 'ease-out' })]);
  hover = flutter(fly);
  await bjBox.to({ y: GROUND + 6, s: 1 }, 400, { easing: 'ease-in' });
  sound.bump();
  look(fly, tadpole.x);
  look(tadpole, bjBox.pose.x);
  await say('b_fly_parcel', fly);
  // The Cat calls.
  sound.ring();
  await wait(900);
  callShows('cat', '北京 · Pechino');
  await showCall(true, tadpole);
  await say('b_cat_wei', callCat);
  // Inside: seven plane tickets.
  sound.pop();
  const bx = bjBox.pose.x;
  await Promise.all(
    tickets.map((t, i) => {
      t.set({ x: bx, y: GROUND - 30, r: 0, s: 0.3 });
      t.show(true);
      return wait(i * 90).then(() => t.to({ x: bx - 210 + i * 70, y: 560 - Math.abs(i - 3) * 14, r: (i - 3) * 8, s: 1 }, 600, { arc: 50, easing: 'ease-out' }));
    }),
  );
  sound.sparkle();
  look(tadpole, bx);
  await say('b_tad_seen', tadpole);
  await say('b_cat_plane', callCat);
  lookAll(bx, [crab, carp, duck]);
  fireworks();
  await Promise.all([hop(tadpole, 26), hop(crab, 14), hop(carp, 10), hop(duck, 12), ep.sayAll('b_all_plane', [tadpole, duck, crab, carp, fly], { keep: 400 })]);
  // The Turtle would rather drive.
  lookAll(turtle.x, [tadpole, crab, carp, duck]);
  look(fly, turtle.x);
  stopPutter = putter();
  await say('b_turtle_drive', turtle);
  stopPutter();
  await laugh([tadpole, crab, carp, duck]);
  await showCall(false);
  await wait(800);

  const nextEl = $('#title-card');
  await showTitleCard(nextEl, ep.EP.next);
  await say('b_next', null, { subtitles: false, keep: 1500 });
  hover();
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

// Behind the start screen: the shop as Part 1 begins.
reset(1);
