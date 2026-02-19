const { strict: assert } = require("node:assert");
const { test } = require("node:test");
const {
  createGameState,
  getCell,
  revealTile,
  toggleFlag
} = require("../../dist/src/engine");

function signalAt(state, x, y) {
  return getCell(state, { x, y }).signalLines;
}

test("signal propagation stops at blockers and board edges", () => {
  const state = createGameState({
    size: { width: 5, height: 5 },
    transmitters: [{ x: 1, y: 1 }],
    blockers: [{ x: 1, y: 3 }]
  });

  assert.equal(signalAt(state, 1, 0), 1);
  assert.equal(signalAt(state, 1, 2), 1);
  assert.equal(signalAt(state, 1, 3), 0);
  assert.equal(signalAt(state, 0, 1), 1);
  assert.equal(signalAt(state, 2, 1), 1);
  assert.equal(signalAt(state, 4, 1), 1);
  assert.equal(signalAt(state, 4, 4), 0);
});

test("signal propagation accumulates across overlapping lines", () => {
  const state = createGameState({
    size: { width: 5, height: 5 },
    transmitters: [
      { x: 0, y: 2 },
      { x: 4, y: 2 }
    ]
  });

  assert.equal(signalAt(state, 2, 2), 2);
  assert.equal(signalAt(state, 1, 2), 2);
  assert.equal(signalAt(state, 3, 2), 2);
  assert.equal(signalAt(state, 2, 1), 0);
});

test("revealing a safe tile returns its signal clue", () => {
  const state = createGameState({
    size: { width: 4, height: 4 },
    transmitters: [{ x: 0, y: 0 }]
  });

  const result = revealTile(state, { x: 1, y: 0 });
  assert.deepEqual(result, { type: "safe", signalLines: 1 });
  assert.equal(state.status, "in-progress");
});

test("revealing a transmitter tile loses the game", () => {
  const state = createGameState({
    size: { width: 3, height: 3 },
    transmitters: [{ x: 1, y: 1 }]
  });

  const result = revealTile(state, { x: 1, y: 1 });
  assert.deepEqual(result, { type: "triggered" });
  assert.equal(state.status, "lost");
});

test("flagging all transmitters with no extra flags wins the game", () => {
  const state = createGameState({
    size: { width: 3, height: 3 },
    transmitters: [
      { x: 0, y: 0 },
      { x: 2, y: 2 }
    ]
  });

  toggleFlag(state, { x: 0, y: 0 });
  assert.equal(state.status, "in-progress");

  toggleFlag(state, { x: 2, y: 2 });
  assert.equal(state.status, "won");
});

test("incorrect flags prevent winning until corrected", () => {
  const state = createGameState({
    size: { width: 4, height: 4 },
    transmitters: [
      { x: 0, y: 0 },
      { x: 3, y: 3 }
    ]
  });

  toggleFlag(state, { x: 1, y: 1 });
  toggleFlag(state, { x: 0, y: 0 });
  toggleFlag(state, { x: 3, y: 3 });
  assert.equal(state.status, "in-progress");

  toggleFlag(state, { x: 1, y: 1 });
  assert.equal(state.status, "won");
});

test("flagged or blocked tiles cannot be revealed", () => {
  const state = createGameState({
    size: { width: 4, height: 4 },
    transmitters: [
      { x: 2, y: 2 },
      { x: 3, y: 3 }
    ],
    blockers: [{ x: 1, y: 1 }]
  });

  toggleFlag(state, { x: 2, y: 2 });
  assert.deepEqual(revealTile(state, { x: 2, y: 2 }), {
    type: "ignored",
    reason: "flagged"
  });
  assert.deepEqual(revealTile(state, { x: 1, y: 1 }), {
    type: "ignored",
    reason: "blocked"
  });
});

test("revealed tiles cannot be flagged", () => {
  const state = createGameState({
    size: { width: 4, height: 4 },
    transmitters: [{ x: 3, y: 3 }]
  });

  const reveal = revealTile(state, { x: 0, y: 3 });
  assert.equal(reveal.type, "safe");
  assert.equal(toggleFlag(state, { x: 0, y: 3 }), false);
});
