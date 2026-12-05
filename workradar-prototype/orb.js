// WorkRadar AI orb: a three-blade purple-pink swirl, drawn as SVG with no background.
// States (one shared loop, so app re-renders never restart the motion):
//   idle      - still
//   focused   - chat box clicked / chat open: slow, subtle rotation and breathing
//   thinking  - waiting for an answer: faster rotation, light pulse
//   answered  - for ~1.5s after an answer lands: a soft pop and glow, then back to focused
(function () {
  const BLADE = 'M89.0 35.8 L88.0 34.0 L86.9 32.2 L85.7 30.5 L84.5 28.9 L83.1 27.4 L81.7 26.0 L80.3 24.6 L78.7 23.3 L77.2 22.1 L75.5 21.1 L73.9 20.1 L72.2 19.2 L70.4 18.4 L68.7 17.6 L66.9 17.0 L65.1 16.5 L63.3 16.1 L61.5 15.8 L59.7 15.6 L57.9 15.4 L56.1 15.4 L54.3 15.5 L52.6 15.6 L50.9 15.9 L49.2 16.2 L47.5 16.6 L45.9 17.1 L44.3 17.7 L42.8 18.3 L41.3 19.0 L39.9 19.8 L38.5 20.7 L37.2 21.6 L35.9 22.5 L34.7 23.6 L33.6 24.6 L32.6 25.8 L31.6 26.9 L30.7 28.1 L29.9 29.4 L29.1 30.6 L28.4 31.9 L27.8 33.2 L27.3 34.5 L26.8 35.8 L26.5 37.2 L26.2 38.5 L25.9 39.9 L25.8 41.2 L25.7 42.5 L25.7 43.8 L25.7 45.1 L25.9 46.4 L26.1 47.6 L26.3 48.8 L26.6 50.0 L31.4 50.0 L31.3 49.1 L31.2 48.1 L31.2 47.2 L31.3 46.2 L31.3 45.3 L31.5 44.3 L31.7 43.3 L31.9 42.4 L32.2 41.4 L32.6 40.5 L32.9 39.6 L33.4 38.7 L33.9 37.8 L34.4 36.9 L35.0 36.1 L35.6 35.3 L36.3 34.5 L37.0 33.7 L37.8 33.0 L38.6 32.3 L39.4 31.7 L40.3 31.1 L41.2 30.5 L42.1 30.0 L43.1 29.5 L44.1 29.1 L45.1 28.7 L46.2 28.4 L47.3 28.1 L48.3 27.9 L49.4 27.7 L50.6 27.6 L51.7 27.6 L52.8 27.6 L53.9 27.6 L55.1 27.8 L56.2 27.9 L57.3 28.2 L58.4 28.5 L59.6 28.8 L60.6 29.2 L61.7 29.7 L62.8 30.2 L63.8 30.8 L64.8 31.5 L65.7 32.2 L66.7 32.9 L67.6 33.7 L68.4 34.5 L69.2 35.4 L70.0 36.4 L70.7 37.3 L71.4 38.4 L72.0 39.4 L72.5 40.5 L73.0 41.6 A8.5 8.5 0 0 0 89.0 35.8Z';
  let uid = 0;
  function svg() {
    const id = 'wro' + (uid++);
    const blade = (rot, k) => `<g transform="rotate(${rot} 50 50)"><path d="${BLADE}" fill="url(#${id}g)" stroke="url(#${id}g)" stroke-width="1" stroke-linejoin="round" filter="url(#${id}b)"/></g>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
      <linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="81.0" y1="38.7" x2="29.0" y2="50.0">
        <stop offset="0" stop-color="#9B6BFF"/><stop offset="0.35" stop-color="#8B5CF6"/><stop offset="0.75" stop-color="#E08AC0" stop-opacity="0.95"/><stop offset="1" stop-color="#F6C3D3" stop-opacity="0.25"/>
      </linearGradient>
      <filter id="${id}b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.35"/></filter>
    </defs><g class="orb-spin">${blade(0)}${blade(120)}${blade(240)}</g></svg>`;
  }
  window.WR_ORB = svg;

  // Upgrade any placeholder <span class="ai-orb"> the app renders.
  function hydrate() {
    document.querySelectorAll('.ai-orb:not([data-orb])').forEach((el) => { el.setAttribute('data-orb', '1'); el.innerHTML = svg(); });
  }

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0, speed = 0, last = performance.now(), wasThinking = false, doneAt = -1e9;

  function frame(now) {
    hydrate();
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const thinking = !!document.querySelector('.msg.thinking');
    if (wasThinking && !thinking) doneAt = now;
    wasThinking = thinking;
    const focused = !!document.querySelector('.ask-bar.active, .ask-bar:focus-within, .chat-panel');
    const sinceDone = (now - doneAt) / 1000;
    const answered = sinceDone < 1.5;

    // Target speed in degrees per second; ease toward it so changes feel smooth.
    const target = reduce ? 0 : thinking ? 260 : answered ? 40 : focused ? 22 : 0;
    speed += (target - speed) * Math.min(1, dt * (thinking ? 6 : 3));
    angle = (angle + speed * dt) % 360;

    const t = now / 1000;
    let scale = 1, glow = 0;
    if (!reduce) {
      if (thinking) scale = 1 + Math.sin(t * 9) * 0.035;
      else if (answered) { const p = Math.min(1, sinceDone / 0.6); scale = 1 + Math.sin(Math.PI * p) * 0.12; glow = Math.max(0, 1 - sinceDone / 1.5); }
      else if (focused) scale = 1 + Math.sin(t * 1.8) * 0.02;
    }
    document.querySelectorAll('.ai-orb').forEach((el) => {
      const local = el.closest('.ask-bar, .chat-panel') ? 1 : 0;
      const g = el.querySelector('.orb-spin'); if (!g) return;
      // The sidebar button stays still; only the chat orbs react.
      const a = local ? angle : 0, s = local ? scale : 1, gl = local ? glow : 0;
      g.style.transform = `rotate(${a.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      el.style.filter = gl > 0 ? `drop-shadow(0 0 ${(4 * gl).toFixed(1)}px rgba(166,107,240,${(0.7 * gl).toFixed(2)}))` : '';
      el.classList.toggle('is-thinking', local && thinking);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
