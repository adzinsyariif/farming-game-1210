// Sunnybrook Farm — the daily orders board: three townsfolk ask for
// produce every morning, and filling an order pays well above market.
// Orders are seeded by the day, so the same morning always asks the
// same thing, and a new set arrives with every sleep.

import {
  CROPS, CROP_ORDER, PRODUCE,
  ORDER_CROP_QTY, ORDER_PRODUCE_QTY, ORDER_REWARD_MULT,
} from './config.js';
import { makeRng, cropInSeason, say, floatCoins } from './state.js';
import { priceForCrop, priceForProduce } from './prices.js';
import { addXp, XP } from './mastery.js';

// The folk who order: a name and a line, picked by the order's index.
const ORDER_FOLK = [
  { name: 'Mira the Baker', line: 'for the morning buns' },
  { name: 'Old Tam', line: 'for the harvest feast' },
  { name: 'Pip the Trader', line: 'for the town market' },
];

function pickOrderItem(rng, state, day) {
  // Two in three orders ask for a crop; the rest ask for animal produce
  // the farm can actually make (eggs always, wool and milk once owned).
  const producePool = ['egg'];
  if (state.sheep.length > 0) producePool.push('wool');
  if (state.cows.length > 0) producePool.push('milk');
  if (rng() < 0.66) {
    // Prefer crops in season: the player can plausibly have grown them.
    const inSeason = CROP_ORDER.filter((id) => cropInSeason(id, day));
    const pool = inSeason.length > 0 && rng() < 0.75 ? inSeason : CROP_ORDER;
    return { kind: 'crop', id: pool[Math.floor(rng() * pool.length)] };
  }
  return { kind: 'produce', id: producePool[Math.floor(rng() * producePool.length)] };
}

export function generateDailyOrders(state) {
  const rng = makeRng(state.day * 7919 + 13);
  const orders = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    let pick = pickOrderItem(rng, state, state.day);
    let guard = 0;
    while (used.has(`${pick.kind}:${pick.id}`) && guard < 8) {
      pick = pickOrderItem(rng, state, state.day);
      guard += 1;
    }
    used.add(`${pick.kind}:${pick.id}`);
    const qty = pick.kind === 'crop'
      ? ORDER_CROP_QTY[Math.floor(rng() * ORDER_CROP_QTY.length)]
      : ORDER_PRODUCE_QTY[Math.floor(rng() * ORDER_PRODUCE_QTY.length)];
    const unit = pick.kind === 'crop'
      ? priceForCrop(pick.id, state.day)
      : priceForProduce(pick.id);
    const reward = Math.max(1, Math.round(unit * qty * ORDER_REWARD_MULT));
    const folk = ORDER_FOLK[i % ORDER_FOLK.length];
    orders.push({
      id: `day${state.day}-order${i}`,
      kind: pick.kind, item: pick.id, qty, reward, done: false,
      folk: folk.name, line: folk.line,
    });
  }
  state.orders = orders;
}

export function orderItemName(order) {
  return order.kind === 'crop' ? CROPS[order.item].name : PRODUCE[order.item].name;
}

// How many of the order's item the player holds right now.
export function orderHave(state, order) {
  if (order.kind === 'crop') return state.harvest[order.item] || 0;
  if (order.item === 'egg') return state.eggs;
  if (order.item === 'wool') return state.wool;
  return state.milk;
}

export function ordersLeft(state) {
  return state.orders.filter((o) => !o.done).length;
}

export function deliverOrder(state, orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order || order.done) return false;
  if (orderHave(state, order) < order.qty) {
    say(state, `Not enough ${orderItemName(order)} yet — the board needs ${order.qty}.`);
    return false;
  }
  if (order.kind === 'crop') state.harvest[order.item] -= order.qty;
  else if (order.item === 'egg') state.eggs -= order.qty;
  else if (order.item === 'wool') state.wool -= order.qty;
  else state.milk -= order.qty;
  state.coins += order.reward;
  state.stats.earned += order.reward;
  state.stats.ordersDone += 1;
  addXp(state, XP.order);
  order.done = true;
  floatCoins(state, 640, 300, `+${order.reward}c · ${order.folk} thanks you!`);
  say(state, `${order.folk} paid ${order.reward}c for ${order.qty} ${orderItemName(order)}.`);
  return true;
}
