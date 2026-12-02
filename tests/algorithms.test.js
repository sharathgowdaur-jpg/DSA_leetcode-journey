const assert = require('assert');
const algos = require('../assets/js/algorithms.js');

// 1. Maze tests
const maze = algos.generateMaze(11, 15);
assert.strictEqual(maze.grid.length, 11);
assert.strictEqual(maze.grid[0].length, 15);
for (const method of ['bfs', 'dfs', 'dijkstra']) {
  const res = algos.solveMaze(maze.grid, maze.start, maze.end, method);
  assert.strictEqual(res.found, true, `${method} should find path in generated maze`);
  assert.deepStrictEqual(res.path[0], maze.start);
  assert.deepStrictEqual(res.path[res.path.length - 1], maze.end);
}
const blockedGrid = [
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 0]
];
const noPath = algos.solveMaze(blockedGrid, [0, 0], [2, 2], 'bfs');
assert.strictEqual(noPath.found, false, 'Blocked maze should return found=false');

// 2. Sorting tests
const unsorted = [42, 7, 19, 3, 99, 15, 7, 1];
const expected = [1, 3, 7, 7, 15, 19, 42, 99];
for (const sAlgo of ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap']) {
  const trace = algos.getSortTrace(unsorted, sAlgo);
  assert.deepStrictEqual(trace.sorted, expected, `${sAlgo} sort failed`);
}

// 3. Tower of Hanoi tests
const hMoves = algos.solveHanoi(4, 0, 2, 1);
assert.strictEqual(hMoves.length, 15, '4-disk Hanoi optimal moves must be 2^4 - 1 = 15');
assert.strictEqual(algos.isLegalHanoiMove([[3, 2, 1], [], []], 0, 1), true);
assert.strictEqual(algos.isLegalHanoiMove([[3, 2], [1], []], 0, 1), false, 'Cannot place disk 2 onto disk 1');

// 4. Snake Queue tests
const q = [{ x: 2, y: 2 }, { x: 3, y: 2 }];
const stepEat = algos.stepSnakeQueue(q, { x: 1, y: 0 }, { x: 4, y: 2 }, 10);
assert.strictEqual(stepEat.alive, true);
assert.strictEqual(stepEat.ate, true);
assert.strictEqual(stepEat.queue.length, 3);
const stepWall = algos.stepSnakeQueue(q, { x: 0, y: -1 }, { x: 9, y: 9 }, 10);
assert.strictEqual(stepWall.alive, true);
const stepCrash = algos.stepSnakeQueue([{ x: 0, y: 0 }], { x: -1, y: 0 }, { x: 1, y: 1 }, 10);
assert.strictEqual(stepCrash.alive, false);

// 5. N-Queens tests
for (const n of [4, 5, 6, 8]) {
  const nq = algos.solveNQueens(n);
  assert.strictEqual(nq.solved, true, `${n}-Queens must be solvable`);
  assert.strictEqual(nq.solution.length, n);
  assert.strictEqual(algos.getQueenConflicts(nq.solution).size, 0, `${n}-Queens solution must have 0 conflicts`);
}
assert.ok(algos.getQueenConflicts([{ r: 0, c: 0 }, { r: 2, c: 2 }]).size > 0, 'Diagonal conflict must be detected');

// 6. Binary Search tests
assert.strictEqual(algos.maxBinarySearchAttempts(100), 8);
const bs1 = algos.evaluateBinaryGuess(50, 73, 1, 100);
assert.strictEqual(bs1.status, 'low');
assert.strictEqual(bs1.low, 51);
const bs2 = algos.evaluateBinaryGuess(73, 73, 51, 100);
assert.strictEqual(bs2.status, 'found');

// 7. DSA Warrior profile tests
const wp = algos.computeWarriorProfile({ totals: { easy: 107, medium: 23, hard: 6, all: 136, python3: 124, sql: 12 } }, 100);
assert.strictEqual(wp.repoXP, 107 * 10 + 23 * 25 + 6 * 60);
assert.strictEqual(wp.totalXP, wp.repoXP + 100);

console.log('ALL ALGORITHM QA TESTS PASSED (7/7 suites)');
