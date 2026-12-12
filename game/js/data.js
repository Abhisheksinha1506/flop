/*
   tail skeletons, create_players/select_map/select_quest/game_mode
   menus, 1P/2P strings, keyboard layout, Primary.brres model bundle. */
(function (root) {
  "use strict";

  const DATA = {
    title: "Five Inning Slugger",
    subtitle: "Five innings to win it",
    innings: 5,
    players: [
      { id: "you",  name: "YOU",  isAI: false },
      { id: "cpu",  name: "CPU",  isAI: true,  skill: 0.55 }
    ],
    pitch: {
      speedMin: 0.55, speedMax: 0.85,   // seconds ball takes to reach plate
      types: [
        { id: "fastball", w: 0.5,  breakX: 0,    speedMul: 1.0,  label: "FB" },
        { id: "curve",    w: 0.3,  breakX: 0.18, speedMul: 0.9,  label: "CB" },
        { id: "changeup", w: 0.2,  breakX: -0.1, speedMul: 0.72, label: "CH" }
      ]
    },
    swing: {
      windowPerfect: 0.055, windowGood: 0.11, windowFoul: 0.17,
      // timing offset from ideal contact moment (fraction of pitch time)
      strikeZone: 0.86 // fraction of pitch flight where ball is hittable
    },
    contact: {
      perfect: { power: 1.0,  label: "PERFECT!" },
      good:    { power: 0.72, label: "solid" },
      late:    { power: 0.5,  label: "late" },
      early:   { power: 0.35, label: "early" },
      foul:    { power: 0.2,  label: "foul" },
      whiff:   { power: 0,    label: "whiff" }
    },
    fielding: {
      // AI batting result -> player fields: timing bar challenge
      window: 0.16,          // seconds for perfect pickup
      good: 0.3,
      aiHitChance: 0.42,     // chance AI puts ball in play per PA
      aiHomeRun: 0.10        // of hits, fraction are HRs
    },
    bases: { count: 3 },
    colors: {
      sky: "#7ec8e8", grass: "#3f8a3c", dirt: "#a8763c",
      ink: "#f0e6d2", dim: "#9a8fb0", good: "#7ee08a", bad: "#ff6a55",
      ball: "#fff2c8", bat: "#c8a23c", glove: "#8a5a2e"
    }
  };

  root.GF_DATA = DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
})(typeof window !== "undefined" ? window : globalThis);
