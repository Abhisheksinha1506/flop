/* game.js — shell for "Five Inning Slugger". */
(function () {
  "use strict";
  const view = GF_RENDER.init(document.getElementById("cv"));
  const ctx = view.ctx;
  let state = GF_SIM.createGame();
  let showTitle = true;

  function doSwing() {
    if (!showTitle && state.status === "playing") {
      // edge handled inside sim via input.swing; also nudge for field phase
      lastSwing = performance.now();
      pendingSwing = true;
    }
  }

  let pendingSwing = false, lastSwing = 0;
  document.addEventListener("keydown", e => {
    if (e.repeat) return;
    if (e.key === " ") { e.preventDefault(); doSwing(); }
    if (showTitle && (e.key === " " || e.key === "Enter")) { showTitle = false; state = GF_SIM.createGame(); }
    if (!showTitle && state.status === "gameOver") {
      if (e.key === "r" || e.key === "R") { state = GF_SIM.createGame(); }
      if (e.key === "t" || e.key === "T") { showTitle = true; state = GF_SIM.createGame(); }
    }
  });
  document.getElementById("cv").addEventListener("mousedown", doSwing);

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // convert pendingSwing into a one-frame input flag
    const input = { swing: pendingSwing };
    pendingSwing = false;
    if (!showTitle) GF_SIM.step(state, input, dt);
    GF_RENDER.render(ctx, view, showTitle ? titleState() : state);
    requestAnimationFrame(loop);
  }
  function titleState() {
    return { status: "playing", inning: 1, half: "top", outs: [0,0], bases: [[false,false,false],[false,false,false]],
             score: [0,0], strikes: 0, phase: "idle", pitch: null, swingT: -1, msg: "", msgT: 0,
             fieldMarker: 0.5, fieldT: 0, fieldDur: 1, aiPending: null, time: 0, pitchCount: 0, prevSwing: false,
             _title: true };
  }
  requestAnimationFrame(loop);
})();
