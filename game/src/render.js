// Moonpetal Farm — all canvas drawing, plus the hit-test geometry
// input.js uses (plotRect, plotAt, seedSlotAt, toolSlotAt, buttonAt).

import {
  VIEW_W, VIEW_H, ROWS, COLS, CROPS, CROP_IDS, SEASONS, DAYS_PER_SEASON,
  WEATHERS, TOOLS, TOOL_IDS, STAGE_NAMES,
} from './config.js';
import { seasonOf, harvestValue } from './state.js';

// ---- layout (logical 1280x720 canvas) ----
export const PLOT_X0 = 70;
export const PLOT_Y0 = 112;
export const PLOT_W = 180;
export const PLOT_H = 96;
export const PLOT_GAP = 12;

const SEED_X0 = 52;
const SEED_Y0 = 584;
const SEED_W = 132;
const SEED_H = 56;
const SEED_GAP = 8;

const TOOL_X0 = 502;
const TOOL_Y0 = 584;
const TOOL_W = 88;
const TOOL_H = 88;
const TOOL_GAP = 8;

const BTN_Y = 646;
const BTN_H = 48;
const BTN_SELL = { x: 820, y: BTN_Y, w: 130, h: BTN_H };
const BTN_END = { x: 966, y: BTN_Y, w: 150, h: BTN_H };
const BTN_HELP = { x: 1132, y: BTN_Y, w: 88, h: BTN_H };

export function plotRect(row, col) {
  return {
    x: PLOT_X0 + col * (PLOT_W + PLOT_GAP),
    y: PLOT_Y0 + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAt(x, y) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = plotRect(r, c);
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return { row: r, col: c };
    }
  }
  return null;
}

export function seedSlotAt(x, y) {
  for (let i = 0; i < CROP_IDS.length; i++) {
    const sx = SEED_X0 + (i % 3) * (SEED_W + SEED_GAP);
    const sy = SEED_Y0 + Math.floor(i / 3) * (SEED_H + SEED_GAP);
    if (x >= sx && x <= sx + SEED_W && y >= sy && y <= sy + SEED_H) return CROP_IDS[i];
  }
  return null;
}

export function toolSlotAt(x, y) {
  for (let i = 0; i < TOOL_IDS.length; i++) {
    const tx = TOOL_X0 + i * (TOOL_W + TOOL_GAP);
    if (x >= tx && x <= tx + TOOL_W && y >= TOOL_Y0 && y <= TOOL_Y0 + TOOL_H) return TOOL_IDS[i];
  }
  return null;
}

export function buttonAt(x, y) {
  const hit = (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  if (hit(BTN_SELL)) return 'sell';
  if (hit(BTN_END)) return 'endday';
  if (hit(BTN_HELP)) return 'help';
  return null;
}

// ---- small drawing helpers ----
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// ---- sky, hills, weather ----
function drawSky(ctx, game, t) {
  const s = seasonOf(game.day);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, s.skyTop);
  grad.addColorStop(1, s.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // sun or moon is drawn after the top bar (drawSunMoon), so it never
  // hides behind the coins and energy readouts
  // drifting clouds (rainy weather adds darker ones)
  const w = WEATHERS[game.weather];
  ctx.fillStyle = w.id === 'rainy' ? 'rgba(120,130,150,0.85)' : 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 12 + i * 420) % 1400) - 80;
    const cy = 26 + i * 22;
    circle(ctx, cx, cy, 18);
    circle(ctx, cx + 22, cy + 4, 14);
    circle(ctx, cx - 22, cy + 5, 13);
  }
  if (w.id === 'rainy') {
    ctx.strokeStyle = 'rgba(90,140,200,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const rx = (i * 53 + 20) % VIEW_W;
      const ry = 60 + ((i * 37) % 90);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 12);
      ctx.stroke();
    }
  }
  if (w.id === 'snowy') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 30; i++) {
      const sx = (i * 97 + Math.floor(t * 20)) % VIEW_W;
      const sy = (i * 61 + Math.floor(t * 34)) % 130;
      circle(ctx, sx, 40 + sy, 2.5);
    }
  }
  // rolling hills behind the beds
  ctx.fillStyle = s.hill;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(320, 96, 640, 140);
  ctx.quadraticCurveTo(960, 178, 1280, 128);
  ctx.lineTo(1280, 200);
  ctx.lineTo(0, 200);
  ctx.closePath();
  ctx.fill();
  // wooden fence along the garden top
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(40, 168, 1200, 8);
  for (let x = 60; x < 1240; x += 90) {
    ctx.fillRect(x, 152, 10, 26);
  }
}

// ---- crops ----
function drawCrop(ctx, cx, baseY, size, type, stage) {
  const c = CROPS[type];
  if (stage === 0) {
    // just sown: three seed dots in the soil
    ctx.fillStyle = '#e8d9a0';
    circle(ctx, cx - 10, baseY - 4, 3);
    circle(ctx, cx, baseY - 2, 3);
    circle(ctx, cx + 10, baseY - 4, 3);
    return;
  }
  const wilt = stage === 4;
  const leaf = wilt ? '#8a7a3a' : c.leaf;
  const bloom = wilt ? '#b09268' : c.bloom;
  // stem
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx + (wilt ? 8 : 0), baseY - size * (stage === 1 ? 0.35 : 0.8));
  ctx.stroke();
  if (stage === 1) {
    // sprout: two small leaves
    ctx.fillStyle = c.sprout;
    ctx.beginPath();
    ctx.ellipse(cx - 8, baseY - size * 0.3, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 8, baseY - size * 0.3, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // leaves
  ctx.fillStyle = leaf;
  ctx.beginPath();
  ctx.ellipse(cx - 12, baseY - size * 0.45, 13, 6, -0.4, 0, Math.PI * 2);
  ctx.ellipse(cx + 12, baseY - size * 0.5, 13, 6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  if (stage === 2) {
    // bud
    ctx.fillStyle = c.sprout;
    circle(ctx, cx, baseY - size * 0.85, 7);
    return;
  }
  // mature / overripe bloom
  const topY = baseY - size * 0.95;
  if (type === 'dewmelon') {
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.ellipse(cx, topY + 6, 22, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.bloomCore;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, topY + 6, 15, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 'starcarrot') {
    // star of orange points above the soil
    ctx.fillStyle = bloom;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = cx + Math.cos(a) * 14;
      const py = topY + Math.sin(a) * 14;
      circle(ctx, px, py, 6);
    }
    ctx.fillStyle = c.bloomCore;
    circle(ctx, cx, topY, 7);
  } else {
    // petals around a bright core
    ctx.fillStyle = bloom;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = cx + Math.cos(a) * 12;
      const py = topY + Math.sin(a) * 12;
      ctx.beginPath();
      ctx.ellipse(px, py, 9, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = c.bloomCore;
    circle(ctx, cx, topY, 7);
    if (type === 'moonpetal') {
      ctx.fillStyle = 'rgba(201,167,255,0.35)';
      circle(ctx, cx, topY, 20);
    }
  }
  if (wilt) {
    ctx.strokeStyle = '#6b5a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 14, baseY - size * 0.4);
    ctx.lineTo(cx + 14, baseY - size * 0.6);
    ctx.stroke();
  }
}

function drawPlot(ctx, game, row, col) {
  const p = plotRect(row, col);
  const plot = game.plots[row][col];
  const s = seasonOf(game.day);
  const isCursor = game.cursor.row === row && game.cursor.col === col;
  // soil mound
  const moist = plot.moisture;
  const soil = moist > 0.6 ? '#5d3a1e' : moist > 0.3 ? '#6e4524' : '#7d5230';
  ctx.fillStyle = s.id === 'winter' ? '#cfd8de' : soil;
  rr(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(p.x + 12, p.y + (p.h / 4) * i);
    ctx.lineTo(p.x + p.w - 12, p.y + (p.h / 4) * i);
    ctx.stroke();
  }
  if (s.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    rr(ctx, p.x + 4, p.y + 4, p.w - 8, 18, 8);
    ctx.fill();
  }
  // moisture drops
  if (moist > 0.6) {
    ctx.fillStyle = '#5db8e8';
    circle(ctx, p.x + 16, p.y + 14, 4);
    circle(ctx, p.x + 30, p.y + 14, 4);
  }
  // crop
  if (plot.crop) {
    drawCrop(ctx, p.x + p.w / 2, p.y + p.h - 14, 34, plot.crop.type, plot.crop.stage);
    // stage label under the bloom for readability
    text(ctx, STAGE_NAMES[plot.crop.stage], p.x + p.w / 2, p.y + p.h - 2, 11, 'rgba(255,255,255,0.9)', 'center');
  }
  // aphids
  if (plot.pest) {
    ctx.fillStyle = '#202020';
    circle(ctx, p.x + p.w - 26, p.y + 22, 5);
    circle(ctx, p.x + p.w - 38, p.y + 30, 4);
    circle(ctx, p.x + p.w - 16, p.y + 34, 4);
    text(ctx, '!', p.x + p.w - 26, p.y + 46, 16, '#ff5340', 'center', true);
  }
  // cursor highlight
  if (isCursor) {
    ctx.strokeStyle = game.tool === 'can' ? '#4db2ff' : '#ffe14d';
    ctx.lineWidth = 4;
    rr(ctx, p.x - 3, p.y - 3, p.w + 6, p.h + 6, 16);
    ctx.stroke();
  }
}

// ---- gardener with the watering can ----
function drawGardener(ctx, game, t) {
  const cell = game.cursor;
  const p = plotRect(cell.row, cell.col);
  const gx = p.x + 30;
  const gy = p.y + p.h - 4;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(gx, gy + 26, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#4a3b2a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(gx - 6, gy + 8);
  ctx.lineTo(gx - 8, gy + 26);
  ctx.moveTo(gx + 6, gy + 8);
  ctx.lineTo(gx + 8, gy + 26);
  ctx.stroke();
  // body (apron)
  ctx.fillStyle = '#3f7d3a';
  rr(ctx, gx - 13, gy - 12, 26, 24, 8);
  ctx.fill();
  // head + straw hat
  ctx.fillStyle = '#f2c79b';
  circle(ctx, gx, gy - 20, 10);
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.ellipse(gx, gy - 26, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a92c';
  rr(ctx, gx - 8, gy - 36, 16, 9, 4);
  ctx.fill();
  // arm + watering can in hand
  const armX = gx + 14;
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gx + 10, gy - 6);
  ctx.lineTo(armX + 6, gy + 2);
  ctx.stroke();
  if (game.tool === 'can') {
    ctx.fillStyle = '#4a90d9';
    rr(ctx, armX - 2, gy - 4, 26, 18, 6);
    ctx.fill();
    ctx.strokeStyle = '#2f6db0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(armX + 24, gy + 2);
    ctx.lineTo(armX + 36, gy + 12);
    ctx.stroke();
    ctx.fillStyle = '#7cc0ff';
    circle(ctx, armX + 38, gy + 14, 3);
  } else if (game.tool === 'shovel') {
    ctx.strokeStyle = '#8a6b45';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(armX, gy - 6);
    ctx.lineTo(armX + 14, gy + 16);
    ctx.stroke();
    ctx.fillStyle = '#c8ccd2';
    ctx.beginPath();
    ctx.moveTo(armX + 14, gy + 16);
    ctx.lineTo(armX + 22, gy + 24);
    ctx.lineTo(armX + 10, gy + 26);
    ctx.closePath();
    ctx.fill();
  }
  // watering droplets
  for (const d of game.droplets) {
    ctx.fillStyle = 'rgba(110,190,255,0.9)';
    circle(ctx, d.x, d.y + d.t * d.vy, 3);
  }
}

// Small sun (or moon in winter) tucked into the top bar's right end.
function drawSunMoon(ctx, game) {
  const s = seasonOf(game.day);
  if (s.id === 'winter') {
    ctx.fillStyle = '#fff8d6';
    circle(ctx, 1245, 32, 13);
    ctx.fillStyle = '#e8dfae';
    circle(ctx, 1241, 29, 3);
    circle(ctx, 1249, 35, 2);
  } else {
    ctx.fillStyle = '#ffd94a';
    circle(ctx, 1245, 32, 13);
    ctx.fillStyle = '#ffe98a';
    circle(ctx, 1245, 32, 9);
  }
}

function drawTopBar(ctx, game) {
  ctx.fillStyle = 'rgba(20,26,18,0.82)';
  rr(ctx, 16, 8, VIEW_W - 32, 48, 12);
  ctx.fill();
  // moon mark + title
  ctx.fillStyle = '#c9a7ff';
  circle(ctx, 44, 32, 12);
  ctx.fillStyle = '#fff3a0';
  circle(ctx, 40, 29, 5);
  text(ctx, 'Moonpetal Farm', 64, 33, 24, '#ffffff', 'left', true);
  const s = seasonOf(game.day);
  const w = WEATHERS[game.weather];
  text(ctx, `Day ${game.day} / ${game.totalDays}  ·  ${s.name} (day ${s.dayInSeason}/${DAYS_PER_SEASON})`, 420, 33, 18, '#e8f2d8');
  text(ctx, `${w.glyph} ${w.name} — tomorrow: ${WEATHERS[game.forecast].name}`, 700, 33, 18, '#cfe0ff');
  // coins
  ctx.fillStyle = '#f2b705';
  circle(ctx, 1010, 32, 11);
  ctx.fillStyle = '#8a6d00';
  text(ctx, '¢', 1010, 33, 13, '#8a6d00', 'center', true);
  text(ctx, `${game.coins}`, 1028, 33, 20, '#ffd94a', 'left', true);
  // energy
  text(ctx, 'Energy', 1070, 22, 12, '#cfe0ff');
  ctx.fillStyle = '#26303a';
  rr(ctx, 1070, 30, 120, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#7ed957';
  rr(ctx, 1070, 30, Math.max(0, 120 * (game.energy / 12)), 12, 6);
  ctx.fill();
  text(ctx, `${game.energy}/12`, 1130, 50, 11, '#cfe0ff', 'center');
}

function drawCalendar(ctx, game) {
  const x0 = 70;
  const y0 = 64;
  const cellW = 46;
  const cellH = 34;
  text(ctx, 'Season', 16, y0 + 25, 13, '#ffffff', 'left', true);
  for (let si = 0; si < SEASONS.length; si++) {
    const season = SEASONS[si];
    const sx = x0 + si * (5 * cellW + 26);
    // season label above its days
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = 'bold 12px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(season.name, sx + (5 * cellW) / 2, y0 + 8);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNum = si * DAYS_PER_SEASON + d + 1;
      const cx = sx + d * cellW;
      const cy = y0 + 16;
      const isNow = dayNum === game.day;
      const isPast = dayNum < game.day;
      ctx.fillStyle = isNow ? '#ffe14d' : isPast ? 'rgba(255,255,255,0.45)' : season.color;
      rr(ctx, cx + 2, cy, cellW - 4, 18, 5);
      ctx.fill();
      ctx.fillStyle = isNow ? '#3a2f00' : '#ffffff';
      ctx.font = 'bold 11px Trebuchet MS, Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), cx + cellW / 2, cy + 9);
    }
  }
  // season bonus note, two short lines clear of the day cells
  const s = seasonOf(game.day);
  const bonus = CROPS[s.bonus];
  text(ctx, `${s.name} bonus:`, 1090, y0 + 14, 13, '#ffffff', 'left', true);
  text(ctx, `${bonus.name} grows faster`, 1090, y0 + 32, 13, '#ffd94a', 'left');
}

function drawPanels(ctx, game) {
  // ---- seeds panel ----
  ctx.fillStyle = 'rgba(20,26,18,0.82)';
  rr(ctx, 40, 556, 430, 150, 12);
  ctx.fill();
  text(ctx, 'Seeds  (click to pick · Q cycles)', 56, 574, 14, '#ffffff', 'left', true);
  for (let i = 0; i < CROP_IDS.length; i++) {
    const id = CROP_IDS[i];
    const c = CROPS[id];
    const sx = SEED_X0 + (i % 3) * (SEED_W + SEED_GAP);
    const sy = SEED_Y0 + Math.floor(i / 3) * (SEED_H + SEED_GAP);
    const picked = game.seedPick === id;
    ctx.fillStyle = picked ? '#ffe14d' : '#2c3a2c';
    rr(ctx, sx, sy, SEED_W, SEED_H, 9);
    ctx.fill();
    ctx.fillStyle = c.bloom;
    circle(ctx, sx + 16, sy + 16, 8);
    ctx.fillStyle = c.bloomCore;
    circle(ctx, sx + 16, sy + 16, 3);
    text(ctx, c.name, sx + 30, sy + 14, 13, '#ffffff', 'left', true);
    text(ctx, `x${game.seeds[id]}  ·  ${c.seed}c`, sx + 30, sy + 34, 12, picked ? '#3a2f00' : '#cfe0ff');
    if (c.season === seasonOf(game.day).id) {
      text(ctx, '★', sx + SEED_W - 14, sy + 14, 13, '#ffd94a', 'center');
    }
  }
  // ---- tools panel ----
  ctx.fillStyle = 'rgba(20,26,18,0.82)';
  rr(ctx, 490, 556, 290, 150, 12);
  ctx.fill();
  text(ctx, 'Tools  (keys 1–3)', 506, 574, 14, '#ffffff', 'left', true);
  for (let i = 0; i < TOOL_IDS.length; i++) {
    const id = TOOL_IDS[i];
    const tx = TOOL_X0 + i * (TOOL_W + TOOL_GAP);
    const active = game.tool === id;
    ctx.fillStyle = active ? '#4db2ff' : '#2c3a2c';
    rr(ctx, tx, TOOL_Y0, TOOL_W, TOOL_H, 9);
    ctx.fill();
    if (id === 'hand') {
      text(ctx, '✋', tx + TOOL_W / 2, TOOL_Y0 + 26, 26, '#ffffff', 'center');
    } else if (id === 'can') {
      ctx.fillStyle = '#ffffff';
      rr(ctx, tx + 28, TOOL_Y0 + 18, 32, 22, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx + 60, TOOL_Y0 + 26);
      ctx.lineTo(tx + 74, TOOL_Y0 + 38);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tx + 34, TOOL_Y0 + 16);
      ctx.lineTo(tx + 54, TOOL_Y0 + 40);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(tx + 54, TOOL_Y0 + 40);
      ctx.lineTo(tx + 64, TOOL_Y0 + 50);
      ctx.lineTo(tx + 48, TOOL_Y0 + 52);
      ctx.closePath();
      ctx.fill();
    }
    text(ctx, TOOLS[id].name, tx + TOOL_W / 2, TOOL_Y0 + 58, 11, '#ffffff', 'center');
    text(ctx, `[${TOOLS[id].key}]`, tx + TOOL_W / 2, TOOL_Y0 + 74, 11, active ? '#06283f' : '#9fb8c8', 'center');
  }
  // ---- harvest panel ----
  ctx.fillStyle = 'rgba(20,26,18,0.82)';
  rr(ctx, 800, 556, 440, 150, 12);
  ctx.fill();
  text(ctx, 'Harvest', 816, 574, 14, '#ffffff', 'left', true);
  text(ctx, `value: ${harvestValue(game)}c`, 1150, 574, 14, '#ffd94a', 'right', true);
  for (let i = 0; i < CROP_IDS.length; i++) {
    const id = CROP_IDS[i];
    const c = CROPS[id];
    const hx = 816 + i * 70;
    ctx.fillStyle = '#2c3a2c';
    rr(ctx, hx, 588, 62, 44, 8);
    ctx.fill();
    ctx.fillStyle = c.bloom;
    circle(ctx, hx + 12, 602, 6);
    text(ctx, `${game.harvest[id]}`, hx + 26, 602, 14, '#ffffff', 'left', true);
    text(ctx, `${c.sell}c`, hx + 31, 622, 10, '#9fb8c8', 'center');
  }
  // buttons
  const drawBtn = (b, label, bg, fg) => {
    ctx.fillStyle = bg;
    rr(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 16, fg, 'center', true);
  };
  drawBtn(BTN_SELL, `Sell (V)`, '#2f9e44', '#ffffff');
  drawBtn(BTN_END, 'End Day (E)', '#e8a13a', '#3a2f00');
  drawBtn(BTN_HELP, '? (H)', '#5b6b7a', '#ffffff');
}

function drawMessage(ctx, game) {
  if (!game.message) return;
  const alpha = Math.min(1, game.messageT * 2);
  ctx.globalAlpha = alpha;
  const w = Math.min(900, 36 + game.message.length * 7.6);
  ctx.fillStyle = 'rgba(20,26,18,0.88)';
  rr(ctx, (VIEW_W - w) / 2, 533, w, 22, 11);
  ctx.fill();
  text(ctx, game.message, VIEW_W / 2, 544, 13, '#ffffff', 'center');
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(10,16,12,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, '🌙', VIEW_W / 2, 190, 64, '#ffffff', 'center');
  text(ctx, 'Moonpetal Farm', VIEW_W / 2, 260, 54, '#ffffff', 'center', true);
  text(ctx, 'Tend your beds through four seasons. Plant, water, harvest, sell.', VIEW_W / 2, 312, 20, '#e8f2d8', 'center');
  text(ctx, 'Moonpetals glow brightest in autumn — plant ahead and they pay best.', VIEW_W / 2, 342, 18, '#cfe0ff', 'center');
  ctx.fillStyle = '#ffe14d';
  rr(ctx, VIEW_W / 2 - 190, 380, 380, 52, 12);
  ctx.fill();
  text(ctx, 'Click or press Enter to start', VIEW_W / 2, 407, 20, '#3a2f00', 'center', true);
  text(ctx, 'Mouse: click beds, seeds and tools  ·  Arrows/WASD: move  ·  Space: use tool', VIEW_W / 2, 470, 16, '#ffffff', 'center');
  text(ctx, '1/2/3 tools  ·  Q cycle seed  ·  E end day  ·  V sell  ·  H help', VIEW_W / 2, 496, 16, '#ffffff', 'center');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10,16,12,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#1d2b1d';
  rr(ctx, 340, 110, 600, 470, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffe14d';
  ctx.lineWidth = 3;
  rr(ctx, 340, 110, 600, 470, 16);
  ctx.stroke();
  text(ctx, 'How to play', 640, 150, 28, '#ffffff', 'center', true);
  const lines = [
    'Pick a seed below, then click an empty bed to plant it.',
    'Water beds with the Can — wet soil grows a full step a day.',
    'Dry soil still grows, slowly. Rain waters everything for free.',
    'Harvest when a crop is Mature (stage 4 is overripe: pick it fast).',
    'Aphids stall a bed: click them with the Hand to shoo them.',
    'Sell the harvest with V or the Sell button. Seeds cost coins.',
    'Each season favours one crop (★): it grows a day faster.',
    'End the day with E. 20 days, four seasons — then the tally.',
    '',
    'Press H or Esc to close.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 196 + i * 32, 17, '#e8f2d8', 'center'));
}

function drawDayEnd(ctx, game) {
  ctx.fillStyle = 'rgba(10,16,12,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#1d2b1d';
  rr(ctx, 390, 170, 500, 330, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffe14d';
  ctx.lineWidth = 3;
  rr(ctx, 390, 170, 500, 330, 16);
  ctx.stroke();
  const s = game.daySummary || { grown: 0, ripened: 0, pests: 0, withered: 0 };
  const season = seasonOf(game.day);
  text(ctx, `Day ${game.day - 1} done — ${season.name}, day ${season.dayInSeason}`, 640, 210, 24, '#ffffff', 'center', true);
  text(ctx, `Crops grew: ${s.grown}   ·   Newly ripe: ${s.ripened}`, 640, 268, 19, '#e8f2d8', 'center');
  text(ctx, `Aphid visits: ${s.pests}   ·   Turned overripe: ${s.withered}`, 640, 302, 19, '#e8f2d8', 'center');
  text(ctx, `Tomorrow: ${WEATHERS[game.weather].name} — ${WEATHERS[game.weather].id === 'rainy' ? 'free water!' : WEATHERS[game.weather].id === 'snowy' ? 'cold and bright' : 'mind the dry soil'}`, 640, 336, 19, '#cfe0ff', 'center');
  text(ctx, `Coins: ${game.coins}   ·   Harvest value: ${harvestValue(game)}c`, 640, 370, 19, '#ffd94a', 'center');
  ctx.fillStyle = '#ffe14d';
  rr(ctx, 520, 410, 240, 48, 12);
  ctx.fill();
  text(ctx, 'Next day (Enter)', 640, 435, 18, '#3a2f00', 'center', true);
}

function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(10,16,12,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#1d2b1d';
  rr(ctx, 340, 130, 600, 430, 16);
  ctx.fill();
  ctx.strokeStyle = '#c9a7ff';
  ctx.lineWidth = 3;
  rr(ctx, 340, 130, 600, 430, 16);
  ctx.stroke();
  text(ctx, 'The year is done!', 640, 180, 32, '#ffffff', 'center', true);
  text(ctx, 'Four seasons of Moonpetal Farm, from first seed to last frost.', 640, 222, 18, '#e8f2d8', 'center');
  text(ctx, `Crops harvested: ${game.harvested}`, 640, 290, 22, '#ffffff', 'center');
  text(ctx, `Coins earned from sales: ${game.earned}`, 640, 326, 22, '#ffffff', 'center');
  text(ctx, `Coins spent on seeds: ${game.spent}`, 640, 362, 22, '#ffffff', 'center');
  text(ctx, `Final coins: ${game.coins}`, 640, 412, 26, '#ffd94a', 'center', true);
  const verdict = game.coins >= 300 ? 'A legendary harvest!' : game.coins >= 150 ? 'A fine year in the garden.' : 'A quiet year — the soil will be kinder next time.';
  text(ctx, verdict, 640, 458, 19, '#cfe0ff', 'center');
  text(ctx, 'Press R to play again', 640, 510, 17, '#ffffff', 'center');
}

// ---- main draw ----
export function drawGame(ctx, game, t, dt) {
  // frozen scenes (screenshots) hold their message and droplets still
  if (!game.freezeFx) {
    if (game.messageT > 0) game.messageT = Math.max(0, game.messageT - dt);
    for (const d of game.droplets) d.t += dt;
    game.droplets = game.droplets.filter((d) => d.t < 0.7);
  }

  drawSky(ctx, game, t);
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) drawPlot(ctx, game, r, c);
  }
  drawGardener(ctx, game, t);
  drawTopBar(ctx, game);
  drawSunMoon(ctx, game);
  drawCalendar(ctx, game);
  drawPanels(ctx, game);
  drawMessage(ctx, game);
  if (game.screen === 'title') drawTitle(ctx, game);
  else if (game.screen === 'dayend') drawDayEnd(ctx, game);
  else if (game.screen === 'over') drawGameOver(ctx, game);
  if (game.showHelp) drawHelp(ctx);
}
