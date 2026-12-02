// Moonpetal Farm — the garden itself: plots, planting, watering,
// growth, pests and weather. Pure logic; rendering lives in render.js.

import { COLS, ROWS, CROPS, WEATHERS, DAYS_PER_SEASON, SEASONS } from './config.js';
import { seasonOf, spendEnergy, setMessage } from './state.js';

// How much a plot grows in one day: full growth when wet enough,
// a little when dry. A crop in its bonus season grows one day faster.
export function growthPerDay(game, plot) {
  if (!plot.crop) return 0;
  const need = CROPS[plot.crop.type].water;
  const wet = plot.moisture >= need ? 1 : 0.25;
  const bonus = CROPS[plot.crop.type].season === seasonOf(game.day).id ? 1 : 0;
  return wet + bonus * 0.5;
}

export function plantSeed(game, row, col) {
  const plot = game.plots[row][col];
  const cropId = game.seedPick;
  if (plot.crop) return 'taken';
  if (game.seeds[cropId] <= 0) return 'noseed';
  if (!spendEnergy(game, 1)) return 'tired';
  game.seeds[cropId]--;
  plot.crop = { type: cropId, growth: 0, stage: 0 };
  plot.pest = false;
  setMessage(game, `Planted ${CROPS[cropId].name}!`);
  return 'ok';
}

export function waterPlot(game, row, col) {
  const plot = game.plots[row][col];
  if (!spendEnergy(game, 1)) return 'tired';
  plot.moisture = 1;
  setMessage(game, 'Watered! The soil drinks it up.');
  return 'ok';
}

export function harvestPlot(game, row, col) {
  const plot = game.plots[row][col];
  if (!plot.crop) return 'empty';
  if (plot.crop.stage < 3) return 'unripe';
  if (!spendEnergy(game, 1)) return 'tired';
  const type = plot.crop.type;
  const overripe = plot.crop.stage === 4;
  game.harvest[type]++;
  game.harvested++;
  game.plots[row][col] = { crop: null, moisture: plot.moisture, tilled: true, pest: false, overripe: 0 };
  setMessage(game, overripe
    ? `Harvested ${CROPS[type].name} — overripe, still tasty.`
    : `Harvested a fine ${CROPS[type].name}!`);
  return 'ok';
}

export function shooPest(game, row, col) {
  const plot = game.plots[row][col];
  if (!plot.pest) return 'nopest';
  if (!spendEnergy(game, 1)) return 'tired';
  plot.pest = false;
  setMessage(game, 'Shooed the aphids away!');
  return 'ok';
}

export function clearPlot(game, row, col) {
  const plot = game.plots[row][col];
  if (!plot.crop && !plot.pest) return 'empty';
  if (!spendEnergy(game, 1)) return 'tired';
  game.plots[row][col] = { crop: null, moisture: plot.moisture, tilled: true, pest: false, overripe: 0 };
  setMessage(game, 'Cleared the bed.');
  return 'ok';
}

// Apply the current tool to a plot. Returns a short result word.
export function applyTool(game, row, col) {
  const plot = game.plots[row][col];
  if (game.tool === 'can') return waterPlot(game, row, col);
  if (game.tool === 'shovel') return clearPlot(game, row, col);
  // hand tool: context action
  if (plot.pest) return shooPest(game, row, col);
  if (plot.crop && plot.crop.stage >= 3) return harvestPlot(game, row, col);
  if (!plot.crop) return plantSeed(game, row, col);
  setMessage(game, 'Still growing — water it and wait a day.');
  return 'growing';
}

export function rollWeather(game) {
  const season = seasonOf(game.day);
  const bag = season.id === 'winter'
    ? ['snowy', 'snowy', 'cloudy', 'sunny']
    : ['sunny', 'sunny', 'cloudy', 'rainy'];
  return game.rng.pick(bag);
}

// Advance one day: dry/wet the soil, grow crops, invite pests.
export function endDay(game) {
  const summary = { grown: 0, ripened: 0, pests: 0, withered: 0 };
  const weather = game.weather;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const plot = game.plots[r][c];
      // weather dries or wets the soil
      plot.moisture = Math.max(0, Math.min(1, plot.moisture - WEATHERS[weather].dry));
      if (!plot.crop) continue;
      if (plot.pest) continue; // aphids stall growth
      if (plot.crop.stage === 4) continue; // overripe stays overripe
      const before = plot.crop.stage;
      plot.crop.growth += growthPerDay(game, plot);
      const need = CROPS[plot.crop.type].growDays;
      const stage = Math.min(3, Math.floor((plot.crop.growth / need) * 4));
      plot.crop.stage = stage;
      if (stage > before) summary.grown++;
      if (stage === 3 && before < 3) summary.ripened++;
      if (stage === 3) {
        plot.overripe = (plot.overripe || 0) + 1;
        if (plot.overripe >= 3 && plot.crop.stage !== 4) {
          plot.crop.stage = 4;
          summary.withered++;
        }
      }
    }
  }
  // aphids visit a few planted beds overnight
  const planted = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (game.plots[r][c].crop && !game.plots[r][c].pest) planted.push([r, c]);
    }
  }
  const visits = game.rng.int(0, 3);
  for (let i = 0; i < visits && planted.length > 0; i++) {
    const [r, c] = planted.splice(game.rng.int(0, planted.length), 1)[0];
    game.plots[r][c].pest = true;
    summary.pests++;
  }
  game.day++;
  game.energy = 12;
  game.weather = game.forecast;
  game.forecast = rollWeather(game);
  game.daySummary = summary;
  return summary;
}

export function seasonName(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))].name;
}
