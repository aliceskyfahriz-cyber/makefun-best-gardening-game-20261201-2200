// Moonpetal Farm — deterministic screenshot scenes.
// Each shot builds a fixed garden state (seeded) so the screenshots are
// real renders of the game, reproducible from ?shot=<name>&seed=<n>.

import { CROPS } from './config.js';
import { createGame } from './state.js';

function setCrop(game, row, col, type, stage, moisture = 0.8, pest = false) {
  const need = CROPS[type].growDays;
  const growth = stage === 0 ? 0 : stage >= 3 ? need : (stage + 0.5) * (need / 4);
  game.plots[row][col] = {
    crop: { type, growth, stage },
    moisture,
    tilled: true,
    pest,
    overripe: stage === 4 ? 3 : 0,
  };
}

function setSeeds(game, counts) {
  for (const [id, n] of Object.entries(counts)) game.seeds[id] = n;
}

function setHarvest(game, counts) {
  for (const [id, n] of Object.entries(counts)) game.harvest[id] = n;
}

function freezeDroplets(game, row, col) {
  // fixed droplets mid-fall over one bed, frozen for the screenshot
  const drops = [];
  for (let i = 0; i < 12; i++) {
    drops.push({
      x: 110 + col * 192 + 24 + i * 12,
      y: 150 + row * 108 + (i % 3) * 10,
      vy: 0,
      t: 0.3,
    });
  }
  game.droplets = drops;
  game.freezeFx = true;
}

export function applyShot(game, name) {
  game.freezeFx = true;
  game.messageT = 1;
  if (name === 'start') {
    game.screen = 'title';
    game.day = 1;
    game.weather = 'sunny';
    game.tool = 'hand';
    game.cursor = { row: 1, col: 2 };
    game.message = 'Welcome to Moonpetal Farm!';
    return game;
  }

  game.screen = 'playing';
  if (name === 'garden') {
    // cover: summer, beds at every stage, can in hand, droplets falling
    game.day = 8;
    game.weather = 'sunny';
    game.forecast = 'cloudy';
    game.coins = 128;
    game.energy = 8;
    game.tool = 'can';
    game.cursor = { row: 0, col: 0 };
    setSeeds(game, { moonpetal: 3, sunberry: 5, starcarrot: 6, dewmelon: 2, emberpepper: 4, cloudbean: 3 });
    setHarvest(game, { moonpetal: 2, sunberry: 3, starcarrot: 4, dewmelon: 0, emberpepper: 1, cloudbean: 2 });
    const grid = [
      ['moonpetal', 'sunberry', 'starcarrot', 'dewmelon', 'emberpepper', 'cloudbean'],
      ['starcarrot', 'moonpetal', 'sunberry', 'cloudbean', 'dewmelon', 'emberpepper'],
      ['dewmelon', 'cloudbean', 'moonpetal', 'sunberry', 'starcarrot', 'emberpepper'],
      ['sunberry', 'emberpepper', 'moonpetal', 'starcarrot', 'cloudbean', 'dewmelon'],
    ];
    const stages = [
      [3, 2, 3, 1, 2, 3],
      [1, 2, 3, 1, 2, 3],
      [3, 2, 1, 1, 2, 1],
      [2, 2, 3, 3, 3, 1],
    ];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        setCrop(game, r, c, grid[r][c], stages[r][c], 0.55 + ((r + c) % 3) * 0.2, r === 1 && c === 5);
      }
    }
    freezeDroplets(game, 0, 0);
    game.message = 'Watered! The soil drinks it up.';
    return game;
  }

  if (name === 'harvest') {
    // autumn: ripe moonpetals glowing, full harvest baskets
    game.day = 13;
    game.weather = 'cloudy';
    game.forecast = 'rainy';
    game.coins = 214;
    game.energy = 6;
    game.tool = 'hand';
    game.cursor = { row: 0, col: 1 };
    setSeeds(game, { moonpetal: 1, sunberry: 2, starcarrot: 3, dewmelon: 0, emberpepper: 2, cloudbean: 1 });
    setHarvest(game, { moonpetal: 6, sunberry: 4, starcarrot: 8, dewmelon: 1, emberpepper: 5, cloudbean: 3 });
    const grid = [
      ['moonpetal', 'moonpetal', 'emberpepper', 'sunberry', 'moonpetal', 'starcarrot'],
      ['emberpepper', 'moonpetal', 'sunberry', 'moonpetal', 'starcarrot', 'moonpetal'],
      ['sunberry', 'moonpetal', 'emberpepper', 'starcarrot', 'moonpetal', 'sunberry'],
      ['moonpetal', 'starcarrot', 'moonpetal', 'emberpepper', 'sunberry', 'moonpetal'],
    ];
    const stages = [
      [3, 3, 3, 2, 3, 4],
      [3, 2, 3, 3, 3, 3],
      [2, 3, 3, 3, 2, 3],
      [3, 3, 3, 3, 3, 2],
    ];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) setCrop(game, r, c, grid[r][c], stages[r][c], 0.5);
    }
    game.message = 'Harvested a fine Moonpetal!';
    return game;
  }

  if (name === 'seasons') {
    // winter: snow-dusted beds, the year calendar on screen
    game.day = 17;
    game.weather = 'snowy';
    game.forecast = 'cloudy';
    game.coins = 268;
    game.energy = 10;
    game.tool = 'can';
    game.cursor = { row: 2, col: 1 };
    setSeeds(game, { moonpetal: 2, sunberry: 0, starcarrot: 4, dewmelon: 0, emberpepper: 3, cloudbean: 2 });
    setHarvest(game, { moonpetal: 9, sunberry: 7, starcarrot: 12, dewmelon: 2, emberpepper: 8, cloudbean: 6 });
    setCrop(game, 0, 1, 'emberpepper', 3, 0.4);
    setCrop(game, 0, 4, 'cloudbean', 2, 0.4);
    setCrop(game, 1, 2, 'emberpepper', 3, 0.5);
    setCrop(game, 1, 3, 'moonpetal', 1, 0.3);
    setCrop(game, 2, 1, 'emberpepper', 3, 0.5);
    setCrop(game, 2, 4, 'cloudbean', 2, 0.4);
    setCrop(game, 3, 0, 'starcarrot', 2, 0.4);
    setCrop(game, 3, 5, 'emberpepper', 1, 0.3);
    game.message = 'Winter keeps the garden quiet.';
    return game;
  }

  return game;
}

export function buildShot(name, seed = 7) {
  const game = createGame(seed);
  return applyShot(game, name);
}
