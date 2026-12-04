import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

// ---- Tuning --------------------------------------------------------------
const FRAMES = 8;              // frames in walk-sprite.webp
const PX_PER_FRAME = 70;       // horizontal scroll distance per walk frame in the aisles
const STOREFRONT_LENGTH = 2.6; // storefront scroll length, in screen heights
const BOIL_MS = 250;           // how often hand-drawn lines wobble (4 times a second)
const IDLE_AFTER_MS = 220;     // stop scrolling this long and the character switches to the idle pose
// --------------------------------------------------------------------------

const root = document.documentElement;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // we place the scroll ourselves
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// The sprite (walk-sprite.webp) holds 11 frames side by side:
//   0–7  walk cycle (goodcopy walk.gif)
//   8    idle-stand, 9 idle-bounce, 10 idle-blink (Idle Coloured.psd)
const STAND = FRAMES, BOUNCE = FRAMES + 1, BLINK = FRAMES + 2;
const SPRITE_FRAMES = FRAMES + 3;
const IDLE_STEP_MS = 420;            // stand ↔ bounce rhythm while idle
const BLINK_MS = 160;                // how long a blink lasts
const BLINK_EVERY = [2600, 5200];    // a blink every 2.6–5.2 s, at random
const placeFrame = (el: HTMLElement, f: number) => { el.style.backgroundPositionX = `${(f * 100) / (SPRITE_FRAMES - 1)}%`; };

// While standing still, the character bounces gently between stand and bounce,
// and blinks now and then. Walking stops the idle loop.
type IdleState = { step?: number; blink?: number; up: boolean };
const idleLoops = new WeakMap<HTMLElement, IdleState>();
function stopIdle(el: HTMLElement) {
  const s = idleLoops.get(el);
  if (!s) return;
  window.clearInterval(s.step); window.clearTimeout(s.blink);
  idleLoops.delete(el);
}
function startIdle(el: HTMLElement) {
  stopIdle(el);
  placeFrame(el, STAND);
  if (reduceMotion.matches) return; // hold the stand pose
  const s: IdleState = { up: false };
  s.step = window.setInterval(() => { s.up = !s.up; placeFrame(el, s.up ? BOUNCE : STAND); }, IDLE_STEP_MS);
  const queueBlink = () => {
    s.blink = window.setTimeout(() => {
      placeFrame(el, BLINK);
      window.setTimeout(() => { if (idleLoops.get(el) === s) placeFrame(el, s.up ? BOUNCE : STAND); }, BLINK_MS);
      queueBlink();
    }, gsap.utils.random(BLINK_EVERY[0], BLINK_EVERY[1]));
  };
  queueBlink();
  idleLoops.set(el, s);
}

// ---- Cart rattle: the shopping cart rolls (and rattles) while Iel pushes it, and fades out when they stop.
// Only with sound on (the speaker button on the sleeping hero, remembered as ic-sound).
const CART_VOLUME = 0.4;
let cartAudio: HTMLAudioElement | null = null;
const soundWanted = () => { try { return localStorage.getItem('ic-sound') === 'on'; } catch { return false; } };
function cartRoll() {
  if (!soundWanted() || document.hidden) return;
  if (!cartAudio) {
    cartAudio = new Audio(`${import.meta.env.BASE_URL.replace(/\/?$/, '/')}sound/cart.wav`);
    cartAudio.loop = true; cartAudio.preload = 'auto'; cartAudio.volume = 0;
  }
  const a = cartAudio;
  gsap.to(a, { volume: CART_VOLUME, duration: 0.15, ease: 'none', overwrite: true });
  if (a.paused) a.play().catch(() => {}); // browsers may block it until the visitor has clicked something
}
function cartStop(fade = 0.35) {
  const a = cartAudio;
  if (!a || a.paused) return;
  gsap.to(a, { volume: 0, duration: fade, ease: 'none', overwrite: true, onComplete: () => a.pause() });
}
// ---- Door bell and market ambience
// The bell rings once as the doors slide open. Inside, a soft farmers-market murmur loops underneath.
const SOUND_DIR = `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}sound/`;
const AMBIENCE_VOLUME = 0.08; // really subtle: just a sense of people around
let bell: HTMLAudioElement | null = null;
let market: HTMLAudioElement | null = null;
let inside = false; // past the doors (or on a page that starts inside, like the aisles)
function ringBell() {
  if (!soundWanted() || document.hidden) return;
  bell ??= Object.assign(new Audio(`${SOUND_DIR}door-bell.mp3`), { volume: 0.5 });
  bell.currentTime = 0;
  bell.play().catch(() => {});
}
function ambience(on: boolean, fade = 1.2) {
  const want = on && soundWanted() && !document.hidden && root.dataset.mode !== 'express' && root.dataset.hero !== 'on';
  if (!want) {
    const a = market;
    if (a && !a.paused) gsap.to(a, { volume: 0, duration: fade, ease: 'none', overwrite: true, onComplete: () => a.pause() });
    return;
  }
  if (!market) {
    market = new Audio(`${SOUND_DIR}market.wav`);
    market.loop = true; market.preload = 'auto'; market.volume = 0;
  }
  gsap.to(market, { volume: AMBIENCE_VOLUME, duration: fade, ease: 'none', overwrite: true });
  if (market.paused) market.play().catch(() => {});
}
const setInside = (now: boolean) => { if (now !== inside) { inside = now; ambience(now); } };

// Outside, walking up to the store: a soft morning street (birds, a breeze). It hands over to the
// market murmur as the doors open, and only plays in that walk-in scene.
const MORNING_VOLUME = 0.1;
let morning: HTMLAudioElement | null = null;
let outside = false;
function outdoors(on: boolean, fade = 1.2) {
  const want = on && soundWanted() && !document.hidden && root.dataset.mode !== 'express' && root.dataset.hero !== 'on';
  if (!want) {
    const a = morning;
    if (a && !a.paused) gsap.to(a, { volume: 0, duration: fade, ease: 'none', overwrite: true, onComplete: () => a.pause() });
    return;
  }
  if (!morning) {
    morning = new Audio(`${SOUND_DIR}morning.wav`);
    morning.loop = true; morning.preload = 'auto'; morning.volume = 0;
  }
  gsap.to(morning, { volume: MORNING_VOLUME, duration: fade, ease: 'none', overwrite: true });
  if (morning.paused) morning.play().catch(() => {});
}
const setOutside = (now: boolean) => { if (now !== outside) { outside = now; outdoors(now); } };
// Browsers hold sound until the first click or key press, so try again then.
const unlock = () => refreshStoreAudio();
window.addEventListener('pointerdown', unlock, { once: true });
window.addEventListener('keydown', unlock, { once: true });

// ---- Store music: plays from the walk-in all the way to the end of checkout, then fades out
// for the closing scene. ("5pm" from Towball's Crossing, used with permission.)
const STORE_MUSIC_FILE = 'store-music.mp3';
const STORE_MUSIC_VOLUME = 0.06; // soft, in the background (30% of where it started)
let storeMusic: HTMLAudioElement | null = null;
let storeMusicMissing = false;
let musicZone = false; // the store is running and we're not yet at the closing scene
let closingWatch: ScrollTrigger | null = null;
function storeMusicPlay(on: boolean, fade = 1.4) {
  const want = on && soundWanted() && !document.hidden && root.dataset.mode !== 'express' && root.dataset.hero !== 'on';
  if (!want) {
    const m = storeMusic;
    if (m && !m.paused) gsap.to(m, { volume: 0, duration: fade, ease: 'sine.in', overwrite: true, onComplete: () => m.pause() });
    return;
  }
  if (storeMusicMissing) return;
  if (!storeMusic) {
    storeMusic = new Audio(`${SOUND_DIR}${STORE_MUSIC_FILE}`);
    storeMusic.loop = true; storeMusic.preload = 'auto'; storeMusic.volume = 0;
    storeMusic.addEventListener('error', () => { storeMusicMissing = true; storeMusic = null; }, { once: true });
  }
  gsap.to(storeMusic, { volume: STORE_MUSIC_VOLUME, duration: fade, ease: 'sine.inOut', overwrite: true });
  if (storeMusic.paused) storeMusic.play().catch(() => {});
}
const setMusicZone = (now: boolean) => { if (now !== musicZone) { musicZone = now; storeMusicPlay(now); } };
// Re-check everything that should (or shouldn't) be playing right now.
function refreshStoreAudio() {
  ambience(inside);
  outdoors(outside);
  storeMusicPlay(musicZone);
  if (!soundWanted()) cartStop(0.2);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cartStop(0); ambience(false, 0); outdoors(false, 0); storeMusicPlay(false, 0); }
  else refreshStoreAudio();
});

// ---- Sound button (bottom-left, on every store page, the sleeping hero included): one switch for all
// of the site's sound, remembered as ic-sound. On the hero it drives the hero's own (hidden) sound button.
const soundToggle = document.getElementById('sound-toggle') as HTMLButtonElement | null;
const syncSoundToggle = () => {
  const on = soundWanted();
  soundToggle?.setAttribute('aria-pressed', String(on));
  soundToggle?.setAttribute('aria-label', on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
};
syncSoundToggle();
soundToggle?.addEventListener('click', () => {
  // On the sleeping hero, let the hero's own sound logic (music, snore, alarm) handle it.
  const heroSound = root.dataset.hero === 'on' ? document.getElementById('hero-sound') : null;
  if (heroSound) { heroSound.click(); return; }
  try { localStorage.setItem('ic-sound', soundWanted() ? 'off' : 'on'); } catch {}
  syncSoundToggle();
  refreshStoreAudio();
});
window.addEventListener('ic-soundchange', () => { syncSoundToggle(); refreshStoreAudio(); });

// Walking shows a frame for the scroll position; when scrolling stops, the character idles.
const idleTimers = new WeakMap<HTMLElement, number>();
const setFrame = (el: HTMLElement, i: number) => {
  stopIdle(el);
  placeFrame(el, ((i % FRAMES) + FRAMES) % FRAMES);
  cartRoll();
  window.clearTimeout(idleTimers.get(el));
  idleTimers.set(el, window.setTimeout(() => { startIdle(el); cartStop(); }, IDLE_AFTER_MS));
};
const setIdle = (el: HTMLElement | null) => el && startIdle(el);
// Start idle (reduced motion holds the stand pose).
setIdle(document.getElementById('sf-walker'));
setIdle(document.getElementById('aisle-walker'));

// ---- Boiling lines: re-seed the noise filter so drawings feel hand-animated
let boilTimer: number | undefined;
function startBoil() {
  const turbs = Array.from(document.querySelectorAll('#boil feTurbulence, #doodle feTurbulence'));
  if (!turbs.length || boilTimer || reduceMotion.matches) return;
  let seed = 1;
  boilTimer = window.setInterval(() => {
    seed = (seed % 3) + 1;
    turbs.forEach((t) => t.setAttribute('seed', String(seed)));
  }, BOIL_MS);
}
function stopBoil() {
  window.clearInterval(boilTimer);
  boilTimer = undefined;
}

// ---- Falling petals on the storefront --------------------------------------
// Drawn on a canvas: each petal drifts down at an angle with its own size,
// sway and gentle rock, while playing Iel's animated petal (a 5-frame sprite
// made from petal-animated.gif). Scrolling adds a little gust. Paused when off-screen.
const PETAL_COLORS = ['#F2B8B0', '#EBA39A', '#DA8868', '#F6CFC8'];
const PETAL_ANGLE = 0.45;      // wind: sideways drift per unit of fall (≈24°)
const FADE_START = 0.5;        // petals start fading at this fraction of the screen height
const PETAL_SIZE = [14, 25];   // drawn size range in px (smallest, largest)
const PETAL_FRAMES = 5;        // frames in petal-sprite-64.png
const PETAL_FRAME_PX = 64;     // each frame is 64 × 64: pre-shrunk from the GIF, sharp up to ~32 px on 2× screens
const PETAL_FRAME_MS = 200;    // the GIF's frame timing
type Petal = { x: number; y: number; size: number; speed: number; sway: number; freq: number; phase: number; spin: number; rot: number; color: string; frameOffset: number };

// Until the sprite loads, a simple petal shape is drawn instead.
const PETAL_SPRITE = new Image();
const sfBase = (document.querySelector('.sf') as HTMLElement | null)?.dataset.base;
if (sfBase) PETAL_SPRITE.src = `${sfBase}store/petal-sprite-64.png`; // only the parked storefront has petals

// ---- Storefront light follows the pointer a little (mouse/trackpad only) ----
{
  const light = document.getElementById('sf-light');
  const sf = document.getElementById('storefront');
  if (light && sf && !reduceMotion.matches && matchMedia('(pointer: fine)').matches) {
    const toX = gsap.quickTo(light, '--lx', { duration: 1.2, ease: 'power3.out' });
    const toY = gsap.quickTo(light, '--ly', { duration: 1.2, ease: 'power3.out' });
    sf.addEventListener('pointermove', (e) => {
      const r = sf.getBoundingClientRect();
      toX(((e.clientX - r.left) / r.width - 0.5) * 2);   // -1 … 1
      toY(((e.clientY - r.top) / r.height - 0.5) * 2);
    });
    sf.addEventListener('pointerleave', () => { toX(0); toY(0); });
  }
}

let petalStop: (() => void) | null = null;
function startPetals() {
  const canvas = document.getElementById('sf-petals') as HTMLCanvasElement | null;
  if (!canvas || petalStop || reduceMotion.matches) return;
  const ctx = canvas.getContext('2d')!;
  let w = 0, h = 0, dpr = 1, raf = 0, visible = true, last = performance.now();
  let petals: Petal[] = [];

  const make = (anywhere: boolean): Petal => {
    const size = gsap.utils.random(PETAL_SIZE[0], PETAL_SIZE[1]); // each petal keeps its own size
    return {
      // start along the top or off the left edge, since the wind blows left to right
      x: anywhere ? Math.random() * w : (Math.random() < 0.7 ? Math.random() * w - w * 0.3 : -20),
      y: anywhere ? Math.random() * h : -20 - Math.random() * h * 0.3,
      size,
      speed: gsap.utils.random(22, 50) * (0.6 + size / 40), // px per second, bigger falls a little faster
      sway: gsap.utils.random(8, 32),                       // how far it drifts side to side
      freq: gsap.utils.random(0.7, 1.9),                    // how quickly it sways
      phase: Math.random() * Math.PI * 2,
      spin: gsap.utils.random(0.15, 0.5),  // how far it rocks side to side, in radians
      rot: Math.random() * Math.PI * 2,    // its resting angle
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      frameOffset: Math.floor(Math.random() * PETAL_FRAMES), // so the petals don't animate in sync
    };
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const count = Math.round(gsap.utils.clamp(16, 40, w / 40));
    petals = Array.from({ length: count }, () => make(true));
  };

  const draw = (p: Petal, now: number) => {
    // Fade out over the lower part of the screen, fully gone at the bottom edge.
    const alpha = gsap.utils.clamp(0, 1, (h - p.y) / (h * (1 - FADE_START)));
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot + Math.sin(p.phase) * p.spin); // a gentle rock in time with the sway, no squashing
    if (PETAL_SPRITE.complete && PETAL_SPRITE.naturalWidth) {
      const f = (Math.floor(now / PETAL_FRAME_MS) + p.frameOffset) % PETAL_FRAMES;
      const d = p.size;
      ctx.drawImage(PETAL_SPRITE, f * PETAL_FRAME_PX, 0, PETAL_FRAME_PX, PETAL_FRAME_PX, -d / 2, -d / 2, d, d);
      ctx.restore();
      return;
    }
    const s = p.size / 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.7, s * 0.6, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.9, -s * 0.6, -s * 0.15, -s * 0.85);
    ctx.lineTo(0, -s * 0.55); // the little notch at the tip of a cherry petal
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(30,26,23,.55)';
    ctx.stroke();
    ctx.restore();
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible) return;
    const gust = gsap.utils.clamp(-1, 3, (lenis?.velocity ?? 0) / 20); // scrolling pushes them along
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.phase += dt * p.freq;
      const fall = p.speed * dt * (1 + Math.abs(gust) * 0.6);
      p.y += fall;
      p.x += fall * PETAL_ANGLE + Math.cos(p.phase) * p.sway * dt + gust * 40 * dt;
      if (p.y > h + 30 || p.x > w + 40) petals[i] = make(false);
      draw(petals[i], now);
    }
  };

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); });
  io.observe(canvas);
  const onVis = () => { visible = !document.hidden; last = performance.now(); };
  document.addEventListener('visibilitychange', onVis);
  addEventListener('resize', resize);
  resize();
  raf = requestAnimationFrame(frame);

  petalStop = () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    removeEventListener('resize', resize);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    petalStop = null;
  };
}

// ---- Smooth scrolling (Lenis), driven by GSAP's clock so scroll scenes stay in sync.
// Off for reduced motion and in the express lane; touch scrolling stays native.
let lenis: Lenis | null = null;
const lenisTick = (time: number) => lenis?.raf(time * 1000);
function startLenis() {
  if (lenis || reduceMotion.matches) return;
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(lenisTick);
  gsap.ticker.lagSmoothing(0);
  if (root.dataset.hero === 'on') lenis.stop(); // the sleeping hero is still covering the store
}
function stopLenis() {
  if (!lenis) return;
  gsap.ticker.remove(lenisTick);
  lenis.destroy();
  lenis = null;
}

// ---- Jumping straight to an aisle -------------------------------------------
// While the aisles scroll sideways, an aisle's scroll position comes from the
// horizontal tween; otherwise it's just where the element sits on the page.
let aisleScrollTop: ((i: number) => number) | null = null;
let checkoutScrollTop: (() => number) | null = null;
const N_AISLES = document.querySelectorAll('.aisle').length;

function targetTop(key: string): number {
  const m = /^aisle-(\d+)$/.exec(key);
  if (m && aisleScrollTop) return aisleScrollTop(Number(m[1]) - 1);
  if (key === 'checkout' && checkoutScrollTop) return checkoutScrollTop();
  const target = document.getElementById(key);
  if (!target) return scrollY;
  // A pinned section sits at the end of its pin's scroll space, so measure where the pin starts.
  const el = (target.closest('.pin-spacer') as HTMLElement | null) ?? target;
  const navH = (document.querySelector('.snav') as HTMLElement)?.offsetHeight ?? 0;
  return el.getBoundingClientRect().top + scrollY - (m ? navH : 0);
}

function focusTarget(key: string) {
  const heading = document.getElementById(`${key}-title`) ?? document.querySelector<HTMLElement>(`#${key} :is(h1, h2)`);
  if (!heading) return;
  heading.setAttribute('tabindex', '-1');
  heading.focus({ preventScroll: true });
}


// "go shopping!" → the aisles page, behind the awning curtain: the navbar's scalloped awning
// drops down like a shop blind until it covers the screen, the browser moves to /store/aisles/,
// and that page opens with the blind down and rolls it back up (curtainUp).
const CURTAIN_DOWN = 0.75, CURTAIN_UP = 0.8; // seconds
function curtainDown(then: () => void) {
  const c = document.createElement('div');
  c.className = 'curtain';
  // Iel's doodle face from the nav, so it can wink (its eye and wink lines are separate parts).
  const logo = document.createElement('span');
  logo.className = 'curtain__logo';
  const face = document.querySelector('.snav .logo-face');
  if (face) logo.appendChild(face.cloneNode(true));
  c.appendChild(logo);
  document.body.appendChild(c);
  // a little "wink!" sound with the wink (sound on only); loaded now so it's ready on cue
  const winkSfx = soundWanted() ? Object.assign(new Audio(`${SOUND_DIR}wink.mp3`), { preload: 'auto', volume: 0.55 }) : null;
  gsap.timeline({ onComplete: then })
    .fromTo(c, { yPercent: -100, y: -24 }, { yPercent: 0, y: 0, duration: CURTAIN_DOWN, ease: 'power2.in' })
    .fromTo(logo, { scale: 0.6, rotation: -10 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(3)' }, CURTAIN_DOWN - 0.25)
    .to(logo, { rotation: 10, duration: 0.25, ease: 'back.out(3)' }, CURTAIN_DOWN + 0.1) // the same tilt as hovering the nav logo…
    .call(() => { logo.classList.add('is-winking'); winkSfx?.play().catch(() => {}); }, [], CURTAIN_DOWN + 0.15) // …and a wink
    .to({}, { duration: 0.45 }); // hold so the wink is seen
}
// The other half, on the aisles page: it starts with the blind down; roll it up.
function curtainUp() {
  const c = document.getElementById('curtain-arrive');
  try { sessionStorage.removeItem('ic-curtain'); } catch {}
  if (!c || c.hidden) return;
  if (reduceMotion.matches) { c.remove(); return; }
  gsap.to(c, { yPercent: -100, y: -24, duration: CURTAIN_UP, ease: 'power2.inOut', delay: 0.15, onComplete: () => c.remove() });
}
curtainUp();
// Coming back with the browser's Back button can restore the landing with the blind down: clear it.
addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('.curtain:not(#curtain-arrive)').forEach((el) => el.remove()); });

function jumpTo(key: string) {
  const go = () => {
    const top = targetTop(key);
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
    ScrollTrigger.update();
    queueBar();
    focusTarget(key);
  };
  if (reduceMotion.matches) return go();
  gsap.timeline()
    .to('#jump-veil', { autoAlpha: 1, duration: 0.16, ease: 'power1.in' })
    .call(go)
    .to('#jump-veil', { autoAlpha: 0, duration: 0.35, ease: 'power1.out', delay: 0.05 });
}

// Highlight the aisle you're in, in the floating bar.
const barLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.aisle-bar a[data-aisle]'));
let currentAisle = -1;
function setCurrentAisle(i: number) {
  if (i === currentAisle) return;
  currentAisle = i;
  barLinks.forEach((a, j) => a.setAttribute('aria-current', String(j === i)));
}

// Show the floating bar while you're among the aisles, measured live from the page
// so it stays right in every layout. When the aisles stack vertically, the one
// crossing mid-screen is the current one.
const bar = document.getElementById('aisle-bar') as HTMLElement;
const aislesEl = document.getElementById('aisles') as HTMLElement;
const checkoutEl = document.getElementById('checkout') as HTMLElement;
const panelsEl = Array.from(document.querySelectorAll<HTMLElement>('.aisle'));
let barQueued = false;
function updateBar() {
  barQueued = false;
  if (!bar || !aislesEl || !checkoutEl) return; // no aisle bar on the cart home
  if (root.dataset.mode === 'express') return bar.classList.remove('is-visible');
  const line = innerHeight * 0.55;
  bar.classList.toggle('is-visible', aislesEl.getBoundingClientRect().top < line && checkoutEl.getBoundingClientRect().top > line);
  if (!aisleScrollTop) {
    const mid = innerHeight / 2;
    const i = panelsEl.findIndex((p) => { const r = p.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    if (i >= 0) setCurrentAisle(i);
  }
}
const queueBar = () => { if (!barQueued) { barQueued = true; requestAnimationFrame(updateBar); } };
addEventListener('scroll', queueBar, { passive: true });
addEventListener('resize', queueBar);

// Aisles menu in the nav.
const menuBtn = document.getElementById('aisles-btn') as HTMLButtonElement;
const menuList = document.getElementById('aisles-list') as HTMLUListElement;
function setMenu(open: boolean) {
  menuBtn.setAttribute('aria-expanded', String(open));
  menuList.hidden = !open;
  if (open) menuList.querySelector('a')?.focus();
}
menuBtn.addEventListener('click', () => setMenu(menuList.hidden));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menuList.hidden) { setMenu(false); menuBtn.focus(); }
});
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (!menuList.hidden && !t.closest('.aisles-menu')) setMenu(false);
  const link = t.closest<HTMLAnchorElement>('a[data-jump]');
  if (!link || root.dataset.mode === 'express') return;
  const key = link.dataset.jump!;
  // The target lives on the other page (store / aisles): let the link navigate,
  // behind the awning curtain if the link asks for it.
  if (!document.getElementById(key)) {
    if (link.dataset.transition === 'curtain' && !reduceMotion.matches) {
      e.preventDefault();
      setMenu(false);
      curtainDown(() => {
        try { sessionStorage.setItem('ic-curtain', '1'); } catch {}
        location.href = link.href;
      });
    }
    return;
  }
  e.preventDefault();
  setMenu(false);
  jumpTo(key);
});

// ---- Store animations -----------------------------------------------------
let mm: gsap.MatchMedia | null = null;

function initStore() {
  mm = gsap.matchMedia();
  // The walk-in (storefront) runs if it's on the page; the parked directory/aisles/checkout/closing
  // scenes only run when their markup is there too.
  const has = (sel: string) => !!document.querySelector(sel);
  if (!has('.sf') || reduceMotion.matches) setInside(true); // already in the market (no walk-in to wait for)

  mm.add(
    {
      desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
      reduce: '(prefers-reduced-motion: reduce)',
    },
    (ctx) => {
      const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
      if (reduce) return; // everything is already visible and static

      // ---------- Storefront: walk to the door, doors open, push inside
      if (has('.sf')) {
      const sfWalker = document.getElementById('sf-walker') as HTMLElement;
      const sfWorld = document.getElementById('sf-world') as HTMLElement;
      const WALK_END = 4.5;
      const DOORS = 3; // when the doors start to slide (timeline seconds)
      let rang = false;
      setOutside(true); // standing on the street, before the doors
      const sf = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '#storefront',
          start: 'top top',
          end: () => `+=${innerHeight * STOREFRONT_LENGTH}`,
          pin: true,
          scrub: 0.4,
          onUpdate(self) {
            const t = self.progress * sf.duration();
            if (t <= WALK_END) setFrame(sfWalker, Math.floor((t / WALK_END) * FRAMES * 3));
            sfWalker.classList.toggle('is-back', self.direction < 0 && t < WALK_END);
            sfWorld.classList.toggle('is-zooming', t > WALK_END + 0.5); // pause the wobble while zooming in
            // ding-a-ling as the doors open (only when you've just walked up to them, not when jumping past)
            if (t >= DOORS && t < DOORS + 1 && !rang && self.direction > 0) { rang = true; ringBell(); }
            if (t < DOORS - 0.3) rang = false;
            setInside(t >= DOORS);
            setOutside(t < DOORS);
          },
        },
      });
      sf.to('#sf-hint', { autoAlpha: 0, duration: 0.6 }, 0)
        .to(sfWalker, { left: '46%', duration: WALK_END }, 0) // cart ends in the doorway
        .to('#door-l', { xPercent: -100, duration: 1.6, ease: 'power2.inOut' }, 3)
        .to('#door-r', { xPercent: 100, duration: 1.6, ease: 'power2.inOut' }, 3)
        .to('#sf-world', { scale: 6, transformOrigin: '60.3% 71.6%', duration: 4, ease: 'power2.in' }, 5) // centre of the doorway
        .to(sfWalker, { autoAlpha: 0, duration: 1 }, 5.6)
        .to('#sf-veil', { autoAlpha: 1, duration: 1.4 }, 7.6);
      }

      // ---------- Directory: signs drop in on their wires and swing
      if (has('.dir__title')) {
      const dirTitle = SplitText.create('.dir__title', { type: 'words,chars' });
      gsap.from(dirTitle.chars, {
        yPercent: -120, rotation: () => gsap.utils.random(-30, 30), autoAlpha: 0,
        stagger: 0.04, duration: 0.8, ease: 'back.out(2.5)',
        scrollTrigger: { trigger: '#directory', start: 'top 70%' },
      });
      gsap.from('.hsign', {
        y: -260, rotation: () => gsap.utils.random(-28, 28), autoAlpha: 0,
        stagger: 0.12, duration: 1.6, ease: 'elastic.out(1, 0.35)',
        scrollTrigger: { trigger: '.dir__signs', start: 'top 85%' },
      });
      }

      // ---------- Aisles
      if (!has('.aisles__track')) return;
      if (desktop) {
        const track = document.querySelector('.aisles__track') as HTMLElement;
        const panels = gsap.utils.toArray<HTMLElement>('.aisle');
        const walker = document.getElementById('aisle-walker') as HTMLElement;
        const endcaps = gsap.utils.toArray<HTMLElement>('.endcap');
        const distance = () => track.scrollWidth - innerWidth;

        // A fresh tween each time (not quickTo): the settle below overwrites it, and a quickTo can't recover from that.
        const swing = endcaps.map((el) => (r: number) => gsap.to(el, { rotation: r, duration: 0.35, ease: 'power2.out', overwrite: true }));

        const hTween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '#aisles',
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate(self) {
              setFrame(walker, Math.floor((self.progress * distance()) / PX_PER_FRAME));
              walker.classList.toggle('is-back', self.direction < 0);
              const r = gsap.utils.clamp(-16, 16, -self.getVelocity() / 180);
              swing.forEach((s) => s(r));
              setCurrentAisle(Math.round(self.progress * (panels.length - 1)));
            },
          },
        });
        aisleScrollTop = (i) => hTween.scrollTrigger!.start + (distance() * i) / (panels.length - 1) + 2;

        // Settle the signs when scrolling stops.
        const settle = () => gsap.to(endcaps, { rotation: 0, duration: 1.8, ease: 'elastic.out(1, 0.25)', overwrite: true });
        ScrollTrigger.addEventListener('scrollEnd', settle);

        // Parallax layers and the floor.
        const layer = (sel: string, k: number) =>
          gsap.to(sel, {
            x: () => -distance() * k, ease: 'none',
            scrollTrigger: { trigger: '#aisles', start: 'top top', end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
          });
        layer('.aisles__back', 0.45);
        layer('.aisles__front', 1.35);
        gsap.to('.aisles__floor', {
          backgroundPositionX: () => `${-distance()}px`, ease: 'none',
          scrollTrigger: { trigger: '#aisles', start: 'top top', end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
        });

        // Products pop and titles bounce as each aisle comes into view.
        panels.forEach((panel, i) => {
          const title = SplitText.create(panel.querySelector('.aisle__title'), { type: 'words' });
          // The first aisle is already on screen when you arrive, so it plays straight away
          // (a scroll trigger at the very start of the track would wait for the first scroll).
          const tl = i === 0
            ? gsap.timeline({ delay: 0.35 })
            : gsap.timeline({
                scrollTrigger: { trigger: panel, containerAnimation: hTween, start: 'left 65%', toggleActions: 'play none none reverse' },
              });
          tl.from(panel.querySelectorAll('.product, .caution-tape'), { y: 70, autoAlpha: 0, rotation: () => gsap.utils.random(-12, 12), stagger: 0.05, duration: 0.6, ease: 'back.out(2.2)' })
            .from(panel.querySelector('.aisle__card'), { y: 24, autoAlpha: 0, duration: 0.45, ease: 'back.out(2)' }, 0.1)
            .from(title.words, { yPercent: 60, autoAlpha: 0, stagger: 0.04, duration: 0.4, ease: 'back.out(2.5)' }, 0.2)
            .from(panel.querySelectorAll('.aisle__name, .aisle__tags li, .aisle__cta, .price-tag'), { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.4 }, 0.3);
        });

        // Checkout: hold the section in place while the receipt prints,
        // so the whole receipt is always on screen.
        const print = gsap.fromTo('#receipt', { yPercent: -100 }, {
          yPercent: 0, ease: 'none',
          scrollTrigger: {
            trigger: '#checkout', start: 'top top', end: () => `+=${innerHeight * 0.9}`,
            pin: true, scrub: 0.3, invalidateOnRefresh: true,
          },
        });
        checkoutScrollTop = () => print.scrollTrigger!.end; // jumping to checkout lands on the printed receipt

        return () => {
          aisleScrollTop = null;
          checkoutScrollTop = null;
          ScrollTrigger.removeEventListener('scrollEnd', settle);
        };
      }

      // Phones: the checkout is taller than the screen, so the receipt prints as it scrolls past.
      gsap.fromTo('#receipt', { yPercent: -100 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: '.receipt-clip', start: 'top 80%', end: 'bottom 85%', scrub: 0.3 },
      });

      // Phones: aisles stack; each one's products and title pop as you reach it.
      gsap.utils.toArray<HTMLElement>('.aisle').forEach((panel) => {
        gsap.from(panel.querySelectorAll('.endcap, .product, .caution-tape, .aisle__info > *'), {
          y: 40, autoAlpha: 0, stagger: 0.05, duration: 0.5, ease: 'back.out(2)',
          scrollTrigger: { trigger: panel, start: 'top 75%' },
        });
      });
    },
  );

  // Shared by desktop and phone (not reduced motion).
  if (has('#closing-sign')) mm.add('(prefers-reduced-motion: no-preference)', () => {
    // ---------- Aisles → checkout: the store scene fades out as checkout rises in (a soft cross-fade, no hard edge)
    if (has('#aisles')) {
      const fade = { trigger: '#checkout', start: 'top bottom', end: 'top 35%', scrub: true };
      gsap.fromTo('#aisles', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'power1.in', immediateRender: false, scrollTrigger: fade });
      gsap.fromTo('#checkout', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, ease: 'power1.out', scrollTrigger: { ...fade } });
    }

    // ---------- Checkout title
    const checkoutTitle = SplitText.create('.checkout__title', { type: 'words' });
    gsap.from(checkoutTitle.words, {
      y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.5, ease: 'back.out(2)',
      scrollTrigger: { trigger: '#checkout', start: 'top 70%' },
    });

    // ---------- Closing time: dusk falls and the sign flips
    const closing = document.getElementById('closing')!;
    gsap.fromTo(closing, { backgroundColor: '#FBEACC', color: '#3A2418' }, {
      backgroundColor: '#3A2418', color: '#FBEACC', ease: 'none',
      scrollTrigger: {
        trigger: closing, start: 'top 85%', end: 'top 25%', scrub: true,
        onUpdate: (self) => closing.classList.toggle('is-dusk', self.progress > 0.5),
      },
    });
    const sign = document.getElementById('closing-sign')!;
    gsap.timeline({ scrollTrigger: { trigger: closing, start: 'top 30%', toggleActions: 'play none none reverse' } })
      .to(sign, { rotationX: 90, duration: 0.25, ease: 'power2.in' })
      .call(() => { sign.textContent = sign.textContent === 'open' ? 'come again!' : 'open'; })
      .to(sign, { rotationX: 0, duration: 0.6, ease: 'back.out(3)' })
      .to(sign, { boxShadow: '0 0 40px 6px rgba(212,174,64,.55)', duration: 0.6 }, '<');
  });

  // The music plays through the store and checkout, and fades out as the closing scene arrives.
  setMusicZone(true);
  if (has('#closing')) {
    closingWatch = ScrollTrigger.create({ trigger: '#closing', start: 'top 55%', end: 'max', onToggle: (self) => setMusicZone(!self.isActive) });
  }

  startBoil();
  startLenis();
  startPetals();
}

function destroyStore() {
  cartStop(0);
  setInside(false);
  setOutside(false);
  setMusicZone(false);
  closingWatch?.kill(); closingWatch = null;
  mm?.revert();
  mm = null;
  stopBoil();
  stopLenis();
  petalStop?.();
}

// ---- Express lane ---------------------------------------------------------
const toggle = document.getElementById('express-toggle') as HTMLButtonElement;
const back = document.getElementById('express-back') as HTMLButtonElement;

// Where you were before recruiter mode, so turning it off puts you right back there
// (the same spot in the store, or the sleeping hero if you jumped in from the bedroom).
type ExpressReturn = { path: string; y: number; hero?: boolean };
const RETURN_KEY = 'ic-express-from';
const saveReturn = (hero = false) => {
  const y = hero ? 0 : Math.round(lenis?.scroll ?? window.scrollY);
  try { sessionStorage.setItem(RETURN_KEY, JSON.stringify({ path: location.pathname, y, hero } satisfies ExpressReturn)); } catch {}
};
const takeReturn = (): ExpressReturn | null => {
  try {
    const v = JSON.parse(sessionStorage.getItem(RETURN_KEY) ?? 'null') as ExpressReturn | null;
    sessionStorage.removeItem(RETURN_KEY);
    return v && v.path === location.pathname ? v : null;
  } catch { return null; }
};

function setExpress(on: boolean, fromUser = true) {
  const ret = fromUser && !on ? takeReturn() : null;
  if (ret?.hero) {
    // Back to bed: reload into the sleeping hero, fresh.
    try { localStorage.setItem('ic-express', '0'); sessionStorage.removeItem('ic-woke'); } catch {}
    location.replace(location.pathname);
    return;
  }
  if (fromUser && on) saveReturn();
  root.dataset.mode = on ? 'express' : 'store';
  toggle.setAttribute('aria-pressed', String(on));
  try { localStorage.setItem('ic-express', on ? '1' : '0'); } catch {}
  if (fromUser) {
    history.replaceState(null, '', on ? '#recruiter' : location.pathname);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }
  if (on) destroyStore();
  else if (!mm) initStore();
  ScrollTrigger.refresh();
  if (ret && ret.y > 0) {
    // the store has rebuilt its pins, so the old scroll position means the same place again
    if (lenis) lenis.scrollTo(ret.y, { immediate: true, force: true });
    window.scrollTo(0, ret.y);
    ScrollTrigger.update();
    return;
  }
  if (fromUser) {
    const target = document.getElementById(on ? 'express-title' : 'sf-title');
    target?.setAttribute('tabindex', '-1');
    target?.focus({ preventScroll: true });
  }
}

toggle.addEventListener('click', () => setExpress(root.dataset.mode !== 'express'));
back.addEventListener('click', () => setExpress(false));

// Start in whichever mode the head script picked.
const startExpress = root.dataset.mode === 'express';
toggle.setAttribute('aria-pressed', String(startExpress));
if (!startExpress) {
  // Wait for fonts so SplitText measures the real letters.
  document.fonts.ready.then(() => {
    initStore();
    ScrollTrigger.refresh(); // measure the pinned walk-in now, not on the next frame
    // Arriving from a case study's "back to aisle N" link: land on that aisle.
    const key = location.hash.slice(1);
    if (/^(storefront|directory|aisle-\d+|checkout|closing)$/.test(key)) {
      // Wait a beat so the pinned walk-in has measured itself before working out where the target sits.
      requestAnimationFrame(() => { ScrollTrigger.refresh(); setTimeout(() => { ScrollTrigger.refresh(); jumpTo(key); }, 120); });
    }
  });
}

// ---- Hero: Iel asleep ------------------------------------------------------
// sleep-1 ⇄ sleep-2 loops until "wake me up"; then the alarm rings, Iel wakes,
// and a circle wipe closes on Iel's head to reveal the storefront.
const hero = document.getElementById('hero-bed');
if (hero && root.dataset.hero === 'on') {
  const scene = document.getElementById('hero-bed-scene')!;
  const frames = new Map<string, HTMLImageElement>();
  hero.querySelectorAll<HTMLImageElement>('.hero-bed__frame').forEach((img) => frames.set(img.dataset.frame!, img));
  let shown = 'sleep-1';
  const show = (name: string) => {
    if (name === shown) return;
    frames.get(name)!.hidden = false;
    frames.get(shown)!.hidden = true;
    shown = name;
  };

  // Warm the wake-up frames so the sequence never flashes blank.
  frames.forEach((img) => { img.loading = 'eager'; img.decode?.().catch(() => {}); });

  // Sleep loop, timed to the snore clip (snore.wav, 8.46 s): sleep-1 (mouth open) during each
  // snore, sleep-2 (mouth closed) in between. With sound on it follows the audio itself, so the
  // mouth opens exactly with each snore; with sound off the same rhythm runs on the clock.
  const SNORE_LENGTH = 8.46;
  const SNORES: [number, number][] = [[0.35, 1.3], [2.5, 3.5], [4.5, 5.35]];
  let sleepRaf = 0;
  const sleepStart = performance.now();
  const sleepTick = () => {
    const s = snore;
    const t = s && !s.paused && s.readyState >= 2 ? s.currentTime : ((performance.now() - sleepStart) / 1000) % SNORE_LENGTH;
    show(SNORES.some(([a, b]) => t >= a && t < b) ? 'sleep-1' : 'sleep-2');
    sleepRaf = requestAnimationFrame(sleepTick);
  };
  const stopSleep = () => cancelAnimationFrame(sleepRaf);
  if (!reduceMotion.matches) sleepRaf = requestAnimationFrame(sleepTick);

  const wakeBtn = document.getElementById('hero-wake') as HTMLButtonElement;
  const recruitBtn = document.getElementById('hero-recruit') as HTMLButtonElement;
  // Ready for Enter/Space straight away, without drawing a focus ring on load (it shows once someone tabs).
  wakeBtn.focus({ preventScroll: true, focusVisible: false } as FocusOptions);

  // Sound: off by default, remembered once chosen. The alarm only loads after sound is turned on.
  const soundBtn = document.getElementById('hero-sound') as HTMLButtonElement | null;
  const soundLabel = soundBtn?.querySelector('.hero-bed__sound-label');
  let soundOn = false;
  try { soundOn = localStorage.getItem('ic-sound') === 'on'; } catch {}
  const SOUND = `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}sound/`;
  let alarm: HTMLAudioElement | null = null;
  let ding: HTMLAudioElement | null = null; // "!" — the lightbulb moment as Iel wakes
  const loadAlarm = () => {
    if (alarm) return;
    alarm = new Audio(`${SOUND}alarm.mp3`);
    alarm.preload = 'auto'; alarm.volume = 0.55;
    ding = new Audio(`${SOUND}fairy.wav`); // sparkly "Fairy Surprised" as the "!" pops
    ding.preload = 'auto'; ding.volume = 0.5;
    gasp = new Audio(`${SOUND}surprise.wav`);
    gasp.preload = 'auto'; gasp.volume = 0.5;
  };
  let gasp: HTMLAudioElement | null = null; // a tiny surprised squeak as Iel's eyes snap open
  const playSfx = (a: HTMLAudioElement | null) => {
    if (!soundOn || !a) return;
    a.currentTime = 0;
    a.play().catch(() => {});
  };
  const playDing = () => playSfx(ding);
  const playGasp = () => playSfx(gasp);

  // Sleepy background music, muffled (low-pass) so it sounds like it's playing in the next room.
  // ("2am" from Towball's Crossing, used with permission.)
  const MUSIC_FILE = 'hero-music.mp3';
  const MUSIC_VOLUME = 0.35;
  let music: HTMLAudioElement | null = null;
  let musicGain: GainNode | null = null;
  let audioCtx: AudioContext | null = null;
  const startMusic = () => {
    startSnore();
    if (!music) {
      music = new Audio(`${SOUND}${MUSIC_FILE}`);
      music.loop = true; music.preload = 'auto';
      music.addEventListener('error', () => { music = null; }, { once: true }); // missing on the live site: stay quiet
      try {
        audioCtx = new AudioContext();
        const src = audioCtx.createMediaElementSource(music);
        const muffle = audioCtx.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 1100; muffle.Q.value = 0.5;
        const warmth = audioCtx.createBiquadFilter(); warmth.type = 'lowshelf'; warmth.frequency.value = 250; warmth.gain.value = 3;
        musicGain = audioCtx.createGain(); musicGain.gain.value = 0;
        src.connect(muffle).connect(warmth).connect(musicGain).connect(audioCtx.destination);
      } catch { musicGain = null; }
    }
    if (!music) return;
    audioCtx?.resume().catch(() => {});
    if (!musicGain) music.volume = 0;
    music.play().catch(() => {});
    gsap.to(musicGain ? musicGain.gain : music, { [musicGain ? 'value' : 'volume']: MUSIC_VOLUME, duration: 1.6, ease: 'sine.inOut', overwrite: true });
  };
  // A very quiet little snore, looping under the music while Iel sleeps.
  const SNORE_VOLUME = 0.12;
  let snore: HTMLAudioElement | null = null;
  const startSnore = () => {
    if (!snore) { snore = new Audio(`${SOUND}snore.wav`); snore.loop = true; snore.preload = 'auto'; snore.volume = 0; }
    snore.play().catch(() => {});
    gsap.to(snore, { volume: SNORE_VOLUME, duration: 1.6, ease: 'sine.inOut', overwrite: true });
  };
  const stopMusic = (duration = 0.5) => {
    if (snore) { const s = snore; gsap.to(s, { volume: 0, duration: Math.min(duration, 0.3), overwrite: true, onComplete: () => s.pause() }); }
    if (!music) return;
    const m = music;
    gsap.to(musicGain ? musicGain.gain : m, { [musicGain ? 'value' : 'volume']: 0, duration, ease: 'sine.in', overwrite: true, onComplete: () => m.pause() });
  };

  const setSound = (on: boolean) => {
    soundOn = on;
    soundBtn?.setAttribute('aria-pressed', String(on));
    if (soundLabel) soundLabel.textContent = on ? 'sound on' : 'sound off';
    try { localStorage.setItem('ic-sound', on ? 'on' : 'off'); } catch {}
    window.dispatchEvent(new Event('ic-soundchange')); // keep the bottom-left button in step
    if (on) { loadAlarm(); startMusic(); } else stopMusic(0.4);
  };
  setSound(soundOn);
  soundBtn?.addEventListener('click', () => setSound(!soundOn));
  // Browsers only allow audio after a click or key press, so a remembered "sound on"
  // starts the music on the visitor's first interaction.
  if (soundOn) {
    const kick = () => { if (soundOn && root.dataset.hero === 'on') startMusic(); };
    window.addEventListener('pointerdown', kick, { once: true });
    window.addEventListener('keydown', kick, { once: true });
  }
  // The alarm rings with the clock, then is "slapped off" (quick fade) as Iel stirs.
  const ringAlarm = (stopAt: number) => {
    if (!soundOn || !alarm) return;
    const a = alarm; a.currentTime = 0; a.volume = 0.55;
    a.play().catch(() => {});
    gsap.to(a, { volume: 0, duration: 0.3, delay: stopAt, ease: 'power1.in', onComplete: () => a.pause() });
  };

  // Dust motes: a few dozen soft specks drifting lazily, brightest inside the diagonal band
  // of window light (it falls from the top-right, from the window on that side). Off for reduced motion.
  const stopDust = (() => {
    const canvas = document.getElementById('hero-dust') as HTMLCanvasElement | null;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || reduceMotion.matches) return () => {};
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // one pre-drawn soft dot, reused for every mote
    const sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
    const sc = sprite.getContext('2d')!;
    const g = sc.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255, 246, 220, 1)'); g.addColorStop(0.35, 'rgba(255, 236, 196, .55)'); g.addColorStop(1, 'rgba(255, 236, 196, 0)');
    sc.fillStyle = g; sc.fillRect(0, 0, 32, 32);
    type Mote = { x: number; y: number; r: number; vx: number; vy: number; ph: number; a: number };
    let w = 0, h = 0, motes: Mote[] = [];
    const spawn = (m?: Mote, fromBottom = false): Mote => {
      const o = m ?? ({} as Mote);
      o.x = Math.random() * w; o.y = fromBottom ? h + 10 : Math.random() * h;
      o.r = (1 + Math.random() * 1.9) * dpr; o.vx = (Math.random() - 0.5) * 0.08 * dpr; o.vy = -(0.04 + Math.random() * 0.14) * dpr;
      o.ph = Math.random() * Math.PI * 2; o.a = 0.5 + Math.random() * 0.5; return o;
    };
    const resize = () => {
      w = canvas.width = Math.round(canvas.clientWidth * dpr); h = canvas.height = Math.round(canvas.clientHeight * dpr);
      const n = Math.max(24, Math.min(70, Math.round((w * h) / (dpr * dpr) / 22000)));
      motes = Array.from({ length: n }, () => spawn());
    };
    resize(); window.addEventListener('resize', resize);
    // how much sunlight a point gets: a soft diagonal band
    const light = (x: number, y: number) => { const cx = w * 0.88 - y * 0.5, d = (x - cx) / (w * 0.2); return Math.exp(-d * d); };
    let raf = 0, t = 0;
    const tick = () => {
      t += 1; ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx + Math.sin(t * 0.008 + m.ph) * 0.12 * dpr; m.y += m.vy;
        if (m.y < -10 || m.x < -10 || m.x > w + 10) spawn(m, true);
        const twinkle = 0.75 + 0.25 * Math.sin(t * 0.03 + m.ph * 3);
        ctx.globalAlpha = Math.min(1, m.a * twinkle * (0.28 + 0.82 * light(m.x, m.y)));
        const s = m.r * 4; ctx.drawImage(sprite, m.x - s / 2, m.y - s / 2, s, s);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  })();

  const closeHero = () => {
    stopDust();
    stopMusic(0.3); // e.g. "see my work" straight from the bedroom
    stopSleep();
    try { sessionStorage.setItem('ic-woke', '1'); } catch {}
    delete root.dataset.hero;
    refreshStoreAudio(); // the store's own sounds can start now
    hero.remove();
    lenis?.start();
    ScrollTrigger.refresh();
  };

  // Iel's head in the drawing (canvas px), mapped to the screen for the wipe centre.
  const HEAD = { x: (2120 - 780) / 3840, y: 1320 / 2160 };
  const headOnScreen = () => {
    const r = scene.getBoundingClientRect();
    return { x: r.left + r.width * HEAD.x, y: r.top + r.height * HEAD.y };
  };

  wakeBtn.addEventListener('click', () => {
    stopSleep();
    hero.classList.add('is-waking');
    wakeBtn.disabled = recruitBtn.disabled = true;
    if (soundBtn) soundBtn.disabled = true;
    stopMusic(0.35); // the alarm cuts through the music
    ringAlarm(reduceMotion.matches ? 0.8 : 1.0);

    const clock = document.getElementById('hero-clock');
    const ring = document.getElementById('hero-ring');
    const shock = document.getElementById('hero-shock');
    const bang = shock?.querySelector('.shock-bang') ?? null;
    const lines = shock ? shock.querySelectorAll('.shock-line') : [];

    if (reduceMotion.matches) {
      // no rattling or shaking: ring marks, then the "!" appears, then awake
      gsap.set(lines, { strokeDashoffset: 0 });
      gsap.timeline({ onComplete: closeHero })
        .to(ring, { opacity: 1, duration: 0.2 })
        .to(ring, { opacity: 0, duration: 0.3 }, 0.8)
        .call(playGasp, [], 0.5)
        .call(() => show('wake-up-4'), [], 0.9)
        .call(playDing, [], 0.9)
        .to(shock, { opacity: 1, duration: 0.15 }, 0.9)
        .to(shock, { opacity: 0, duration: 0.3 }, 1.5)
        .to(hero, { opacity: 0, duration: 0.5 }, 1.8);
      return;
    }

    // A gentle bed shake that jiggles in place. It writes `transform` directly so it stacks on
    // top of the scene's centring (the CSS `translate`) instead of replacing it.
    const jiggle = { x: 0, y: 0 };
    const applyJiggle = () => { scene.style.transform = `translate(${jiggle.x.toFixed(2)}px, ${jiggle.y.toFixed(2)}px)`; };
    const shake = (amp: number, steps: number) => {
      const s = gsap.timeline({ onUpdate: applyJiggle, onComplete: () => { scene.style.transform = ''; } });
      for (let i = 0; i < steps; i++) {
        const k = amp * (1 - i / steps);
        s.to(jiggle, { x: (Math.random() * 2 - 1) * k, y: (Math.random() * 2 - 1) * k * 0.5, duration: 0.045, ease: 'none' });
      }
      return s.to(jiggle, { x: 0, y: 0, duration: 0.08 });
    };

    const head = headOnScreen();
    const far = Math.hypot(Math.max(head.x, innerWidth - head.x), Math.max(head.y, innerHeight - head.y));
    hero.style.setProperty('--wipe-x', `${head.x}px`);
    hero.style.setProperty('--wipe-y', `${head.y}px`);
    hero.style.setProperty('--wipe-r', `${far + 20}px`);

    // The alarm rings: three "brrring" bursts. The clock rocks on its feet, hops a little,
    // squashes as it lands, and the ring marks flick beside the bells.
    const rattle = gsap.timeline();
    const BURSTS = [0, 0.5, 0.95];
    BURSTS.forEach((at) => {
      const b = gsap.timeline();
      for (let i = 0; i < 8; i++) {
        const right = i % 2 === 0;
        b.to(clock, { rotation: right ? 5 : -5, y: right ? -3 : -0.5, scaleY: right ? 1.015 : 0.98, scaleX: right ? 0.99 : 1.015, duration: 0.05, ease: 'sine.inOut' });
      }
      b.to(clock, { rotation: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.2, ease: 'back.out(2)' });
      rattle.add(b, at)
        .to(ring, { opacity: 1, duration: 0.05 }, at)
        .to(ring, { opacity: 0, duration: 0.12 }, at + 0.34);
      // the marks shiver with the clock, and the bed jiggles a little with each ring
      rattle.fromTo(ring, { x: -2 }, { x: 2, duration: 0.05, repeat: 7, yoyo: true, ease: 'none' }, at);
      rattle.add(shake(2, 6), at);
    });

    const SNAP = 1.9; // the moment Iel jolts awake
    const tl = gsap.timeline({ onComplete: closeHero });
    tl.add(rattle, 0)
      .call(() => show('sleep-2'), [], 1.1) // stirs
      .call(() => show('wake-up-3'), [], 1.5)
      .call(playGasp, [], 1.5) // eyes snap open: a little squeak…
      // awake: a little bed jolt, "!" pops with a ding, burst lines flick out
      .call(() => show('wake-up-4'), [], SNAP)
      .call(playDing, [], SNAP)
      .add(shake(4, 7), SNAP)
      .set(shock, { opacity: 1 }, SNAP)
      .fromTo(bang, { scale: 0, rotation: -14, transformOrigin: '50% 100%' }, { scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(4)' }, SNAP)
      .fromTo(lines, { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, duration: 0.14, stagger: 0.02, ease: 'power2.out' }, SNAP)
      .to(bang, { rotation: 6, duration: 0.12, yoyo: true, repeat: 3, ease: 'sine.inOut' }, SNAP + 0.4)
      .to(lines, { opacity: 0, duration: 0.25 }, SNAP + 0.5)
      .to(shock, { opacity: 0, duration: 0.25 }, SNAP + 0.95)
      // hold on the startled face, then close in on it
      .fromTo(hero, { '--wipe-r': `${far + 20}px` }, { '--wipe-r': '0px', duration: 1.1, ease: 'power3.in' }, SNAP + 1.05);
  });

  recruitBtn.addEventListener('click', () => {
    closeHero();
    setExpress(true);
    saveReturn(true); // turning recruiter mode off puts Iel back to sleep
  });
}

// "head home for the night" (closing section) goes back to the very start: Iel asleep in bed again.
// (Recruiter mode is kept, so a recruiter stays on the work.)
document.querySelectorAll('[data-sleep]').forEach((el) => el.addEventListener('click', () => {
  try { sessionStorage.removeItem('ic-woke'); } catch {}
}));
