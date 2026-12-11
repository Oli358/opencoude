// The resting-dot behaviour of the Windows fork: hover for one second opens,
// a click opens at once, and closing always goes back to the dot (hidden).
import { afterEach, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { IslandStateMachine } from "../src/island/fsm.ts";

let fsm;

beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout"] });
  fsm = new IslandStateMachine();
});

afterEach(() => mock.timers.reset());

const seconds = (n) => mock.timers.tick(n * 1000);

test("the dot opens after resting on it for one second", () => {
  fsm.mouseEntered();
  assert.equal(fsm.state, "hidden");
  seconds(0.9);
  assert.equal(fsm.state, "hidden");
  seconds(0.2);
  assert.equal(fsm.state, "home");
  assert.equal(fsm.openedByHover, true);
});

test("leaving before the second is up cancels the open", () => {
  fsm.mouseEntered();
  seconds(0.4);
  fsm.mouseLeft();
  seconds(5);
  assert.equal(fsm.state, "hidden");
});

test("a click opens at once, and closing returns to the dot", () => {
  fsm.mouseEntered();
  seconds(0.1);
  fsm.click();
  assert.equal(fsm.state, "home");
  fsm.forcePetit();
  assert.equal(fsm.state, "hidden");
});

test("the auto-close folds all the way back to the dot", () => {
  fsm.homeToPetitDelay = 2;
  fsm.forceHome();
  fsm.mouseLeft();
  seconds(1);
  assert.equal(fsm.state, "home");
  seconds(1.2);
  assert.equal(fsm.state, "hidden");
});

test("a work event only colours the dot: it never opens the compact island", () => {
  fsm.reveal();
  assert.equal(fsm.state, "hidden");
  seconds(10);
  assert.equal(fsm.state, "hidden");
});

test("an alert still opens the island, even from the dot", () => {
  fsm.forceHome();
  assert.equal(fsm.state, "home");
});
