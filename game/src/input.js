// Moonpetal Farm — mouse and keyboard input.
// Maps clicks and keys to garden actions; geometry comes from render.js.

import { CROP_IDS, TOOL_IDS } from './config.js';
import { applyTool, endDay } from './world.js';
import { sellHarvest, setMessage } from './state.js';
import { plotAt, seedSlotAt, toolSlotAt, buttonAt, plotRect } from './render.js';

export function attachInput(game, canvas, onAction) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.mouse.inside = true;
    const cell = plotAt(p.x, p.y);
    if (cell) game.cursor = cell;
  });
  canvas.addEventListener('mouseleave', () => {
    game.mouse.inside = false;
  });

  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    clickAt(game, p.x, p.y);
    onAction();
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const k = event.key.toLowerCase();
    if (game.screen === 'title') {
      if (k === 'enter' || k === ' ') {
        game.screen = 'playing';
        setMessage(game, 'Plant a seed with the Hand, water it with the Can.');
      }
      return;
    }
    if (game.screen === 'dayend') {
      if (k === 'enter' || k === ' ' || k === 'e') game.screen = 'playing';
      return;
    }
    if (game.screen === 'over') {
      if (k === 'r') onAction('restart');
      return;
    }
    if (game.showHelp) {
      if (k === 'h' || k === 'escape') game.showHelp = false;
      return;
    }
    const cur = game.cursor;
    if (k === 'arrowup' || k === 'w') cur.row = Math.max(0, cur.row - 1);
    else if (k === 'arrowdown' || k === 's') cur.row = Math.min(3, cur.row + 1);
    else if (k === 'arrowleft' || k === 'a') cur.col = Math.max(0, cur.col - 1);
    else if (k === 'arrowright' || k === 'd') cur.col = Math.min(5, cur.col + 1);
    else if (k === ' ') { applyTool(game, cur.row, cur.col); afterUse(game); }
    else if (k === 'enter') { applyTool(game, cur.row, cur.col); afterUse(game); }
    else if (k === '1' || k === '2' || k === '3') game.tool = TOOL_IDS[Number(k) - 1];
    else if (k === 'q' || k === 'tab') {
      event.preventDefault();
      cycleSeed(game, 1);
    }
    else if (k === 'e') finishDay(game);
    else if (k === 'h') game.showHelp = true;
    else if (k === 'v') doSell(game);
    onAction();
  });
}

function afterUse(game) {
  if (game.tool === 'can') {
    const cell = game.cursor;
    spawnDroplets(game, cell.row, cell.col);
  }
}

export function spawnDroplets(game, row, col) {
  const { x, y, w } = plotRect(row, col);
  game.droplets = [];
  for (let i = 0; i < 14; i++) {
    game.droplets.push({
      x: x + 20 + game.rng.next() * (w - 40),
      y: y + 8 + game.rng.next() * 20,
      vy: 90 + game.rng.next() * 60,
      t: 0,
    });
  }
}

export function cycleSeed(game, dir) {
  const idx = CROP_IDS.indexOf(game.seedPick);
  game.seedPick = CROP_IDS[(idx + dir + CROP_IDS.length) % CROP_IDS.length];
  setMessage(game, `Seed picked: ${game.seedPick}.`);
}

export function finishDay(game) {
  if (game.day >= game.totalDays) {
    game.screen = 'over';
    return;
  }
  const summary = endDay(game);
  game.screen = 'dayend';
  game.daySummary = summary;
}

export function doSell(game) {
  const value = sellHarvest(game);
  if (value > 0) setMessage(game, `Sold the harvest for ${value} coins!`);
  else setMessage(game, 'Nothing to sell yet — harvest something first.');
}

export function clickAt(game, x, y) {
  if (game.screen === 'title') {
    game.screen = 'playing';
    return;
  }
  if (game.screen === 'dayend') {
    game.screen = 'playing';
    return;
  }
  if (game.screen === 'over') return;
  if (game.showHelp) {
    game.showHelp = false;
    return;
  }
  const btn = buttonAt(x, y);
  if (btn === 'sell') { doSell(game); return; }
  if (btn === 'endday') { finishDay(game); return; }
  if (btn === 'help') { game.showHelp = true; return; }
  const seed = seedSlotAt(x, y);
  if (seed) {
    game.seedPick = seed;
    game.tool = 'hand';
    return;
  }
  const tool = toolSlotAt(x, y);
  if (tool) {
    game.tool = tool;
    return;
  }
  const cell = plotAt(x, y);
  if (cell) {
    game.cursor = cell;
    applyTool(game, cell.row, cell.col);
    if (game.tool === 'can') spawnDroplets(game, cell.row, cell.col);
  }
}
