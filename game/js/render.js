/* render.js — canvas renderer for "Five Inning Slugger". */
(function (root) {
  "use strict";
  const D = root.GF_DATA;

  function init(canvas) {
    const ctx = canvas.getContext("2d");
    function fit() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    fit();
    window.addEventListener("resize", fit);
    return { ctx, fit, w: () => canvas.clientWidth, h: () => canvas.clientHeight };
  }

  function text(ctx, str, x, y, size, color, align, bold) {
    ctx.font = (bold ? "bold " : "") + size + "px 'Trebuchet MS', sans-serif";
    ctx.fillStyle = color || D.colors.ink;
    ctx.textAlign = align || "center";
    ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  }

  function drawField(ctx, W, H, s) {
    const C = D.colors;
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, C.sky); g.addColorStop(0.6, "#a8d8a0"); g.addColorStop(1, C.grass);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // outfield wall
    ctx.fillStyle = "#2a6a2a"; ctx.fillRect(0, H * 0.42, W, H * 0.1);
    ctx.fillStyle = "#1f5a1f";
    for (let i = 0; i < 10; i++) ctx.fillRect(i * W / 10, H * 0.42, W / 20, H * 0.1);
    // diamond (top-down-ish)
    const cx = W / 2, py = H * 0.62; // plate area
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, py); ctx.lineTo(cx - W * 0.22, py - H * 0.18);   // 3B
    ctx.lineTo(cx - W * 0.05, py - H * 0.30);                     // 2B
    ctx.lineTo(cx + W * 0.14, py - H * 0.14);                     // 1B
    ctx.closePath(); ctx.stroke();
    // bases
    const bases = [[cx - W*0.22, py - H*0.18],[cx - W*0.05, py - H*0.30],[cx + W*0.14, py - H*0.14]];
    const team = s.half === "top" ? 0 : 1;
    bases.forEach((b, i) => {
      ctx.fillStyle = s.bases[team][i] ? "#ffd75e" : "#ffffff88";
      ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-6, -6, 12, 12); ctx.restore();
    });
    // plate
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, py, 7, 0, 7); ctx.fill();
    return { cx, py, bases };
  }

  function drawBatter(ctx, x, y, swingAnim) {
    // simple batter figure
    ctx.fillStyle = "#f0e6d2";
    ctx.beginPath(); ctx.arc(x, y - 46, 10, 0, 7); ctx.fill();
    ctx.fillStyle = "#3a6ab0"; ctx.fillRect(x - 9, y - 36, 18, 30);
    // bat
    ctx.save(); ctx.translate(x + 12, y - 34);
    ctx.rotate(swingAnim > 0 ? -1.2 + swingAnim * 2.4 : -0.5);
    ctx.fillStyle = D.colors.bat; ctx.fillRect(0, -3, 34, 6);
    ctx.restore();
  }

  function drawPitcher(ctx, x, y, t) {
    ctx.fillStyle = "#8a4a3c";
    ctx.beginPath(); ctx.arc(x, y - 30, 10, 0, 7); ctx.fill();
    ctx.fillRect(x - 9, y - 20, 18, 26);
    // ball
    const by = y - 60 + t * 60;
    ctx.fillStyle = D.colors.ball;
    ctx.beginPath(); ctx.arc(x, by, 6, 0, 7); ctx.fill();
  }

  function drawHUD(ctx, W, s) {
    const C = D.colors;
    ctx.fillStyle = "#00000066"; ctx.fillRect(0, 0, W, 40);
    const inn = "INN " + Math.min(s.inning, D.innings + 4) + (s.inning > D.innings ? "★" : "");
    const half = s.half === "top" ? "TOP (you bat)" : "BOTTOM (you field)";
    text(ctx, inn + "  " + half, 14, 20, 15, C.ink, "left", true);
    text(ctx, "YOU " + s.score[0] + "  —  " + s.score[1] + " CPU", W / 2, 20, 17, C.ink, "center", true);
    text(ctx, "outs " + s.outs[s.half === "top" ? 0 : 1] + "/3   strikes " + s.strikes, W - 14, 20, 14, C.dim, "right");
    if (s.msgT > 0 && s.msg) text(ctx, s.msg, W / 2, 60, 24, "#ffe9a0", "center", true);
  }

  function render(ctx, view, s) {
    const W = view.w(), H = view.h();
    if (s._title) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, D.colors.sky); g.addColorStop(1, D.colors.grass);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      text(ctx, "FIVE INNING SLUGGER", W / 2, H * 0.3, 72, "#fff2c8", "center", true);
      text(ctx, "Five innings to win it", W / 2, H * 0.4, 18, D.colors.dim);
      text(ctx, "5 innings vs CPU — bat, field, score runs", W / 2, H * 0.47, 18, D.colors.ink);
      text(ctx, "SPACE / click to play ball", W / 2, H * 0.62, 20, "#7ee08a", "center", true);
      text(ctx, "Batting: time SPACE as the pitch crosses the green zone",
           W / 2, H * 0.72, 14, D.colors.dim);
      text(ctx, "Fielding: SPACE when the glove marker is in the green",
           W / 2, H * 0.77, 14, D.colors.dim);
      return;
    }
    drawField(ctx, W, H, s);
    const { cx, py } = { cx: W / 2, py: H * 0.62 };

    if (s.status === "gameOver") {
      ctx.fillStyle = "#000000cc"; ctx.fillRect(0, 0, W, H);
      const youWin = s.score[0] > s.score[1];
      text(ctx, youWin ? "YOU WIN!" : s.score[0] === s.score[1] ? "TIE GAME" : "CPU WINS", W / 2, H * 0.4, 52, youWin ? "#7ee08a" : "#ff6a55", "center", true);
      text(ctx, "Final: YOU " + s.score[0] + " — " + s.score[1] + " CPU", W / 2, H * 0.52, 24, D.colors.ink);
      text(ctx, "R to play again · T for title", W / 2, H * 0.64, 16, D.colors.dim);
      return;
    }

    drawHUD(ctx, W, s);

    if (s.phase === "pitch" || s.phase === "result" || s.phase === "idle") {
      // batting view: pitcher + batter + incoming ball
      drawPitcher(ctx, cx, py - H * 0.28, s.pitch ? s.pitch.t / s.pitch.dur : 0);
      const swingAnim = s.swingT >= 0 ? Math.min(1, (s.pitch ? s.pitch.t : 0) / (s.pitch ? s.pitch.dur : 1) - s.swingT / (s.pitch ? s.pitch.dur : 1) + 0.3) : -1;
      drawBatter(ctx, cx + W * 0.02, py, Math.max(0, swingAnim));
      // timing meter
      if (s.phase === "pitch" && s.pitch) {
        const frac = s.pitch.t / s.pitch.dur;
        const mw = W * 0.4, mx = W / 2 - mw / 2, my = H * 0.86;
        ctx.fillStyle = "#00000088"; ctx.fillRect(mx - 4, my - 4, mw + 8, 20);
        ctx.fillStyle = "#3a2a4a"; ctx.fillRect(mx, my, mw, 12);
        // strike zone marker
        const zx = mx + mw * D.swing.strikeZone;
        ctx.fillStyle = "#7ee08a"; ctx.fillRect(zx - 8, my - 3, 16, 18);
        // pitch progress dot
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(mx + mw * Math.min(1, frac), my + 6, 6, 0, 7); ctx.fill();
        // swing marker
        if (s.swingT >= 0) {
          ctx.fillStyle = "#ff6a55";
          ctx.beginPath(); ctx.arc(mx + mw * (s.swingT / s.pitch.dur), my + 6, 6, 0, 7); ctx.fill();
        }
        text(ctx, s.pitch.type.label + " — SPACE to swing", W / 2, my + 30, 14, D.colors.dim);
      } else {
        text(ctx, "SPACE / click to swing", W / 2, H * 0.86, 18, D.colors.ink);
      }
    } else if (s.phase === "fieldSwing" || s.phase === "fieldWait") {
      // fielding view: ball incoming, timing bar
      drawBatter(ctx, cx - W * 0.1, py, -1);
      // ball flying in
      const t = Math.min(1, s.fieldT / (s.fieldDur || 1.5));
      const bx = W * 0.85 - t * W * 0.4, by = H * 0.2 + t * H * 0.35;
      ctx.fillStyle = D.colors.ball;
      ctx.beginPath(); ctx.arc(bx, by, 9, 0, 7); ctx.fill();
      // glove at fixed point
      ctx.fillStyle = D.colors.glove;
      ctx.beginPath(); ctx.arc(cx + W * 0.05, py - H * 0.15, 16, 0, 7); ctx.fill();
      if (s.phase === "fieldSwing") {
        const bw = W * 0.5, bx0 = W / 2 - bw / 2, by0 = H * 0.8;
        ctx.fillStyle = "#00000088"; ctx.fillRect(bx0 - 4, by0 - 4, bw + 8, 24);
        ctx.fillStyle = "#3a2a4a"; ctx.fillRect(bx0, by0, bw, 16);
        // perfect zone center
        ctx.fillStyle = "#7ee08a88"; ctx.fillRect(bx0 + bw * 0.36, by0 - 4, bw * 0.28, 24);
        // sweeping marker
        ctx.fillStyle = "#ff6a55";
        ctx.fillRect(bx0 + bw * s.fieldMarker - 4, by0 - 6, 8, 28);
        text(ctx, "SPACE to catch!", W / 2, by0 + 34, 15, D.colors.ink);
      } else {
        text(ctx, "...", W / 2, H * 0.8, 30, D.colors.dim);
      }
    } else if (s.phase === "halfEnd") {
      text(ctx, s.half === "top" ? "TOP HALF DONE" : "BOTTOM HALF DONE", W / 2, H * 0.5, 30, "#ffe9a0", "center", true);
    }
  }

  root.GF_RENDER = { init, render };
})(typeof window !== "undefined" ? window : globalThis);
