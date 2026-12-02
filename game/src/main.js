// Moonpetal Farm — boot, game loop, and a headless self-test hook.
// ?shot=<name>&seed=<n> renders a fixed scene for screenshots.
// ?selftest=1 runs logic assertions and prints them into #selftest.

import { createGame } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { buildShot } from './shots.js';
import { CROPS, CROP_IDS } from './config.js';
import { plantSeed, waterPlot, harvestPlot, endDay, applyTool } from './world.js';
import { sellHarvest, seasonOf, buySeed } from './state.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let game;
const shot = params.get('shot');
if (shot) {
  game = buildShot(shot, seed);
} else {
  game = createGame(seed);
}

attachInput(game, canvas, (action) => {
  if (action === 'restart') {
    game = createGame(seed);
    attachInput(game, canvas, () => {});
  }
});

function describeState() {
  const s = seasonOf(game.day);
  return `Day ${game.day} of ${game.totalDays}, ${s.name}, ${game.weather}, ${game.coins} coins`;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  drawGame(ctx, game, t, dt);
  if (game.screen === 'playing') {
    statusEl.textContent = describeState();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- headless self-test: ?selftest=1 ----
// Exercises the pure logic in the real browser and reports PASS/FAIL lines.
if (params.get('selftest') === '1') {
  const lines = [];
  const check = (name, ok) => lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  try {
    const g = createGame(7);
    check('starts day 1 spring with 40 coins', g.day === 1 && seasonOf(g.day).id === 'spring' && g.coins === 40);
    check('starts with seeds', g.seeds.starcarrot === 4 && g.seeds.moonpetal === 2);
    g.seedPick = 'starcarrot';
    check('plant consumes a seed', plantSeed(g, 0, 0) === 'ok' && g.seeds.starcarrot === 3 && g.plots[0][0].crop.type === 'starcarrot');
    check('plant on taken bed refused', plantSeed(g, 0, 0) === 'taken');
    check('water sets moisture to 1', waterPlot(g, 0, 0) === 'ok' && g.plots[0][0].moisture === 1);
    check('unripe harvest refused', harvestPlot(g, 0, 0) === 'unripe');
    const s1 = endDay(g);
    check('day advances and crop grows', g.day === 2 && g.plots[0][0].crop.stage >= 1 && typeof s1.grown === 'number');
    // force a mature crop, then harvest and sell it
    g.plots[0][0].crop.stage = 3;
    check('harvest banks the crop', harvestPlot(g, 0, 0) === 'ok' && g.harvest.starcarrot === 1 && !g.plots[0][0].crop);
    const coinsBefore = g.coins;
    const got = sellHarvest(g);
    check('sell pays the crop value', got === CROPS.starcarrot.sell && g.coins === coinsBefore + got);
    // season math: day 6 is summer, day 11 autumn, day 16 winter
    const g2 = createGame(7);
    g2.day = 6;
    check('day 6 is summer', seasonOf(g2.day).id === 'summer');
    g2.day = 11;
    check('day 11 is autumn', seasonOf(g2.day).id === 'autumn');
    g2.day = 16;
    check('day 16 is winter', seasonOf(g2.day).id === 'winter');
    // tools: hand plants, can waters, shovel clears
    const g3 = createGame(7);
    g3.tool = 'hand';
    g3.seedPick = 'moonpetal';
    check('hand plants', applyTool(g3, 1, 1) === 'ok');
    g3.tool = 'can';
    check('can waters', applyTool(g3, 1, 1) === 'ok' && g3.plots[1][1].moisture === 1);
    g3.tool = 'shovel';
    check('shovel clears', applyTool(g3, 1, 1) === 'ok' && !g3.plots[1][1].crop);
    // energy runs out eventually
    const g4 = createGame(7);
    g4.energy = 0;
    check('no energy blocks planting', plantSeed(g4, 0, 0) === 'tired');
    // pests stall growth
    const g5 = createGame(7);
    g5.seedPick = 'starcarrot';
    plantSeed(g5, 0, 0);
    g5.plots[0][0].pest = true;
    const stageBefore = g5.plots[0][0].crop.stage;
    endDay(g5);
    check('aphids stall growth', g5.plots[0][0].crop.stage === stageBefore);
    // buying seeds costs coins and adds seeds
    const g6 = createGame(7);
    const coins6 = g6.coins;
    const seeds6 = g6.seeds.dewmelon;
    check('seed purchase moves coins to seeds',
      buySeed(g6, 'dewmelon', 1) === true
      && g6.coins === coins6 - CROPS.dewmelon.seed
      && g6.seeds.dewmelon === seeds6 + 1);
    // full 20-day run never crashes and reaches the end
    const g7 = createGame(11);
    let ok = true;
    try {
      for (let d = 0; d < 19; d++) endDay(g7);
    } catch {
      ok = false;
    }
    check('20-day run completes', ok && g7.day === 20);
    check('every crop id has a price and a season', CROP_IDS.every((id) => CROPS[id].sell > 0 && CROPS[id].season));
    const passed = lines.filter((l) => l.startsWith('PASS')).length;
    lines.push(`RESULT ${passed}/${lines.length} passed`);
    document.title = `selftest ${passed}/${lines.length}`;
  } catch (err) {
    lines.push(`FAIL exception: ${err.message}`);
    lines.push(`RESULT 0/${lines.length} passed`);
    document.title = 'selftest ERROR';
  }
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = lines.join('\n');
  document.body.appendChild(pre);
}
