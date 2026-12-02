// Moonpetal Farm — game data: crops, seasons, weather, prices.
// All names, numbers and art in this file are original to this game.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const DAYS_PER_SEASON = 5;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', skyTop: '#8ecfeb', skyBot: '#dff3d8', hill: '#5da244', bonus: 'cloudbean' },
  { id: 'summer', name: 'Summer', color: '#e8a13a', skyTop: '#5fb2e8', skyBot: '#fdf0c0', hill: '#4d8f3a', bonus: 'sunberry' },
  { id: 'autumn', name: 'Autumn', color: '#d97b2f', skyTop: '#e8a06a', skyBot: '#f7ddba', hill: '#8a6b2f', bonus: 'moonpetal' },
  { id: 'winter', name: 'Winter', color: '#7fa8c9', skyTop: '#a9c4d6', skyBot: '#eef4f8', hill: '#6d8296', bonus: 'emberpepper' },
];

// Crops: growDays is days of good watering to mature; water is the moisture
// a plot needs (0..1) for a full day of growth; seasonBonus grows one day faster.
export const CROPS = {
  moonpetal: {
    name: 'Moonpetal', seed: 8, sell: 40, growDays: 4, water: 0.6,
    season: 'autumn', blurb: 'Glows at dusk. Slow, but worth the most.',
    sprout: '#b9f2c0', leaf: '#3f9e4d', bloom: '#c9a7ff', bloomCore: '#fff3a0',
  },
  sunberry: {
    name: 'Sunberry', seed: 5, sell: 22, growDays: 3, water: 0.4,
    season: 'summer', blurb: 'Sweet red berries. Loves the summer sun.',
    sprout: '#a8e6a1', leaf: '#2f7d33', bloom: '#ff5a4e', bloomCore: '#ffd23e',
  },
  starcarrot: {
    name: 'Starcarrot', seed: 3, sell: 12, growDays: 2, water: 0.3,
    season: 'spring', blurb: 'Quick and hardy. A steady earner.',
    sprout: '#9ede8a', leaf: '#3c8f3f', bloom: '#ff8c1a', bloomCore: '#ffe9a8',
  },
  dewmelon: {
    name: 'Dewmelon', seed: 14, sell: 60, growDays: 5, water: 0.8,
    season: 'summer', blurb: 'Huge and thirsty. The richest harvest.',
    sprout: '#a5dd9b', leaf: '#2e7d32', bloom: '#2fae8f', bloomCore: '#c8f5d0',
  },
  emberpepper: {
    name: 'Emberpepper', seed: 6, sell: 28, growDays: 3, water: 0.5,
    season: 'winter', blurb: 'Warm spice that shrugs off the cold.',
    sprout: '#b5e39a', leaf: '#357c2e', bloom: '#e63b2e', bloomCore: '#ffb03a',
  },
  cloudbean: {
    name: 'Cloudbean', seed: 7, sell: 35, growDays: 4, water: 0.5,
    season: 'spring', blurb: 'Fluffy white pods, light as cloud.',
    sprout: '#a9e6b8', leaf: '#4a9e57', bloom: '#f4f7ff', bloomCore: '#bcd6ff',
  },
};
export const CROP_IDS = Object.keys(CROPS);

// Stages: 0 seed, 1 sprout, 2 growing, 3 mature, 4 overripe.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Overripe'];

export const WEATHERS = {
  sunny: { name: 'Sunny', dry: 0.3, glyph: '☀', color: '#f2b705' },
  cloudy: { name: 'Cloudy', dry: 0.15, glyph: '☁', color: '#8fa3b0' },
  rainy: { name: 'Rainy', dry: -0.5, glyph: '☂', color: '#4a90d9' },
  snowy: { name: 'Snowy', dry: -0.1, glyph: '❄', color: '#cfe8ff' },
};

export const ROWS = 4;
export const COLS = 6;
export const START_COINS = 40;
export const ENERGY_PER_DAY = 12;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 20

export const TOOLS = {
  hand: { id: 'hand', name: 'Hand', key: '1', blurb: 'Plant, harvest, shoo pests' },
  can: { id: 'can', name: 'Watering Can', key: '2', blurb: 'Water a bed' },
  shovel: { id: 'shovel', name: 'Shovel', key: '3', blurb: 'Clear a bed' },
};
export const TOOL_IDS = ['hand', 'can', 'shovel'];
