// Sunnybrook Farm — the calendar: days, seasons and the year, and the
// little season chart that tells the player what to plant next and which
// crop peaks at the best price while it lasts.

import { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH } from './config.js';
import { seasonOf, seasonDayOf, yearOf } from './state.js';
import { forecast, weatherLabel } from './weather.js';

export function dayLabel(day) {
  return `Day ${day} · Year ${yearOf(day)}`;
}

export function seasonLabel(day) {
  return `${seasonOf(day)} ${seasonDayOf(day)}/${SEASON_LENGTH}`;
}

export function seasonColor(season) {
  return {
    Spring: '#7ec850',
    Summer: '#f2c230',
    Autumn: '#e08a3c',
    Winter: '#7fb3d9',
  }[season] || '#7ec850';
}

// Rows for the calendar panel: each season, its days, which crops grow
// best while it lasts, and which crop peaks in price that season.
export function calendarRows(day) {
  return SEASONS.map((season) => {
    const best = CROP_ORDER.filter((id) => CROPS[id].seasons.includes(season))
      .map((id) => CROPS[id].name).join(', ');
    const peak = CROP_ORDER.filter((id) => CROPS[id].peak === season)
      .map((id) => CROPS[id].name).join(', ');
    const current = seasonOf(day) === season;
    return { season, best, peak, current, dayInSeason: current ? seasonDayOf(day) : 0 };
  });
}

// One line for the calendar's forecast: the next three mornings.
export function forecastText(day) {
  return forecast(day)
    .map((f) => `Day ${f.day}: ${weatherLabel(f.day)}`).join('  ·  ');
}
