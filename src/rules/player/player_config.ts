// 主人公の動きを決める数値

export const PC = {
  run: 5.6,
  acc: 62,
  dec: 74,
  dashT: 0.17,
  dashV: 23.4,
  dashI: 0.183,
  dashC: 28,
  // stamina is counted in actions; one is allowed while anything is left. A full bar without upgrades: 5 cuts, or 4 dodges, or one exchange (combo 64 + dodge 28) and one last action.
  // A charged blow: the first cut 18, holding the stance `hold` a second, the blow 40. Let go at once it does as much harm for its breath as three cuts; who stands waiting in the stance pays for it, and when nothing is left the arm comes down. Every upgrade adds one to at least one count: 6 cuts and 5 dodges, 7 cuts, 8 cuts and 6 dodges …
  // Out of breath: 1.3 s until the next action. Away from enemies breath comes back twice as fast. A dodge at the last moment gives back what it cost, and so does most of a charged blow that breaks a guard: that is what it is for.
  sta: {
    base: 100,
    lv: 17,
    rate: 44,
    calm: 84,
    hold: 22,
    wait: 0.45,
    calmWait: 0.25,
    out: 0.9,
    floor: -20,
    perfect: 28,
    guard: 28,
  },
  light: [
    { s: 0.055, a: 0.085, r: 0.16, d: 20, c: 18, lunge: 0.55, reach: 1.85, half: 1.15, push: 6.2 },
    { s: 0.055, a: 0.085, r: 0.16, d: 20, c: 18, lunge: 0.6, reach: 1.85, half: 1.15, push: 6.2 },
    { s: 0.085, a: 0.1, r: 0.27, d: 32, c: 28, lunge: 1.0, reach: 2.05, half: 1.4, push: 10.5 },
  ],
  thrust: { s: 0.04, a: 0.12, r: 0.2, d: 27, c: 18, lunge: 1.55, reach: 2.15, half: 0.5, push: 6 },
  heavy: { s: 0.08, a: 0.12, r: 0.32, d: 38, full: 60, c: 40, lunge: 0.9, reach: 2.25, half: 1.62, push: 12 },
  // A blow that lands ends whatever you were doing. A light one: you stagger. A heavy one (it throws you `push` or further): you are on the ground and have to get up. You may roll away before you may cut.
  flinch: { t: 0.46, dash: 0.3 },
  down: { push: 8, t: 0.9, dash: 0.5 },
  blow: 1.18,
  soft: 1.25,
  deep: 2.2,
  chargeAt: 0.2,
  chargeFull: 0.55,
  shotCd: 0.26,
  shotD: 13,
  healT: 1.0,
  healAt: 0.6,
  healHp: 50,
  // the four things: a flame that lights but hardly hurts; the first instant of a dodge that turns arrows; a stolen lantern that eats life; three embers home
  wave: { d: 5, v: 15.5, life: 0.56 },
  turn: 0.075,
  mask: { drain: 3, v: 3.1 },
  ember: { n: 3, t: 1.5 },
};
