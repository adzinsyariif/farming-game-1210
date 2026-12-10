// Sunnybrook Farm — entry point: the game loop, keyboard shortcuts, the
// day-night sleep, and the wiring between input, UI and rendering.

import { VIEW_W, VIEW_H, TOOL_ORDER, CROP_ORDER } from './config.js';
import { newGame, say } from './state.js';
import { makeInput, attachInput, consumeClick, consumePress, endFrame } from './input.js';
import { movePlayer, tickSwing } from './player.js';
import { drawWorld } from './render.js';
import { handleClick, useToolAhead, tileFromPoint } from './ui.js';
import { sleepNight, placeSprinkler } from './farm.js';
import { collectEggs, tickHens } from './animals.js';
import { collectLivestock, tickLivestock } from './livestock.js';
import { generateDailyOrders } from './orders.js';
import { ensureAudio, playSound, setMuted } from './audio.js';
import { applyShot } from './shots.js';
import { weatherForDay, merchantForDay } from './weather.js';
import { castFishing, reelFishing, tickFishing } from './fishing.js';
import { checkGoal, tickTutorial } from './goals.js';
import { saveGame, loadGame, applySave, clearSave, hasSave } from './save.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

// Screenshot staging: ?shot=cover|orders|market|animals grows a full farm.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const fresh = params.get('fresh') === '1';

// A saved farm picks up where it left off — unless a screenshot preset
// or ?fresh=1 asks for a clean Day 1 instead.
let state = newGame();
if (!shot && !fresh && hasSave()) {
  applySave(state, loadGame());
  state.weather = weatherForDay(state.day);
  state.merchant = merchantForDay(state.day);
  say(state, `Welcome back — Day ${state.day} on the farm.`);
} else {
  state.weather = weatherForDay(state.day);
  state.merchant = merchantForDay(state.day);
}
generateDailyOrders(state);
const input = makeInput();
attachInput(input, canvas);

if (shot) applyShot(state, shot);

// Playtest hook: automation reads and drives the live game through this.
window.__farm = { state, input, weatherForDay, castFishing, reelFishing, saveGame, loadGame };

let last = performance.now();
let fade = 0;

function doSleep() {
  playSound('sleep');
  fade = 1;
  setTimeout(() => {
    sleepNight(state);
    say(state, `Day ${state.day} — a fresh morning on the farm.`);
    fade = 0;
    if (state.eggsOnGround.length > 0) playSound('egg');
  }, 450);
}

// Start over on Day 1, in place, so the live game and the playtest hook
// keep pointing at the same state object.
function resetToNewGame(state) {
  clearSave();
  const freshState = newGame();
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, freshState);
  state.weather = weatherForDay(1);
  state.merchant = merchantForDay(1);
  generateDailyOrders(state);
  state.helpOpen = false;
}

function handleKeys() {
  if (consumePress(input, '1')) state.tool = 'hoe';
  if (consumePress(input, '2')) state.tool = 'plant';
  if (consumePress(input, '3')) state.tool = 'water';
  if (consumePress(input, '4')) state.tool = 'harvest';
  if (consumePress(input, '5')) {
    if (state.sprinklers > 0) { state.tool = 'sprinkler'; say(state, 'Sprinkler ready — click a tilled empty tile.'); }
    else say(state, 'No sprinkler in your pack — buy one at the market.');
  }
  if (consumePress(input, 'q')) {
    const i = CROP_ORDER.indexOf(state.seedPick);
    state.seedPick = CROP_ORDER[(i + 1) % CROP_ORDER.length];
    state.tool = 'plant';
  }
  if (consumePress(input, 'b')) {
    state.shopOpen = !state.shopOpen;
    state.ordersOpen = false;
    state.calendarOpen = false;
  }
  if (consumePress(input, 'o')) {
    state.ordersOpen = !state.ordersOpen;
    state.shopOpen = false;
    state.calendarOpen = false;
  }
  if (consumePress(input, 'c')) {
    state.calendarOpen = !state.calendarOpen;
    state.shopOpen = false;
    state.ordersOpen = false;
  }
  if (consumePress(input, 'h')) state.helpOpen = !state.helpOpen;
  if (consumePress(input, 'm')) { state.muted = !state.muted; setMuted(state.muted); }
  if (consumePress(input, 'f')) {
    if (reelFishing(state)) playSound('coin');
    else if (state.fishing.active) playSound('water');
  }
  if (consumePress(input, 'v')) {
    if (saveGame(state)) say(state, 'Farm saved.');
    else say(state, 'Could not save — this browser blocks storage.');
  }
  if (consumePress(input, 'r')) {
    // New game takes two presses: the first arms it, the second clears
    // the save and starts over on Day 1.
    if (state.newGameArmed && state.now - state.newGameArmedAt < 3000) {
      resetToNewGame(state);
      say(state, 'A brand-new farm — Day 1.');
    } else {
      state.newGameArmed = true;
      state.newGameArmedAt = state.now;
      say(state, 'Press R again to start a new game (your save will be cleared).');
    }
  }
  if (consumePress(input, 'n')) doSleep();
  if (consumePress(input, 'e')) {
    const got = collectEggs(state);
    if (got > 0) { playSound('egg'); say(state, `Collected ${got} egg${got > 1 ? 's' : ''}.`); return; }
    const produce = collectLivestock(state);
    if (produce === 'wool') { playSound('shear'); say(state, 'Sheared a sheep — +1 wool.'); return; }
    if (produce === 'milk') { playSound('milk'); say(state, 'Milked the cow — +1 milk.'); return; }
    if (Math.abs(state.player.x - 110) < 80 && Math.abs(state.player.y - 130) < 80) doSleep();
  }
  if (consumePress(input, ' ')) useToolAhead(state);
  if (consumePress(input, 'Escape')) { state.shopOpen = false; state.ordersOpen = false; state.calendarOpen = false; state.endingOpen = false; }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.now = now;
  const time = now / 1000;

  ensureAudio();
  handleKeys();
  if (state.wantSleep) { state.wantSleep = false; doSleep(); }

  // Movement.
  let dx = 0, dy = 0;
  if (input.keys.has('w') || input.keys.has('ArrowUp')) dy -= 1;
  if (input.keys.has('s') || input.keys.has('ArrowDown')) dy += 1;
  if (input.keys.has('a') || input.keys.has('ArrowLeft')) dx -= 1;
  if (input.keys.has('d') || input.keys.has('ArrowRight')) dx += 1;
  if (!state.shopOpen && !state.ordersOpen && !state.calendarOpen) movePlayer(state.player, dx, dy, dt);
  tickSwing(state.player, dt);
  tickHens(state, dt, time);
  tickLivestock(state, dt, time);
  tickFishing(state, dt);
  tickTutorial(state);
  checkGoal(state);

  // Water droplets fall and fade; coin notes float up and fade.
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt * 1.4;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) {
    f.y -= 26 * dt;
    f.life -= dt;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);

  // Clicks. A click dismisses the harvest festival first.
  const click = consumeClick(input);
  if (click) {
    if (state.endingOpen) { state.endingOpen = false; }
    else if (state.tool === 'sprinkler') {
      const hit = tileFromPoint(state, click.x, click.y);
      if (hit && placeSprinkler(state, hit.tile)) {
        state.tool = 'hoe';
        playSound('till');
      }
    } else {
      handleClick(state, click.x, click.y);
    }
  }

  // Hovered tile highlight.
  const hover = tileFromPoint(state, input.mouse.x, input.mouse.y);

  drawWorld(ctx, state, time, hover, input.mouse);

  if (fade > 0) {
    ctx.fillStyle = `rgba(20,16,40,${fade * 0.85})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff7e0';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Day ${state.day + 1}…`, VIEW_W / 2, VIEW_H / 2);
  }
  endFrame(input);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
