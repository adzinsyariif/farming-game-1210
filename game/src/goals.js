// Sunnybrook Farm — the Year 1 goal and the day-1 tutorial: the two
// pieces of guidance that turn the farm from a sandbox into a game with
// a finish line. Earn 2,000c before the end of Year 1 (Day 40) and the
// farm holds a little harvest festival for you; the tutorial walks a new
// farmer through till, plant, water, sleep and harvest, one real job at
// a time, and then gets out of the way for good.

import { GOAL_TARGET, GOAL_DEADLINE_DAY, GOAL_MILESTONES, TUTORIAL_STEPS } from './config.js';
import { say } from './state.js';

export function goalProgress(state) {
  return state.stats.earned || 0;
}

// How far along the goal is, from 0 to 1, for the HUD chip's bar.
export function goalPercent(state) {
  return Math.min(1, goalProgress(state) / GOAL_TARGET);
}

export function goalDone(state) {
  return goalProgress(state) >= GOAL_TARGET;
}

export function goalDaysLeft(state) {
  return Math.max(0, GOAL_DEADLINE_DAY - state.day + 1);
}

// Milestone toasts at a quarter, half and three quarters of the goal,
// then the harvest festival the moment the goal is reached.
export function checkGoal(state) {
  const earned = goalProgress(state);
  for (const mark of GOAL_MILESTONES) {
    if (earned >= mark && !(state.goalMilestones || []).includes(mark)) {
      state.goalMilestones = [...(state.goalMilestones || []), mark];
      say(state, `Goal milestone: ${mark}c of ${GOAL_TARGET}c earned!`);
    }
  }
  if (earned >= GOAL_TARGET && !state.goalComplete) {
    state.goalComplete = true;
    state.endingOpen = true;
  }
}

// The day-1 tutorial: five small steps, each one waiting for the player
// to actually do the thing. It starts on Day 1 and stays until the last
// step is done, however many mornings that takes.
export function tutorialActive(state) {
  return !state.tutorialDone;
}

export function tutorialStepText(state) {
  return TUTORIAL_STEPS[Math.min(state.tutorialStep || 0, TUTORIAL_STEPS.length - 1)];
}

export function tickTutorial(state) {
  if (!tutorialActive(state)) return;
  const step = state.tutorialStep || 0;
  const anyTilled = state.soil.some((t) => t.tilled) || state.north.some((t) => t.tilled);
  if (step === 0 && anyTilled) state.tutorialStep = 1;
  else if (step === 1 && (state.stats.planted || 0) > 0) state.tutorialStep = 2;
  else if (step === 2 && (state.stats.watered || 0) > 0) state.tutorialStep = 3;
  else if (step === 3 && state.day > 1) state.tutorialStep = 4;
  else if (step === 4 && (state.stats.harvested || 0) > 0) {
    state.tutorialStep = 5;
    state.tutorialDone = true;
    say(state, 'Tutorial done — the farm is yours now. Good luck, farmer!');
  }
}
