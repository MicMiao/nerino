// Episode 12 · 我在睡觉呢！ (Sto dormendo!). Unit 13.
//
// Part 1, "Sto dormendo!": 一月六号，星期三，上午十点. The pond is under snow; the tadpole has slept since 14 December, under
//   its scarf, next to the red snowman cup. The Carp's phone rings: the Cat, from Beijing (the first dialogue, p. 98):
//   喂，你在做什么呢？ 我在看书呢。 (a cookbook) 螃蟹也在看书吗？ 他没看书，他在学做中国菜呢。 The Crab, white with flour,
//   learning from a cooking show on the Duck's TV: 我在学做饺子呢！ 小黑呢？ 小黑在睡觉呢。 你们给小黑打电话吧！
//   Three ways to wake it (吧): the Duck turns the TV up full (小黑，看电视吧！), the Crab waves a steaming dumpling under
//   its nose (小黑，吃饺子吧！), the Dragonfly calls the phone next to it (我给小黑打电话吧！). It answers half asleep: 喂……？
//   小黑，你在做什么呢？ (the Dragonfly is right there) 我在睡觉呢！ The snow slides off. 新年快乐！ The tadpole thinks
//   it is still the 14th: 两点！我们去北京！ The Turtle, asleep: 今天一月六号。 What it missed, on the calendar going
//   backwards (the second dialogue, p. 99): 昨天上午你在做什么呢？ 我在睡觉呢。 星期一呢？ 我在睡觉呢。 十二月二十五号呢？
//   (a Christmas present) 我在睡觉呢！你们呢？ 我在家看电视呢。你喜欢看电视吗？ 我不喜欢看电视，我喜欢看电影。
//   The Turtle yawns: 你们看电影吧，我睡觉。 Question: 乌龟老师在做什么呢？
// Part 2, "Il numero sbagliato": 上午十一点. 小猫的电话是多少？ The Duck reads her notebook: 八二三零四幺五五. The tadpole
//   dials with yī; the Crab: 不是一，是幺！ Someone answers: 汪！汪汪！ (the third dialogue, p. 99) 八二三零四幺五五，这是
//   小猫的电话吗？ 不是。她的电话是八二三零四幺五六。 (the Duck looks closer: a 6) 好，我现在给她打电话。 The Carp:
//   她在工作呢，你下午打吧。 So: 我们学做中国菜吧！ Dumplings: the Dragonfly's has wings (这是我的饺子！), a giant
//   lopsided one (这是谁的饺子？) and the Duck, white with flour: 不是我的！ The Turtle, in his sleep: 我喜欢吃饺子……
//   下午三点: the Cat calls. 你没在睡觉？ 我没在睡觉！我在学做中国菜呢！ 春节你们来北京吧！ Lanterns. 春节去北京！
//   The shout wakes the Turtle: 喂？我在睡觉呢！ The Duck: 春节去北京？我想买衣服！ 下集：她买了不少衣服。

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
const CAL = [300, 396]; // the calendar on its post, above the Turtle
const TV_X = 1170; // the Duck's TV, standing on the bank
const BOARD_X = 1000; // the Crab's pastry board, in front of him
const TURTLE_AT = [320, 712];
const CARP_AT = [490, 628];
const CRAB_AT = [1000, GROUND];
const DUCK_AT = [1330, 712];
const TAD_X = 740;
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

// ---- Who is on the phone: the Cat in Beijing, and (a wrong number) a puppy ----------------------------------

const callScenes = {
  cat: svg('g', {}, $('#phone-cat')),
  dog: svg('g', {}, $('#phone-cat')),
};
const callCat = new Actor(callScenes.cat, 'ch-cat', { x: 0, y: 34, w: 220, h: 174, anchor: 'center' });
const dog = new Actor(callScenes.dog, 'ch-dog', { x: 0, y: 36, w: 190, h: 162, anchor: 'center' });

const ep = await createEpisode({
  id: 'ep12',
  unitPage: '#',
  parts: { 1: partOne, 2: partTwo },
  reset,
  viewTop: 110,
  // The Cat is only ever in the call window: her tag goes just left of it.
  tagSpot: (who) => (who === 'cat' ? [1045, 330] : null),
  extraRoles: { dog: { role: 'dog', it: 'Il cagnolino', zh: '小狗' } },
  rewind: true, // ← goes back one line, as often as the class wants to hear it again
});
ep.stage = { duck, turtle, crab, carp, tadpole, dragonfly: fly, cat: callCat, dog };
const { sound, fx } = ep;

// Whoever speaks steps to the front of the crowd.
const say = (id, who, opts) => {
  if (who && who.el.parentNode === actors) actors.append(who.el);
  return ep.say(id, who, opts);
};

// ---- Small marks and effects --------------------------------------------------------------------

function above(actor, lift = 50) {
  if (actor === callCat || actor === dog) return [CALL[0] - 170, CALL[1] - 60];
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
const flourPuff = (x, y) => puffs(x, y, 6, 70, '#fbf8f1');
// Steam rising from something hot, for a few seconds.
function steam(x, y, times = 5) {
  for (let i = 0; i < times; i++) at(i * 450, () => puffs(x + (Math.random() - 0.5) * 10, y, 1, 10, '#f1ecdf'));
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
// Zzz over someone asleep, until the returned function is called.
function snoring(who = turtle, { dx = -40, sound: snore = true } = {}) {
  let on = true;
  (async () => {
    try {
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
    } catch {
      // wound back with ←: reset() has stopped it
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

// ---- A dumpling (饺子), drawn at (x, y) -------------------------------------------------------------------

function dumpling(parent, x, y, k = 1, { rot = 0, wings = false, lopsided = false } = {}) {
  const g = svg('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${k})` }, parent);
  if (wings) {
    // The Dragonfly's: four little wings and two eyes.
    [[-16, -28, -30], [16, -28, 30], [-24, -18, -60], [24, -18, 60]].forEach(([cx, cy, r]) =>
      svg('ellipse', { cx, cy, rx: 18, ry: 6, fill: '#d9ecf2', stroke: '#6f9fb0', 'stroke-width': 1.8, transform: `rotate(${r} ${cx} ${cy})` }, g),
    );
  }
  const body = lopsided ? 'M-34 8Q-40 -30 -4 -22Q34 -34 30 4Q8 20 -34 8Z' : 'M-30 6Q-30 -22 0 -24Q30 -22 30 6Q0 14 -30 6Z';
  svg('path', { d: body, fill: '#f6f0e2', stroke: '#b9ad96', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: lopsided ? 'M-22 -18l2 -9M-8 -20l4 -10M10 -24l-2 -8M22 -20l-4 -8' : 'M-18 -16l4 -7M-6 -21l3 -7M6 -21l-1 -7M18 -16l-3 -7', fill: 'none', stroke: '#b9ad96', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
  if (wings) {
    svg('circle', { cx: -8, cy: -6, r: 2.6, fill: '#1c1b18' }, g);
    svg('circle', { cx: 8, cy: -6, r: 2.6, fill: '#1c1b18' }, g);
  }
  return g;
}

// ---- The calendar on its post: it goes back to the days the tadpole slept through -------------------------

const JAN6 = { m: '一月', d: '6', w: '星期三' };
const JAN5 = { m: '一月', d: '5', w: '星期二' };
const JAN4 = { m: '一月', d: '4', w: '星期一' };
const DEC25 = { m: '十二月', d: '25', w: '星期五', tree: true };
const calendar = (() => {
  const [cx, cy] = CAL;
  const g = svg('g', {}, props);
  svg('rect', { x: cx - 5, y: cy + 60, width: 10, height: GROUND - cy - 70, fill: '#6b4422' }, g);
  const card = centred(svg('g', {}, g));
  card.style.transformOrigin = '50% 0%';
  svg('rect', { x: cx - 64, y: cy - 70, width: 128, height: 136, rx: 8, fill: '#fbf8f1', stroke: '#8a7f6a', 'stroke-width': 3 }, card);
  svg('path', { d: `M${cx - 64} ${cy - 36}V${cy - 62}Q${cx - 64} ${cy - 70} ${cx - 56} ${cy - 70}H${cx + 56}Q${cx + 64} ${cy - 70} ${cx + 64} ${cy - 62}V${cy - 36}Z`, fill: '#c8453a', stroke: '#8a7f6a', 'stroke-width': 3 }, card);
  [-30, 30].forEach((dx) => svg('circle', { cx: cx + dx, cy: cy - 70, r: 6, fill: '#3e4b45' }, card));
  const month = svg('text', { x: cx, y: cy - 44, 'text-anchor': 'middle', style: `font: 400 24px ${BRUSH}; fill:#fbf8f1` }, card);
  const day = svg('text', { x: cx, y: cy + 26, 'text-anchor': 'middle', style: `font: 700 62px ${UI}; fill:#1c1b18` }, card);
  const week = svg('text', { x: cx, y: cy + 56, 'text-anchor': 'middle', style: `font: 400 22px ${BRUSH}; fill:#57534a` }, card);
  // A little Christmas tree, for the 25th.
  const tree = svg('g', { transform: `translate(${cx + 42} ${cy + 18})` }, card);
  svg('path', { d: 'M0 -26L14 0H6L16 18H-16L-6 0H-14Z', fill: '#4a7a4c', stroke: '#2f4a30', 'stroke-width': 1.5 }, tree);
  svg('rect', { x: -3, y: 18, width: 6, height: 6, fill: '#6b4422' }, tree);
  svg('circle', { cx: 0, cy: -28, r: 3, fill: '#e9c46a' }, tree);
  function page(p) {
    month.textContent = p.m;
    day.textContent = p.d;
    week.textContent = p.w;
    day.style.fill = p.tree ? '#b3392b' : '#1c1b18';
    tree.style.display = p.tree ? '' : 'none';
  }
  return {
    page(p) {
      card.getAnimations().forEach((a) => a.cancel());
      page(p);
    },
    // The page folds up, the other day folds down.
    async flip(p) {
      sound.brush();
      await card.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 220, easing: 'ease-in' }).finished.catch(() => {});
      page(p);
      await card.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 260, easing: 'ease-out' }).finished.catch(() => {});
    },
    async glow() {
      sparkleAt(fx, cx, cy - 10);
      await card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 600 }).finished.catch(() => {});
    },
  };
})();

// ---- The Duck's TV, on the bank: a cooking show (dumplings), or a film -------------------------------------

const tv = (() => {
  const x = TV_X;
  const y = GROUND;
  const g = svg('g', {}, props);
  svg('path', { d: `M${x - 56} ${y}L${x - 42} ${y - 40}M${x + 56} ${y}L${x + 42} ${y - 40}`, stroke: '#3a2412', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  const body = centred(svg('g', {}, g));
  body.style.transformOrigin = '50% 100%';
  svg('path', { d: `M${x - 10} ${y - 170}L${x - 44} ${y - 214}M${x + 10} ${y - 170}L${x + 40} ${y - 210}`, stroke: '#3a2412', 'stroke-width': 3 }, body);
  svg('circle', { cx: x - 44, cy: y - 214, r: 4, fill: '#3a2412' }, body);
  svg('circle', { cx: x + 40, cy: y - 210, r: 4, fill: '#3a2412' }, body);
  svg('rect', { x: x - 92, y: y - 172, width: 184, height: 134, rx: 16, fill: '#8a5a32', stroke: '#3a2412', 'stroke-width': 3 }, body);
  svg('rect', { x: x - 80, y: y - 160, width: 128, height: 110, rx: 12, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2.5 }, body);
  svg('circle', { cx: x + 68, cy: y - 132, r: 9, fill: '#d6cebb', stroke: '#3a2412', 'stroke-width': 2 }, body);
  svg('circle', { cx: x + 68, cy: y - 100, r: 9, fill: '#d6cebb', stroke: '#3a2412', 'stroke-width': 2 }, body);
  svg('path', { d: `M${x + 58} ${y - 74}h20M${x + 58} ${y - 66}h20`, stroke: '#3a2412', 'stroke-width': 2 }, body);
  const clip = svg('clipPath', { id: 'tv-clip' }, scene);
  svg('rect', { x: x - 78, y: y - 158, width: 124, height: 106, rx: 11 }, clip);
  const screen = svg('g', { 'clip-path': 'url(#tv-clip)' }, body);
  const sx = x - 16; // the screen's centre
  const sy = y - 105;
  const channels = {};
  {
    // The cooking show: a steaming bowl of dumplings, 饺子 in the corner.
    const c = (channels.cook = svg('g', {}, screen));
    svg('rect', { x: x - 80, y: y - 160, width: 128, height: 110, fill: '#f6e7c8' }, c);
    svg('path', { d: `M${sx - 50} ${sy + 30}H${sx + 50}`, stroke: '#c99560', 'stroke-width': 8 }, c);
    dumpling(c, sx - 18, sy + 4, 0.7, { rot: -8 });
    dumpling(c, sx + 18, sy + 2, 0.7, { rot: 6 });
    dumpling(c, sx, sy - 10, 0.7);
    svg('path', { d: `M${sx - 38} ${sy + 8}Q${sx} ${sy + 46} ${sx + 38} ${sy + 8}Z`, fill: '#2b6c9e', stroke: '#1c3f5e', 'stroke-width': 2.5 }, c);
    const st = svg('g', { class: 'tv-steam' }, c);
    [-16, 2, 20].forEach((dx, i) => {
      const p = svg('path', { d: `M${sx + dx} ${sy - 26}q6 -8 0 -16t0 -16`, fill: 'none', stroke: '#fbf8f1', 'stroke-width': 3, 'stroke-linecap': 'round' }, st);
      p.style.animationDelay = `${-i * 0.5}s`;
    });
    const t = svg('text', { x: x - 70, y: y - 136, style: `font: 400 20px ${BRUSH}; fill:#b3392b` }, c);
    t.textContent = '饺子';
  }
  {
    // A film: two lovers and a big moon (black and white).
    const f = (channels.film = svg('g', { class: 'tv-film' }, screen));
    svg('rect', { x: x - 80, y: y - 160, width: 128, height: 110, fill: '#5d6f78' }, f);
    svg('circle', { cx: sx + 26, cy: sy - 26, r: 18, fill: '#efe9dc' }, f);
    svg('path', { d: `M${sx - 40} ${sy + 50}V${sy + 4}Q${sx - 40} ${sy - 16} ${sx - 26} ${sy - 16}Q${sx - 12} ${sy - 16} ${sx - 12} ${sy + 4}V${sy + 50}Z`, fill: '#1c1b18' }, f);
    svg('path', { d: `M${sx - 6} ${sy + 50}V${sy + 8}Q${sx - 6} ${sy - 10} ${sx + 8} ${sy - 10}Q${sx + 22} ${sy - 10} ${sx + 22} ${sy + 8}V${sy + 50}Z`, fill: '#1c1b18' }, f);
    const t = svg('text', { x: sx - 8, y: sy - 30, 'text-anchor': 'middle', style: 'font: 700 22px "Noto Serif SC", serif; fill:#e9c46a' }, f);
    t.textContent = '♥';
  }
  const show = (ch) => Object.entries(channels).forEach(([k, e]) => (e.style.display = k === ch ? '' : 'none'));
  return {
    show,
    reset(ch = 'cook') {
      body.getAnimations().forEach((a) => a.cancel());
      show(ch);
    },
    // Volume up, all the way: the TV shakes, music and sizzling.
    async loud(ms = 2600) {
      const shakeIt = body.animate([{ transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }], { duration: 120, iterations: Infinity, direction: 'alternate' });
      sound.sizzle(ms / 1000);
      const tune = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33];
      for (let i = 0; i < Math.floor(ms / 320); i++) {
        sound.pluck(tune[i % tune.length], undefined, 0.6);
        pop(x - 20 + (Math.random() - 0.5) * 120, y - 200 - Math.random() * 40, i % 2 ? '♪' : '♫', { size: 40, color: '#2f6a5a', ms: 1200 });
        await wait(320);
      }
      shakeIt.cancel();
    },
  };
})();

// ---- The Crab's pastry board, and the dumplings on it ---------------------------------------------------------

const board = (() => {
  const g = svg('g', {}, front);
  svg('rect', { x: BOARD_X - 120, y: GROUND - 4, width: 240, height: 22, rx: 6, fill: '#d8b07a', stroke: '#8a6420', 'stroke-width': 2.5 }, g);
  svg('ellipse', { cx: BOARD_X - 60, cy: GROUND - 4, rx: 40, ry: 6, fill: '#fbf8f1', opacity: 0.9 }, g);
  const made = svg('g', {}, g);
  const SLOTS = [-90, -54, -18, 18, 54, 90];
  let n = 0;
  return {
    clear() {
      made.replaceChildren();
      n = 0;
    },
    // A new dumpling on the board ('plain', 'fly'); 'giant' sits behind the others.
    // quiet: placed by reset(), before the sound has started (no sound, no sparkle).
    add(kind = 'plain', { quiet = false } = {}) {
      if (quiet) {
        dumpling(made, BOARD_X + SLOTS[n++ % SLOTS.length], GROUND - 10, 0.62, { rot: (n % 2 ? -6 : 6) });
        return;
      }
      sound.tap();
      if (kind === 'giant') {
        const d = dumpling(made, BOARD_X - 80, GROUND - 22, 1.7, { rot: 10, lopsided: true });
        made.prepend(d);
        sound.bump();
        flourPuff(BOARD_X - 80, GROUND - 46);
        return d;
      }
      const x = BOARD_X + SLOTS[n++ % SLOTS.length];
      const d = dumpling(made, x, GROUND - 10, kind === 'fly' ? 0.75 : 0.62, { rot: (Math.random() - 0.5) * 16, wings: kind === 'fly' });
      d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
      sparkleAt(fx, x, GROUND - 30);
      return d;
    },
  };
})();

// ---- Props that come and go ----------------------------------------------------------------------------------

// The Crab's red cup with a snowman (Episode 7), next to the sleeping tadpole.
const redCup = mover(front, (g) => {
  svg('path', { d: 'M26 -46Q48 -44 46 -26Q44 -12 22 -14', fill: 'none', stroke: '#5e2118', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  svg('path', { d: 'M-27 -56H27L21 -4Q0 4 -21 -4Z', fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
  svg('ellipse', { cx: 0, cy: -56, rx: 27, ry: 6, fill: '#fbf8f1', stroke: '#5e2118', 'stroke-width': 3 }, g);
  svg('circle', { cx: 0, cy: -20, r: 10, fill: '#fbf8f1' }, g);
  svg('circle', { cx: 0, cy: -35, r: 7, fill: '#fbf8f1' }, g);
  svg('rect', { x: -6, y: -46, width: 12, height: 7, rx: 2, fill: '#2b4c7e' }, g);
  svg('circle', { cx: -2.5, cy: -36, r: 1.2, fill: '#1c1b18' }, g);
  svg('circle', { cx: 2.5, cy: -36, r: 1.2, fill: '#1c1b18' }, g);
  svg('path', { d: 'M0 -34L6 -32L0 -31Z', fill: '#e07a3f' }, g);
  // Snow in it, heaped up.
  svg('path', { d: 'M-27 -56Q-20 -74 0 -70Q20 -76 27 -56Z', fill: '#fbf8f1', stroke: '#d6cebb', 'stroke-width': 2 }, g);
});
// The Carp's cookbook (open, a dumpling on the page).
const book = mover(front, (g) => {
  svg('path', { d: 'M0 -4L-44 -14V22L0 32Z', fill: '#fbf8f1', stroke: '#8a7f6a', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: 'M0 -4L44 -14V22L0 32Z', fill: '#fbf8f1', stroke: '#8a7f6a', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: 'M-36 -2L-8 4M-36 8L-8 14M-36 18L-8 24', stroke: '#b9b2a2', 'stroke-width': 2 }, g);
  dumpling(g, 22, 8, 0.4);
  svg('path', { d: 'M0 -4V32', stroke: '#8a7f6a', 'stroke-width': 2 }, g);
});
// A small mobile phone, on the snow next to the tadpole.
const phone = mover(front, (g) => {
  svg('rect', { x: -14, y: -46, width: 28, height: 46, rx: 6, fill: '#3e4b45', stroke: '#1c1b18', 'stroke-width': 2 }, g);
  svg('rect', { x: -10, y: -40, width: 20, height: 30, rx: 2, fill: '#9fd0c0' }, g);
  svg('circle', { cx: 0, cy: -5, r: 2.5, fill: '#d6cebb' }, g);
});
// Rings until the returned function is called.
function ringing() {
  let on = true;
  const shakeIt = phone.inner.animate([{ transform: 'rotate(-14deg)' }, { transform: 'rotate(14deg)' }], { duration: 90, iterations: Infinity, direction: 'alternate' });
  (async () => {
    try {
      while (on) {
        sound.ring();
        pop(phone.pose.x, phone.pose.y - 70, '☎', { size: 36, color: '#2f6a5a', ms: 900 });
        await wait(1400);
      }
    } catch {
      // wound back with ←
    }
  })();
  return () => {
    on = false;
    shakeIt.cancel();
  };
}
// Dialling: each digit pops up over the phone.
async function dial(digits) {
  for (const d of digits) {
    sound.tap();
    pop(phone.pose.x + (Math.random() - 0.5) * 30, phone.pose.y - 80, d, { size: 34, color: '#2f6a5a', ms: 900, font: UI });
    await wait(260);
  }
}
// In the tadpole's hand (in front of it), or back on the snow.
const phoneUp = () => phone.to({ x: tadpole.x - 92 * tadpole.facing, y: tadpole.y + 20, r: -10 }, 400, { arc: 30 });
const phoneDown = () => phone.to({ x: TAD_X + 120, y: GROUND + 6, r: 0 }, 400);
// The Duck's notebook: the Cat's number, with a smudged last digit.
const notebook = (() => {
  let last;
  const m = mover(front, (g) => {
    svg('rect', { x: -90, y: -46, width: 180, height: 92, rx: 8, fill: '#fbf8f1', stroke: '#8a7f6a', 'stroke-width': 3 }, g);
    svg('path', { d: 'M-90 -16H90M-90 14H90', stroke: '#d6e3dc', 'stroke-width': 2 }, g);
    svg('path', { d: 'M-78 -46V46', stroke: '#e8a0b0', 'stroke-width': 2 }, g);
    const who = svg('text', { x: -64, y: -20, style: `font: 400 26px ${BRUSH}; fill:#1c1b18` }, g);
    who.textContent = '小猫 ☎';
    const num = svg('text', { x: -64, y: 26, style: `font: 700 32px ${UI}; fill:#2b4c7e; letter-spacing: 1px` }, g);
    num.textContent = '8230415';
    last = svg('tspan', {}, num);
    last.textContent = '5';
  }, { x: 1040, y: 455 });
  return {
    ...m,
    reset() {
      m.set({ x: 1040, y: 455, r: 0, s: 1 });
      m.show(false);
      last.textContent = '5';
      last.style.fill = '';
    },
    async open() {
      m.show(true);
      sound.pop();
      await m.to({ s: 1 }, 10);
      await m.inner.animate([{ transform: 'scale(0.2)' }, { transform: 'scale(1.08)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 400, easing: 'ease-out' }).finished.catch(() => {});
    },
    // Looking closer: it's a 6.
    async fix() {
      sparkleAt(fx, 1040 + 62, 455 + 16);
      sound.sparkle();
      last.textContent = '6';
      last.style.fill = '#b3392b';
      await m.inner.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 600 }).finished.catch(() => {});
    },
  };
})();
// A steaming dumpling on chopsticks (the Crab's way of waking the tadpole).
const bite = mover(front, (g) => {
  svg('path', { d: 'M-60 -40L40 -8M-62 -30L40 0', stroke: '#8a6420', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  dumpling(g, 30, -6, 0.6);
});
// The Dragonfly's Christmas present.
const gift = mover(front, (g) => {
  svg('rect', { x: -26, y: -40, width: 52, height: 40, rx: 4, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 2.5 }, g);
  svg('path', { d: 'M0 -40V0M-26 -22H26', stroke: '#e9c46a', 'stroke-width': 6 }, g);
  svg('path', { d: 'M0 -40Q-18 -58 -16 -42Q-14 -36 0 -40Q18 -58 16 -42Q14 -36 0 -40Z', fill: '#e9c46a', stroke: '#b5862a', 'stroke-width': 2 }, g);
});
// The tadpole's tiny dumpling, held up to the phone.
const tiny = mover(front, (g) => dumpling(g, 0, 0, 0.42, { rot: -12 }));
// The Duck's shopping bag (next episode: clothes).
const bag = mover(front, (g) => {
  svg('path', { d: 'M-14 -46Q-14 -64 0 -64Q14 -64 14 -46', fill: 'none', stroke: '#3a2412', 'stroke-width': 3.5 }, g);
  svg('path', { d: 'M-26 -48H26L30 0H-30Z', fill: '#e9c46a', stroke: '#b5862a', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  const t = svg('text', { y: -16, 'text-anchor': 'middle', style: `font: 400 22px ${BRUSH}; fill:#b3392b` }, g);
  t.textContent = '衣服';
});
// Red lanterns for the Spring Festival, dropping in from the sky.
const lanterns = (() => {
  const g = svg('g', {}, front);
  const all = [290, 450, 1010].map((x, i) => {
    const l = svg('g', {}, g);
    const sway = svg('g', { class: 'lantern' }, l);
    sway.style.animationDelay = `${-i * 0.6}s`;
    svg('path', { d: `M${x} 100V${150 + i * 14}`, stroke: '#3a2412', 'stroke-width': 2 }, sway);
    const y = 150 + i * 14;
    svg('rect', { x: x - 16, y, width: 32, height: 8, rx: 2, fill: '#e9c46a', stroke: '#b5862a', 'stroke-width': 1.5 }, sway);
    svg('ellipse', { cx: x, cy: y + 38, rx: 34, ry: 30, fill: '#c8453a', stroke: '#7a2618', 'stroke-width': 2.5 }, sway);
    svg('path', { d: `M${x} ${y + 8}V${y + 68}M${x - 18} ${y + 12}Q${x - 30} ${y + 38} ${x - 18} ${y + 64}M${x + 18} ${y + 12}Q${x + 30} ${y + 38} ${x + 18} ${y + 64}`, fill: 'none', stroke: '#7a2618', 'stroke-width': 1.5, opacity: 0.7 }, sway);
    const t = svg('text', { x, y: y + 47, 'text-anchor': 'middle', style: `font: 400 26px ${BRUSH}; fill:#e9c46a` }, sway);
    t.textContent = '春';
    svg('rect', { x: x - 12, y: y + 66, width: 24, height: 7, rx: 2, fill: '#e9c46a', stroke: '#b5862a', 'stroke-width': 1.5 }, sway);
    svg('path', { d: `M${x - 6} ${y + 73}V${y + 96}M${x} ${y + 73}V${y + 100}M${x + 6} ${y + 73}V${y + 96}`, stroke: '#c8453a', 'stroke-width': 2 }, sway);
    return l;
  });
  return {
    hide() {
      all.forEach((l) => {
        l.getAnimations().forEach((a) => a.cancel());
        l.style.opacity = '0';
      });
    },
    async drop() {
      sound.chime();
      await Promise.all(
        all.map((l, i) => {
          l.style.opacity = '1';
          return l.animate([{ transform: 'translateY(-260px)' }, { transform: 'translateY(12px)', offset: 0.8 }, { transform: 'translateY(0)' }], { duration: 900, delay: i * 200, easing: 'ease-out', fill: 'backwards' }).finished.catch(() => {});
        }),
      );
    },
  };
})();

// ---- Snow and flour on the characters ----------------------------------------------------------------------

const K = tadpole.w / 220;
const H0 = (tadpole.w * 140) / 220; // makeHatchling placed the drawing for the 220 × 140 hatchling
const loc = (sx, sy) => `${(-tadpole.w / 2 + sx * K).toFixed(1)} ${(-H0 / 2 + sy * K).toFixed(1)}`;
// The tadpole's red scarf (Episode 11), drawn on the tadpole so it moves and turns with it.
const scarf = (() => {
  const g = svg('g', {}, tadpole.talkG);
  svg('path', { d: `M${loc(58, 102)}L${loc(48, 136)}L${loc(64, 138)}L${loc(72, 104)}Z`, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: `M${loc(52, 120)}L${loc(67, 122)}`, stroke: '#fbf8f1', 'stroke-width': 4 }, g);
  svg('path', { d: `M${loc(32, 90)}Q${loc(72, 106)} ${loc(114, 86)}L${loc(116, 100)}Q${loc(72, 122)} ${loc(30, 104)}Z`, fill: '#c8453a', stroke: '#5e2118', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  svg('path', { d: `M${loc(50, 96)}L${loc(48, 110)}M${loc(72, 100)}L${loc(72, 114)}M${loc(94, 96)}L${loc(96, 108)}`, stroke: '#fbf8f1', 'stroke-width': 4 }, g);
  return g;
})();
// Three weeks of snow on its head; it slides off when it wakes up.
const snowCap = (() => {
  const p = svg('path', { d: `M${loc(26, 62)}Q${loc(36, 34)} ${loc(70, 36)}Q${loc(104, 28)} ${loc(122, 52)}Q${loc(126, 64)} ${loc(110, 62)}Q${loc(70, 54)} ${loc(26, 62)}Z`, fill: '#fbf8f1', stroke: '#d6cebb', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, tadpole.talkG);
  return {
    show(on) {
      p.getAnimations().forEach((a) => a.cancel());
      p.style.display = on ? '' : 'none';
    },
    async slide() {
      sound.whoosh();
      await p.animate([{ transform: 'translate(0, 0) rotate(0)', opacity: 1 }, { transform: 'translate(40px, 90px) rotate(30deg)', opacity: 0 }], { duration: 700, easing: 'ease-in' }).finished.catch(() => {});
      p.style.display = 'none';
    },
  };
})();
// Snow on the Turtle's shell (he sleeps all winter).
const turtleSnow = svg('path', { d: 'M-70 -100Q-50 -140 0 -136Q50 -142 72 -100Q40 -110 0 -106Q-40 -112 -70 -100Z', fill: '#fbf8f1', stroke: '#d6cebb', 'stroke-width': 2.5 }, turtle.talkG);
const shakeOffTurtleSnow = async () => {
  sound.whoosh();
  await turtleSnow.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(60px)', opacity: 0 }], { duration: 600, easing: 'ease-in' }).finished.catch(() => {});
  turtleSnow.style.display = 'none';
};
// White flour spots (the Crab while cooking, the Duck after the giant dumpling).
function flourOn(a, spots) {
  const g = svg('g', { opacity: 0.92 }, a.talkG);
  spots.forEach(([cx, cy, r]) => svg('ellipse', { cx, cy, rx: r, ry: r * 0.8, fill: '#fbf8f1', stroke: '#e1dacb', 'stroke-width': 1 }, g));
  return (on) => (g.style.display = on ? '' : 'none');
}
const crabFlour = flourOn(crab, [[-50, -70, 10], [20, -100, 12], [60, -60, 9], [-10, -40, 8], [-86, -110, 9], [84, -120, 8]]);
const duckFlour = flourOn(duck, [[-30, -150, 14], [10, -110, 16], [-50, -84, 12], [30, -170, 11], [-8, -60, 12], [44, -96, 10], [-66, -158, 10], [-20, -190, 12]]);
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
async function yawn(who = tadpole) {
  sound.sigh();
  await who.gesture([{ transform: 'scale(1, 1)' }, { transform: 'scale(0.96, 1.08)', offset: 0.5 }, { transform: 'scale(1, 1)' }], { duration: 1200, easing: 'ease-in-out' });
}

// ---- What the phone shows: the Cat at work in Beijing, and a puppy -----------------------------------------------

(() => {
  // The Cat's café in Beijing: a lattice window with snow, a lantern, the counter with a teapot.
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
  // The puppy's home: a cushion, a bone.
  const d = callScenes.dog;
  svg('rect', { x: -120, y: -120, width: 240, height: 240, fill: '#e9eef0' }, d);
  svg('ellipse', { cx: 0, cy: 100, rx: 110, ry: 30, fill: '#c99560', stroke: '#8a6420', 'stroke-width': 2.5 }, d);
  svg('path', { d: 'M60 -60h30M56 -66a6 6 0 1 0 6 6M56 -54a6 6 0 1 1 6 -6M94 -66a6 6 0 1 1 -6 6M94 -54a6 6 0 1 0 -6 -6', fill: 'none', stroke: '#b9ad96', 'stroke-width': 4, 'stroke-linecap': 'round' }, d);
  d.append(dog.el);
})();
const callClip = svg('clipPath', { id: 'call-clip' }, $('#phone'));
svg('circle', { r: 112 }, callClip);
$('#phone-cat').setAttribute('clip-path', 'url(#call-clip)');
$('#phone').setAttribute('transform', `translate(${CALL[0]} ${CALL[1]})`);

// ---- Resetting the scene ------------------------------------------------------------------------------

const snow = (on) => $('#snow').classList.toggle('on', on);
for (let i = 0; i < 90; i++) {
  const c = svg('circle', { cx: Math.random() * 1600, cy: 110 + Math.random() * 900, r: 2.5 + Math.random() * 4, fill: '#fbf8f1', stroke: '#c9c2b1', 'stroke-width': 0.8 }, $('#snow'));
  c.style.animationDelay = `${-Math.random() * 7}s`;
  c.style.animationDuration = `${5 + Math.random() * 4}s`;
}

let stopZ = () => {};
let stopTadZ = () => {};
let stopRing = () => {};
function reset(part) {
  STACK.forEach((a) => actors.append(a.el));
  scene.getAnimations().forEach((a) => a.cancel());
  stopZ();
  stopTadZ();
  stopRing();
  $('#phone').getAnimations().forEach((a) => a.cancel());
  $('#phone').style.opacity = '0';
  callShows('cat', '北京 · Pechino');
  tadpole.lids.forEach((l) => (l.style.transform = 'scaleY(0)'));
  tv.reset('cook');
  board.clear();
  notebook.reset();
  lanterns.hide();
  [bite, gift, tiny, bag].forEach((m) => m.show(false));
  redCup.set({ x: 600, y: GROUND + 8, r: 0, s: 1 });
  redCup.show(true);
  crabFlour(true);
  duckFlour(false);
  turtleSnow.getAnimations().forEach((a) => a.cancel());
  turtleSnow.style.display = '';
  snow(false);
  put(turtle, TURTLE_AT, { facing: -1, scale: 0.8 });
  put(carp, CARP_AT, { facing: -1, scale: 0.85 });
  put(crab, CRAB_AT, { facing: -1, scale: 0.85 });
  put(duck, DUCK_AT, { facing: 1, scale: 0.8 });
  put(fly, FLY_AT, { facing: -1 });
  put(callCat, [0, 34], { facing: 1 });
  put(dog, [0, 36], { facing: 1 });
  scarf.style.display = '';
  phone.set({ x: TAD_X + 120, y: GROUND + 6, r: 0, s: 1 });
  phone.show(true);
  if (part === 1) {
    // Ten in the morning: the tadpole is still asleep under the snow.
    calendar.page(JAN6);
    put(tadpole, [TAD_X, tadY(1)], { facing: -1, scale: 1 });
    eyesSet(1);
    snowCap.show(true);
    book.set({ x: 585, y: 600, r: -8, s: 1 });
    book.show(true);
  } else {
    // Eleven: awake. The present has been opened; the first dumplings are on the board.
    calendar.page(JAN6);
    put(tadpole, [TAD_X, tadY(1)], { facing: -1, scale: 1 });
    eyesSet(0);
    snowCap.show(false);
    book.show(false);
    board.add('plain', { quiet: true });
    board.add('plain', { quiet: true });
  }
}

// ---- Part 1: 我在睡觉呢！ ---------------------------------------------------------------------------------

async function partOne() {
  sound.startAmbience();
  await ep.loadName();
  ep.prepareNameClips();
  const titleEl = $('#title-card');
  await showTitleCard(titleEl, ep.EP.title);
  await say('a_title', null, { subtitles: false, keep: 500 });
  await hideTitleCard(titleEl);
  let hover = flutter(fly);
  stopZ = snoring(turtle, { sound: false });
  stopTadZ = snoring(tadpole, { dx: 50 });

  // Wednesday 6 January. The pond is under snow.
  sound.chime();
  calendar.glow();
  await say('a_date', null);

  // The Carp's phone rings: the Cat, from Beijing.
  sound.ring();
  await wiggle(carp, 2);
  callShows('cat', '北京 · Pechino');
  look(carp, CALL[0]);
  await showCall(true, carp);
  await say('a_cat_wei', callCat);
  await lean(carp, -6);
  await say('a_carp_book', carp);
  await say('a_cat_crab', callCat);
  // The Crab is not reading: he is covered in flour, copying the cooking show.
  lookAll(crab.x, [carp, fly]);
  flourPuff(crab.x, crab.y - 90);
  sound.sizzle(1.2);
  await say('a_carp_crab', carp);
  look(crab, CALL[0]);
  board.add('plain');
  await Promise.all([puff(crab, 1.12), say('a_crab_jiaozi', crab)]);
  await say('a_cat_hei', callCat);
  lookAll(tadpole.x, [carp, crab, duck]);
  look(fly, tadpole.x);
  await say('a_carp_sleep', carp);
  await say('a_cat_call', callCat);
  await showCall(false);
  book.show(false);

  // Wake up! The Duck turns her TV up, all the way.
  look(duck, tadpole.x);
  await say('a_duck_tv', duck);
  look(duck, TV_X);
  await tv.loud(2600);
  await twitch(tadpole);
  markOver(tadpole, 'Z');
  await wait(400);

  // A hot dumpling under its nose.
  look(crab, tadpole.x);
  await walkTo(crab, [930, GROUND], 600, { facing: 1, step: 200 });
  await say('a_crab_eat', crab);
  bite.set({ x: 880, y: GROUND - 80, r: 0, s: 1 });
  bite.show(true);
  await bite.to({ x: tadpole.x + 120, y: tadpole.y - 10 }, 800);
  steam(tadpole.x + 150, tadpole.y - 40, 4);
  await twitch(tadpole);
  await twitch(tadpole);
  markOver(tadpole, 'Z');
  await bite.to({ x: 900, y: GROUND - 90 }, 600);
  bite.show(false);
  await walkTo(crab, CRAB_AT, 600, { facing: 1, step: 200 });
  look(crab, tadpole.x);

  // The Dragonfly calls the phone right next to it.
  hover();
  await fly.moveTo(tadpole.x + 190, 520, 900, 'ease-in-out');
  hover = flutter(fly);
  look(fly, tadpole.x);
  pop(fly.x + 30, fly.y - 80, '☎', { size: 44, color: '#2f6a5a' });
  await say('a_fly_call', fly);
  stopRing = ringing();
  await wait(2200);
  stopTadZ();
  await eyes(0.55, 700);
  stopRing();
  await phoneUp();
  await say('a_tad_wei', tadpole);
  await say('a_fly_wei', fly);
  // It opens its eyes: the Dragonfly is right there. The snow slides off.
  await eyes(0, 250);
  markOver(tadpole, '！');
  await Promise.all([snowCap.slide(), shake(tadpole), say('a_tad_sleep', tadpole)]);
  await phoneDown();
  await laugh([crab, carp, duck]);

  // Happy New Year!
  fireworks();
  await Promise.all([hop(crab, 14), hop(carp, 10), hop(duck, 12), ep.sayAll('a_all_new', [duck, crab, carp, fly, turtle], { keep: 400 })]);

  // It thinks it is still 14 December: the train!
  await hop(tadpole, 28);
  look(tadpole, 1500);
  await say('a_tad_go', tadpole);
  await tadWalk(860, 700, -1);
  // The Turtle, in his sleep, knows the date.
  stopZ();
  await twitch(turtle);
  calendar.glow();
  await say('a_turtle_date', turtle);
  stopZ = snoring(turtle, { sound: false });
  look(tadpole, CAL[0]);
  markOver(tadpole, '！？');
  await tadWalk(TAD_X, 800, 1);
  look(tadpole, duck.x);

  // What did it miss? The calendar goes back, day by day.
  look(duck, tadpole.x);
  await say('a_duck_yest', duck);
  await calendar.flip(JAN5);
  look(tadpole, duck.x);
  await say('a_tad_y1', tadpole);
  look(crab, tadpole.x);
  await say('a_crab_mon', crab);
  await calendar.flip(JAN4);
  look(tadpole, crab.x);
  await say('a_tad_y2', tadpole);
  // The Dragonfly has kept a Christmas present for it.
  gift.set({ x: fly.x, y: fly.y + 70, r: 0, s: 0.2 });
  gift.show(true);
  await gift.to({ s: 1 }, 300, { easing: 'ease-out' });
  await say('a_fly_xmas', fly);
  await calendar.flip(DEC25);
  look(tadpole, fly.x);
  await say('a_tad_y3', tadpole);
  await gift.to({ x: tadpole.x + 165, y: GROUND + 6 }, 700, { arc: 40 });
  sound.pop();
  hearts(tadpole.x, tadpole.y - 120, 3);
  // The Duck spent Christmas in front of the TV.
  look(duck, tadpole.x);
  await say('a_duck_home', duck);
  look(tadpole, TV_X);
  await say('a_tad_film', tadpole);
  look(duck, TV_X);
  sound.chime();
  tv.show('film');
  await Promise.all([hop(duck, 10), hop(tadpole, 16)]);
  hearts(TV_X - 20, GROUND - 200, 3);

  // The Turtle yawns, and goes back to sleep.
  stopZ();
  await yawn(turtle);
  lookAll(turtle.x);
  await say('a_turtle_sleep', turtle);
  stopZ = snoring(turtle, { sound: false });
  await calendar.flip(JAN6);

  await say('a_ask', null, { keep: 300 });
  ep.showQuestion(); // stays up for the class to discuss: A, B or C? (the Turtle keeps snoring)
  hover();
  sound.stopAmbience(2);
  return [];
}

// ---- Part 2: the wrong number -----------------------------------------------------------------------------------

async function partTwo() {
  sound.startAmbience();
  await ep.loadName();
  ep.prepareNameClips();
  let hover = flutter(fly);
  stopZ = snoring(turtle);
  await wait(600);
  sound.chime();
  await say('b_time', null);

  // What's the Cat's number? The Duck reads it from her notebook.
  look(tadpole, duck.x);
  await say('b_tad_how', tadpole);
  look(duck, tadpole.x);
  await notebook.open();
  await say('b_duck_num', duck);
  // The tadpole dials… with yī.
  await phoneUp();
  await Promise.all([dial('82304155'), say('b_tad_yi', tadpole)]);
  look(crab, tadpole.x);
  await Promise.all([puff(crab, 1.16), say('b_crab_yao', crab)]);
  pop(crab.x - 20, crab.y - 230, '1 = yāo', { size: 46, color: '#b3392b', ms: 2400, font: UI });
  // Again, properly. Someone answers…
  await dial('82304155');
  sound.ring();
  await wait(1100);
  callShows('dog', '？？？');
  await showCall(true, tadpole);
  const wag = dog.loop([{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }], { duration: 200, direction: 'alternate' });
  await say('g_dog_wang', dog);
  wag();
  lookAll(CALL[0], [crab, carp, duck]);
  look(fly, CALL[0]);
  markOver(crab, '？');
  markOver(tadpole, '？');
  await wait(600);
  await showCall(false);
  look(tadpole, duck.x);
  await say('b_tad_num', tadpole);
  // The Duck looks again, closer. It's a 6.
  look(duck, notebook.pose.x);
  await lean(duck, -10);
  await notebook.fix();
  look(duck, tadpole.x);
  await say('b_duck_no', duck);
  await say('b_tad_ok', tadpole);
  dial('8230');
  // The Carp stops it: the Cat is working.
  await swimTo(carp, 600, CARP_AT[1] - 20, 700, -1);
  await say('b_carp_work', carp);
  await droop(tadpole);
  notebook.show(false);
  await phoneDown();
  await swimTo(carp, CARP_AT[0], CARP_AT[1], 700, -1);

  // So: let's learn to cook! Dumplings, like on TV.
  look(crab, 600);
  await Promise.all([puff(crab, 1.14), say('b_crab_learn', crab)]);
  lookAll(BOARD_X);
  sound.sizzle(1.4);
  hover();
  await fly.moveTo(BOARD_X - 60, 520, 800, 'ease-in-out');
  hover = flutter(fly);
  for (let i = 0; i < 2; i++) {
    flourPuff(BOARD_X - 40 + i * 60, GROUND - 40);
    board.add('plain');
    await wait(500);
  }
  // The Dragonfly's has wings.
  board.add('fly');
  look(fly, BOARD_X);
  await say('b_fly_mine', fly);
  hearts(fly.x, fly.y - 60, 3);
  // And this one? Huge, and crooked.
  board.add('giant');
  lookAll(BOARD_X - 80, [crab, carp, tadpole]);
  await say('b_carp_whose', carp);
  // Everyone looks at the Duck. She is white with flour.
  duckFlour(true);
  flourPuff(duck.x - 20, duck.y - 120);
  lookAll(duck.x, [crab, carp, tadpole]);
  look(fly, duck.x);
  await Promise.all([shake(duck), say('b_duck_mine', duck)]);
  await laugh([crab, carp, tadpole]);
  // The Turtle, in his sleep.
  stopZ();
  await twitch(turtle);
  lookAll(turtle.x, [crab, carp, tadpole]);
  await say('b_turtle_dream', turtle);
  hearts(turtle.x, turtle.y - 190, 3);
  stopZ = snoring(turtle);

  // Three o'clock. The phone rings: the Cat!
  sound.chime();
  await say('b_time2', null);
  stopRing = ringing();
  await wait(1600);
  stopRing();
  await phoneUp();
  callShows('cat', '北京 · Pechino');
  await showCall(true, tadpole);
  await say('b_cat_wei', callCat);
  // It holds up its own little dumpling.
  tiny.set({ x: tadpole.x + 60, y: tadpole.y - 90, r: 0, s: 0.2 });
  tiny.show(true);
  await tiny.to({ s: 1 }, 300, { easing: 'ease-out' });
  await Promise.all([hop(tadpole, 22), say('b_tad_cook', tadpole)]);
  hearts(CALL[0] - 60, CALL[1] - 40, 3);
  // Come to Beijing for the Spring Festival!
  await say('b_cat_spring', callCat);
  await lanterns.drop();
  stopZ();
  await Promise.all([hop(tadpole, 24), hop(crab, 14), hop(carp, 10), hop(duck, 12), ep.sayAll('b_all_bj', [tadpole, duck, crab, carp, fly], { keep: 400 })]);
  // The shout wakes the Turtle: he grumbles, like the tadpole this morning.
  await Promise.all([twitch(turtle), shakeOffTurtleSnow()]);
  lookAll(turtle.x, [crab, carp, tadpole, duck]);
  await say('b_turtle_end', turtle);
  await laugh([crab, carp, tadpole]);
  stopZ = snoring(turtle);
  // The Duck already has plans.
  look(duck, 600);
  bag.set({ x: duck.x - 90, y: GROUND + 4, r: 0, s: 0.2 });
  bag.show(true);
  await bag.to({ s: 1 }, 300, { easing: 'ease-out' });
  await Promise.all([puff(duck, 1.12), say('b_duck_clothes', duck)]);
  hearts(duck.x - 40, duck.y - 200, 4);
  await showCall(false);
  await wait(800);

  const nextEl = $('#title-card');
  await showTitleCard(nextEl, ep.EP.next);
  await say('b_next', null, { subtitles: false, keep: 1500 });
  hover();
  stopZ();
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
