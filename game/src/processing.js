// Sunnybrook Farm — the preserving shed: slow money from the harvest.
// Three of one crop go into the shed's jars, and by the next morning
// they are preserves worth twice the crop each — two jars for three
// crops, so the farmer trades a day of waiting for a third more coin.
// The shed stands by the pond path; click it to start a batch from the
// harvest the farmer holds most of. Jars sell at the market like any
// other produce, and the shed's sign says what is cooking.

import { CROPS, CROP_ORDER, PRESERVE_IN, PRESERVE_OUT } from './config.js';
import { say } from './state.js';
import { addXp, XP } from './mastery.js';

// One jar of this crop's preserves, in coins: twice the raw crop price.
export function priceForJar(cropId) {
  return CROPS[cropId].sellPrice * 2;
}

// The crop the farmer holds most of, when they hold enough to preserve.
export function mostHeldHarvest(state) {
  let best = null;
  let bestN = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    if (n > bestN) { best = id; bestN = n; }
  }
  return bestN >= PRESERVE_IN ? best : null;
}

// Start a batch: three of one crop go in, two jars come out tomorrow.
// Returns the crop preserved, or null when there is nothing to preserve.
export function startPreserving(state, cropId) {
  const id = cropId || mostHeldHarvest(state);
  if (!id) {
    say(state, 'The shed needs 3 of one harvest — grow some first, then click the shed.');
    return null;
  }
  if ((state.harvest[id] || 0) < PRESERVE_IN) {
    say(state, `Need ${PRESERVE_IN} ${CROPS[id].name} to preserve — you hold ${state.harvest[id] || 0}.`);
    return null;
  }
  state.harvest[id] -= PRESERVE_IN;
  state.preserving.push({ crop: id, jars: PRESERVE_OUT, readyDay: state.day + 1 });
  addXp(state, XP.preserve);
  say(state, `Preserving ${PRESERVE_OUT} jars of ${CROPS[id].name} — ready tomorrow morning.`);
  return id;
}

// Overnight, every batch whose morning has come turns into jars in the
// pack. Called from sleepNight, so jars are waiting when the farmer wakes.
export function tickPreserving(state) {
  const ready = state.preserving.filter((b) => b.readyDay <= state.day);
  for (const batch of ready) {
    state.jars[batch.crop] = (state.jars[batch.crop] || 0) + batch.jars;
    say(state, `${batch.jars} jars of ${CROPS[batch.crop].name} preserves are ready!`);
  }
  state.preserving = state.preserving.filter((b) => b.readyDay > state.day);
}

// Sell every jar of one crop's preserves at the market.
export function sellJars(state, cropId) {
  const held = state.jars[cropId] || 0;
  if (held <= 0) { say(state, `No ${CROPS[cropId].name} preserves to sell yet.`); return 0; }
  const gain = held * priceForJar(cropId);
  state.jars[cropId] = 0;
  state.coins += gain;
  state.stats.sold += held;
  state.stats.earned += gain;
  return gain;
}

// What the shed's sign should say: what is cooking, what is ready, or
// an invitation when the shed stands idle and the farmer holds a batch.
export function shedStatusText(state) {
  const ready = CROP_ORDER.filter((id) => (state.jars[id] || 0) > 0);
  if (ready.length > 0) {
    const id = ready[0];
    return `${state.jars[id]} jars of ${CROPS[id].name} preserves ready`;
  }
  if (state.preserving.length > 0) {
    const batch = state.preserving[0];
    return `Preserving ${batch.jars} jars of ${CROPS[batch.crop].name} — ready Day ${batch.readyDay}`;
  }
  if (mostHeldHarvest(state)) return 'Preserves — click: 3 harvest in, 2 jars out tomorrow';
  return 'Preserving shed — bring 3 of one harvest';
}
