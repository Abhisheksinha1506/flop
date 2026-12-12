/*
   Arcade baseball: pitch/swing timing, bases/outs/innings, AI at-bats
   with a fielding timing challenge. No DOM. */
(function (root) {
  "use strict";
  const D = root.GF_DATA;
  const INNINGS = D.innings;

  function createGame() {
    return {
      status: "playing",           // playing | gameOver
      inning: 1, half: "top",      // top = player bats, bottom = player fields
      outs: [0, 0],                // outs[0] = top half (player batting), outs[1] = bottom
      bases: [[false,false,false],[false,false,false]], // [team][1B,2B,3B]
      score: [0, 0],               // [player, cpu]
      strikes: 0,
      phase: "idle",               // idle|pitch|result|fieldWait|fieldSwing|halfEnd
      pitch: null,                 // {type,dur,t,breakX,speedMul}
      swingT: -1,                  // pitch-time of swing, -1 = none
      lastResult: null,
      fieldT: 0, fieldMarker: 0.5, fieldDur: 1.4,
      aiPending: null,             // {kind:'hr'|'hit'|'out'}
      msg: "", msgT: 0,
      time: 0, pitchCount: 0,
      prevSwing: false
    };
  }

  function say(s, m, t) { s.msg = m; s.msgT = t || 1.5; }

  function newPitch(s) {
    const types = D.pitch.types;
    const total = types.reduce((a, t) => a + t.w, 0);
    let r = Math.random() * total, pick = types[0];
    for (const t of types) { r -= t.w; if (r <= 0) { pick = t; break; } }
    const dur = (D.pitch.speedMin + Math.random() * (D.pitch.speedMax - D.pitch.speedMin)) / pick.speedMul;
    s.pitch = { type: pick, dur, t: 0 };
    s.swingT = -1;
    s.phase = "pitch";
    s.pitchCount++;
  }

  function batterTeam(s) { return s.half === "top" ? 0 : 1; }
  function fieldingTeam(s) { return s.half === "top" ? 1 : 0; }

  /* Standard base advancement. adv: 1=single 2=double 3=triple 4=HR.
     Returns runs scored; mutates s.bases[team] and s.score[team]. */
  function advanceRuns(s, team, adv) {
    const B = s.bases[team];
    const nb = [false, false, false];
    let runs = 0;
    if (adv >= 4) runs++; else nb[adv - 1] = true;         // batter
    if (B[2]) { if (adv >= 1) runs++; else nb[2] = true; } // runner on 3rd scores on any hit
    if (B[1]) { if (adv >= 2) runs++; else nb[adv === 1 ? 2 : 1] = true; }
    if (B[0]) { if (adv >= 3) runs++; else nb[adv === 2 ? 2 : adv === 1 ? 1 : 0] = true; }
    s.bases[team] = nb;
    s.score[team] += runs;
    return runs;
  }

  function hitAdvFor(quality) {
    const r = Math.random();
    if (quality === "perfect") return r < 0.45 ? 4 : r < 0.75 ? 3 : r < 0.92 ? 2 : 1;
    if (quality === "good")    return r < 0.10 ? 3 : r < 0.45 ? 2 : 1;
    return r < 0.6 ? 0 : 1; // weak contact: out or bloop single
  }

  function resolveContact(s, quality) {
    const team = batterTeam(s);
    const oi = s.half === "top" ? 0 : 1;
    s.lastResult = { quality };
    if (quality === "foul") {
      s.strikes++;
      if (s.strikes >= 3) { batterOut(s, "FOUL-OUT"); return; }
      say(s, "FOUL — strike " + s.strikes, 1.1);
      s.phase = "result"; s.resultT = 1.1; return;
    }
    if (quality === "whiff" || quality === "late" || quality === "early") {
      // whiff = strike; late/early count as weak swings resolved below
      if (quality === "whiff") {
        s.strikes++;
        if (s.strikes >= 3) { batterOut(s, "STRIKEOUT"); return; }
        say(s, "SWING AND A MISS — strike " + s.strikes, 1.1);
        s.phase = "result"; s.resultT = 1.1; return;
      }
    }
    const adv = hitAdvFor(quality);
    if (adv === 0) { batterOut(s, quality === "perfect" || quality === "good" ? "ROUTINE GROUNDOUT" : "WEAK GROUNDOUT"); return; }
    const runs = advanceRuns(s, team, adv);
    const names = { 1: "SINGLE", 2: "DOUBLE", 3: "TRIPLE", 4: "HOME RUN" };
    say(s, names[adv] + "!" + (runs ? "  " + runs + " run" + (runs > 1 ? "s" : "") : ""), 1.6);
    s.phase = "result"; s.resultT = 1.6;
  }

  function batterOut(s, label) {
    const oi = s.half === "top" ? 0 : 1;
    s.outs[oi]++;
    s.strikes = 0;
    say(s, label + " — out " + s.outs[oi] + "/3", 1.2);
    s.phase = "result"; s.resultT = 1.2;
    checkHalfEnd(s);
  }

  function checkHalfEnd(s) {
    const oi = s.half === "top" ? 0 : 1;
    if (s.outs[oi] >= 3) {
      // runners left on base do not score (simplified arcade rule)
      s.bases[batterTeam(s)] = [false, false, false];
      s.phase = "halfEnd"; s.halfEndT = 1.6;
      say(s, s.half === "top" ? "TOP HALF DONE" : "BOTTOM HALF DONE", 1.6);
    }
  }

  function nextHalf(s) {
    if (s.half === "top") {
      s.half = "bottom";
      s.outs[1] = 0;
    } else {
      s.half = "top";
      s.inning++;
      s.outs = [0, 0];
      if (s.inning > INNINGS && s.score[0] !== s.score[1]) { s.status = "gameOver"; return; }
      if (s.inning > INNINGS + 4) { s.status = "gameOver"; return; }
      if (s.extra) say(s, "EXTRA INNINGS", 1.6);
      s.extra = s.inning > INNINGS;
    }
    s.bases = [[false,false,false],[false,false,false]];
    s.strikes = 0;
    s.phase = "idle";
  }

  function aiAtBat(s) {
    if (Math.random() > D.fielding.aiHitChance) {
      s.aiPending = { kind: "out" };
      s.phase = "fieldWait"; s.fieldT = 0.9;
      say(s, "CPU at bat — pitch incoming...", 1.0);
      return;
    }
    const hr = Math.random() < D.fielding.aiHomeRun;
    s.aiPending = { kind: hr ? "hr" : "hit" };
    s.phase = "fieldSwing";
    s.fieldT = 0;
    s.fieldMarker = 0.1 + Math.random() * 0.8;
    s.fieldDur = 1.5;
    say(s, hr ? "DEEP DRIVE — CAN YOU CUT IT OFF?" : "BALL IN PLAY — TIME YOUR GLOVE!", 1.5);
  }

  function resolveField(s) {
    const p = s.aiPending;
    const oi = 1; // CPU batting = bottom half
    if (!p) { s.phase = "idle"; return; }
    if (p.kind === "out") {
      s.outs[oi]++;
      say(s, "CPU STRIKEOUT — out " + s.outs[oi] + "/3", 1.3);
      s.phase = "result"; s.resultT = 1.3; s.aiPending = null;
      checkCpuHalfEnd(s);
      return;
    }
    if (p.kind === "hr") {
      const runs = 1 + Math.floor(Math.random() * 3);
      s.score[1] += runs;
      say(s, "IT'S GONE — CPU " + runs + " RUN" + (runs > 1 ? "S" : "") + "!", 1.8);
      s.phase = "result"; s.resultT = 1.8; s.aiPending = null;
      return;
    }
    // 'hit': player timed the pickup — marker position decides
    const m = s.fieldMarker; // 0..1 sweep position at swing
    const d = Math.abs(m - 0.5);
    const perfectR = 0.09, goodR = 0.18;
    if (d <= perfectR) {
      s.outs[oi]++;
      say(s, "SNAGGED IT — OUT! " + s.outs[oi] + "/3", 1.4);
      s.phase = "result"; s.resultT = 1.4; s.aiPending = null;
      checkCpuHalfEnd(s);
    } else if (d <= goodR) {
      const runs = Math.random() < 0.35 ? 1 : 0;
      s.score[1] += runs;
      say(s, "FIELDING ERROR — CPU reaches on" + (runs ? " and scores!" : "."), 1.5);
      s.phase = "result"; s.resultT = 1.5; s.aiPending = null;
    } else {
      // missed entirely: runners score generously
      const runs = 1 + (Math.random() < 0.5 ? 1 : 0);
      s.score[1] += runs;
      say(s, "DROPPED IT — CPU " + runs + " RUN" + (runs > 1 ? "S" : "") + "!", 1.5);
      s.phase = "result"; s.resultT = 1.5; s.aiPending = null;
    }
  }

  function checkCpuHalfEnd(s) {
    if (s.outs[1] >= 3) {
      s.phase = "halfEnd"; s.halfEndT = 1.6;
      say(s, "BOTTOM HALF DONE", 1.6);
    }
  }

  function step(s, input, dt) {
    if (s.status !== "playing") return;
    s.time += dt;
    if (s.msgT > 0) s.msgT -= dt;

    const swingEdge = !!(input.swing) && !s.prevSwing;
    s.prevSwing = !!input.swing;

    if (s.phase === "result" || s.phase === "halfEnd") {
      if (s.phase === "result") {
        s.resultT -= dt;
        if (s.resultT <= 0) { s.phase = "idle"; s.lastResult = null; }
      } else {
        s.halfEndT -= dt;
        if (s.halfEndT <= 0) nextHalf(s);
      }
      return;
    }
    if (s.phase === "idle") {
      if (s.half === "top") newPitch(s);
      else aiAtBat(s);
      return;
    }
    if (s.phase === "pitch") {
      if (swingEdge && s.swingT < 0) s.swingT = s.pitch.t;
      s.pitch.t += dt;
      if (s.pitch.t / s.pitch.dur >= D.swing.strikeZone) {
        if (s.swingT >= 0) {
          const off = Math.abs(s.swingT / s.pitch.dur - D.swing.strikeZone);
          const q = off <= D.swing.windowPerfect ? "perfect"
                  : off <= D.swing.windowGood ? "good"
                  : off <= D.swing.windowFoul ? (Math.random() < 0.5 ? "foul" : "late")
                  : "whiff";
          resolveContact(s, q);
        } else {
          s.strikes++;
          if (s.strikes >= 3) { batterOut(s, "STRIKEOUT"); s.strikes = 0; }
          else { say(s, "CALLED STRIKE " + s.strikes, 1.0); s.phase = "result"; s.resultT = 1.0; }
        }
      }
      return;
    }
    if (s.phase === "fieldWait") {
      // waiting for aiPending 'out' strikeout timer set by aiAtBat (fieldT counts down there)
      if (s.aiPending && s.aiPending.kind === "out") {
        s.fieldT -= dt;
        if (s.fieldT <= 0) resolveField(s);
      } else {
        s.phase = "idle";
      }
      return;
    }
    if (s.phase === "fieldSwing") {
      s.fieldT += dt;
      const ph = (s.fieldT / s.fieldDur) % 1;
      s.fieldMarker = ph < 0.5 ? ph * 2 : 2 - ph * 2;
      if (swingEdge || s.fieldT >= s.fieldDur) resolveField(s);
      return;
    }
  }

  const API = { createGame, step, INNINGS };
  root.GF_SIM = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
