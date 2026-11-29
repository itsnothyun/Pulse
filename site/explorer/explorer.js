// Pulse Explorer's page: the hero cycles real screens, the timeline steps through its states, and the recorded clips
// play only while on screen. Everything holds still with reduced motion (the first frame / first step stays shown).

const still = matchMedia('(prefers-reduced-motion: reduce)');
const LOOP_MS = 4200;

/** Runs `tick(i)` every LOOP_MS while `el` is on screen and the tab is visible. */
function cycle(el, count, tick) {
  let i = 0, timer = 0, seen = false;
  const stop = () => { clearInterval(timer); timer = 0; el.classList.add('is-paused'); };
  const start = () => {
    if (timer || still.matches || !seen || document.hidden) return;
    el.classList.remove('is-paused');
    timer = setInterval(() => { i = (i + 1) % count; tick(i); }, LOOP_MS);
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? start() : stop(); }, { threshold: 0.25 }).observe(el);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  still.addEventListener('change', () => (still.matches ? stop() : start()));
}

// hero: frames and the ticker under them
const stage = document.querySelector('[data-loop]');
if (stage) {
  const frames = [...stage.querySelectorAll('.ex-frame')];
  const items = [...stage.querySelectorAll('.ex-ticker li')];
  cycle(stage, frames.length, (i) => {
    frames.forEach((f, n) => {
      f.classList.toggle('was-on', f.classList.contains('is-on') && n !== i);
      f.classList.toggle('is-on', n === i);
    });
    items.forEach((t, n) => {
      t.classList.remove('is-on');
      if (n === i) { void t.offsetWidth; t.classList.add('is-on'); }   // restart the fill
    });
  });
}

// persistence timeline
const steps = document.querySelector('[data-loop-steps]');
if (steps) {
  const lis = [...steps.children];
  cycle(steps, lis.length, (i) => lis.forEach((l, n) => l.classList.toggle('is-on', n === i)));
}

// recorded clips: play while visible; the notification card follows the agent clip's own timeline
document.querySelectorAll('video[data-autoplay]').forEach((v) => {
  const toast = v.parentElement.querySelector('.ex-toast');
  if (still.matches) { v.removeAttribute('loop'); if (toast) toast.classList.add('is-on'); return; }
  v.preload = 'auto';
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !still.matches) v.play().catch(() => {});
    else v.pause();
  }, { threshold: 0.35 }).observe(v);
  if (toast) {
    // the agent asks at about 58% of the clip (5.1 s of the recording): show the card then, once per loop
    let shown = false;
    v.addEventListener('timeupdate', () => {
      const at = v.duration ? v.currentTime / v.duration : 0;
      if (at > 0.57 && !shown) { shown = true; toast.classList.remove('is-on'); void toast.offsetWidth; toast.classList.add('is-on'); }
      if (at < 0.2) shown = false;
    });
  }
});
