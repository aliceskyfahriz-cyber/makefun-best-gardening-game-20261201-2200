// Moonpetal Farm — game state: days, seasons, coins, energy,
// seed and harvest inventories. Pure data and small helpers; no DOM here.

import {
  COLS, ROWS, START_COINS, ENERGY_PER_DAY, TOTAL_DAYS,
  DAYS_PER_SEASON, SEASONS, CROP_IDS, CROPS,
} from './config.js';
import { makeRng } from './random.js';

export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { index: idx, ...SEASONS[idx], dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}

export function newPlot() {
  return { crop: null, moisture: 0.35, tilled: true, pest: false, overripe: 0 };
}

export function createGame(seed = 7) {
  const rng = makeRng(seed);
  const plots = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) row.push(newPlot());
    plots.push(row);
  }
  const seeds = {};
  const harvest = {};
  for (const id of CROP_IDS) {
    seeds[id] = id === 'starcarrot' ? 4 : 2;
    harvest[id] = 0;
  }
  return {
    seed,
    rng,
    day: 1,
    totalDays: TOTAL_DAYS,
    coins: START_COINS,
    energy: ENERGY_PER_DAY,
    plots,
    seeds,
    harvest,
    tool: 'hand',
    seedPick: 'moonpetal',
    cursor: { row: 1, col: 2 },
    mouse: { x: -1, y: -1, inside: false },
    weather: 'sunny',
    forecast: 'cloudy',
    message: 'Welcome to Moonpetal Farm!',
    messageT: 0,
    harvested: 0,
    earned: 0,
    spent: 0,
    screen: 'title', // title | playing | dayend | over
    showHelp: false,
    droplets: [], // transient watering animation {x, y, t}
    daySummary: null,
  };
}

export function seasonBonusActive(game, cropId) {
  return CROPS[cropId].season === seasonOf(game.day).id;
}

export function harvestValue(game) {
  let total = 0;
  for (const id of CROP_IDS) total += game.harvest[id] * CROPS[id].sell;
  return total;
}

export function seedCount(game) {
  let n = 0;
  for (const id of CROP_IDS) n += game.seeds[id];
  return n;
}

export function cropsPlanted(game) {
  let n = 0;
  for (const row of game.plots) for (const p of row) if (p.crop) n++;
  return n;
}

export function setMessage(game, text) {
  game.message = text;
  game.messageT = 1;
}

export function buySeed(game, cropId, n = 1) {
  const cost = CROPS[cropId].seed * n;
  if (game.coins < cost) return false;
  game.coins -= cost;
  game.spent += cost;
  game.seeds[cropId] += n;
  return true;
}

export function sellHarvest(game) {
  const value = harvestValue(game);
  if (value <= 0) return 0;
  for (const id of CROP_IDS) game.harvest[id] = 0;
  game.coins += value;
  game.earned += value;
  return value;
}

export function spendEnergy(game, n = 1) {
  if (game.energy < n) return false;
  game.energy -= n;
  return true;
}
