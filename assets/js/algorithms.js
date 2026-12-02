(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DSAAlgorithms = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 1. Maze Algorithms: Random Maze Generator + BFS, DFS, Dijkstra
  function generateMaze(rows, cols) {
    const rCount = rows % 2 === 0 ? rows - 1 : rows;
    const cCount = cols % 2 === 0 ? cols - 1 : cols;
    const grid = Array.from({ length: rCount }, () => Array(cCount).fill(1));
    const dirs = [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2]
    ];

    function shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    function carve(r, c) {
      grid[r][c] = 0;
      for (const [dr, dc] of shuffle([...dirs])) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr > 0 && nr < rCount - 1 && nc > 0 && nc < cCount - 1 && grid[nr][nc] === 1) {
          grid[r + dr / 2][c + dc / 2] = 0;
          carve(nr, nc);
        }
      }
    }

    carve(1, 1);
    grid[1][1] = 0;
    grid[rCount - 2][cCount - 2] = 0;
    return {
      grid,
      start: [1, 1],
      end: [rCount - 2, cCount - 2]
    };
  }

  function solveMaze(grid, start, end, algorithm = 'bfs') {
    const rows = grid.length;
    const cols = grid[0].length;
    const key = (r, c) => `${r},${c}`;
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ];

    const visitedOrder = [];
    const visited = new Set();
    const parent = new Map();

    if (algorithm === 'bfs') {
      const queue = [start];
      visited.add(key(start[0], start[1]));
      while (queue.length > 0) {
        const [r, c] = queue.shift();
        visitedOrder.push([r, c]);
        if (r === end[0] && c === end[1]) break;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          const k = key(nr, nc);
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== 1 && !visited.has(k)) {
            visited.add(k);
            parent.set(k, [r, c]);
            queue.push([nr, nc]);
          }
        }
      }
    } else if (algorithm === 'dfs') {
      const stack = [start];
      while (stack.length > 0) {
        const [r, c] = stack.pop();
        const k = key(r, c);
        if (visited.has(k)) continue;
        visited.add(k);
        visitedOrder.push([r, c]);
        if (r === end[0] && c === end[1]) break;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          const nk = key(nr, nc);
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== 1 && !visited.has(nk)) {
            if (!parent.has(nk)) parent.set(nk, [r, c]);
            stack.push([nr, nc]);
          }
        }
      }
    } else if (algorithm === 'dijkstra') {
      const dist = new Map();
      const pq = [[0, start[0], start[1]]];
      dist.set(key(start[0], start[1]), 0);

      while (pq.length > 0) {
        pq.sort((a, b) => a[0] - b[0]);
        const [d, r, c] = pq.shift();
        const k = key(r, c);
        if (visited.has(k)) continue;
        visited.add(k);
        visitedOrder.push([r, c]);
        if (r === end[0] && c === end[1]) break;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          const nk = key(nr, nc);
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== 1 && !visited.has(nk)) {
            const nd = d + 1;
            if (nd < (dist.get(nk) ?? Infinity)) {
              dist.set(nk, nd);
              parent.set(nk, [r, c]);
              pq.push([nd, nr, nc]);
            }
          }
        }
      }
    }

    const path = [];
    let curKey = key(end[0], end[1]);
    if (visited.has(curKey)) {
      let cur = end;
      while (cur) {
        path.push(cur);
        if (cur[0] === start[0] && cur[1] === start[1]) break;
        cur = parent.get(key(cur[0], cur[1]));
      }
      path.reverse();
    }

    return { visitedOrder, path, found: path.length > 0 };
  }

  // 2. Sorting Algorithms returning animation frames { type, indices, array }
  function getSortTrace(inputArr, algorithm = 'bubble') {
    const arr = [...inputArr];
    const frames = [];
    let comparisons = 0;
    let swaps = 0;

    function record(type, indices) {
      frames.push({ type, indices, array: [...arr], comparisons, swaps });
    }

    if (algorithm === 'bubble') {
      for (let i = 0; i < arr.length; i++) {
        let swapped = false;
        for (let j = 0; j < arr.length - i - 1; j++) {
          comparisons++;
          record('compare', [j, j + 1]);
          if (arr[j] > arr[j + 1]) {
            [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            swaps++;
            swapped = true;
            record('swap', [j, j + 1]);
          }
        }
        if (!swapped) break;
      }
    } else if (algorithm === 'selection') {
      for (let i = 0; i < arr.length; i++) {
        let minIdx = i;
        for (let j = i + 1; j < arr.length; j++) {
          comparisons++;
          record('compare', [minIdx, j]);
          if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx !== i) {
          [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
          swaps++;
          record('swap', [i, minIdx]);
        }
      }
    } else if (algorithm === 'insertion') {
      for (let i = 1; i < arr.length; i++) {
        let j = i;
        while (j > 0) {
          comparisons++;
          record('compare', [j - 1, j]);
          if (arr[j - 1] > arr[j]) {
            [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
            swaps++;
            record('swap', [j - 1, j]);
            j--;
          } else {
            break;
          }
        }
      }
    } else if (algorithm === 'merge') {
      function mergeSort(l, r) {
        if (l >= r) return;
        const m = Math.floor((l + r) / 2);
        mergeSort(l, m);
        mergeSort(m + 1, r);
        const left = arr.slice(l, m + 1);
        const right = arr.slice(m + 1, r + 1);
        let i = 0, j = 0, k = l;
        while (i < left.length && j < right.length) {
          comparisons++;
          record('compare', [l + i, m + 1 + j]);
          if (left[i] <= right[j]) {
            arr[k] = left[i++];
          } else {
            arr[k] = right[j++];
            swaps++;
          }
          record('swap', [k]);
          k++;
        }
        while (i < left.length) {
          arr[k] = left[i++];
          record('swap', [k++]);
        }
        while (j < right.length) {
          arr[k] = right[j++];
          record('swap', [k++]);
        }
      }
      mergeSort(0, arr.length - 1);
    } else if (algorithm === 'quick') {
      function quickSort(lo, hi) {
        if (lo >= hi) return;
        const pivot = arr[hi];
        let i = lo;
        for (let j = lo; j < hi; j++) {
          comparisons++;
          record('compare', [j, hi]);
          if (arr[j] < pivot) {
            if (i !== j) {
              [arr[i], arr[j]] = [arr[j], arr[i]];
              swaps++;
              record('swap', [i, j]);
            }
            i++;
          }
        }
        if (i !== hi) {
          [arr[i], arr[hi]] = [arr[hi], arr[i]];
          swaps++;
          record('swap', [i, hi]);
        }
        quickSort(lo, i - 1);
        quickSort(i + 1, hi);
      }
      quickSort(0, arr.length - 1);
    } else if (algorithm === 'heap') {
      const n = arr.length;
      function heapify(size, root) {
        let largest = root;
        const left = 2 * root + 1;
        const right = 2 * root + 2;
        if (left < size) {
          comparisons++;
          record('compare', [left, largest]);
          if (arr[left] > arr[largest]) largest = left;
        }
        if (right < size) {
          comparisons++;
          record('compare', [right, largest]);
          if (arr[right] > arr[largest]) largest = right;
        }
        if (largest !== root) {
          [arr[root], arr[largest]] = [arr[largest], arr[root]];
          swaps++;
          record('swap', [root, largest]);
          heapify(size, largest);
        }
      }
      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
      for (let i = n - 1; i > 0; i--) {
        [arr[0], arr[i]] = [arr[i], arr[0]];
        swaps++;
        record('swap', [0, i]);
        heapify(i, 0);
      }
    }

    return { sorted: arr, frames, comparisons, swaps };
  }

  // 3. Tower of Hanoi
  function solveHanoi(n, from = 0, to = 2, aux = 1, moves = []) {
    if (n <= 0) return moves;
    if (n === 1) {
      moves.push({ from, to, disk: 1 });
      return moves;
    }
    solveHanoi(n - 1, from, aux, to, moves);
    moves.push({ from, to, disk: n });
    solveHanoi(n - 1, aux, to, from, moves);
    return moves;
  }

  function isLegalHanoiMove(pegs, from, to) {
    if (from === to || !pegs[from] || pegs[from].length === 0) return false;
    if (pegs[to].length === 0) return true;
    return pegs[from][pegs[from].length - 1] < pegs[to][pegs[to].length - 1];
  }

  // 4. Snake Queue Step
  function stepSnakeQueue(queue, dir, food, gridSize) {
    const head = queue[queue.length - 1];
    const next = { x: head.x + dir.x, y: head.y + dir.y };
    if (next.x < 0 || next.y < 0 || next.x >= gridSize || next.y >= gridSize) {
      return { alive: false, ate: false, queue };
    }
    const ate = food && next.x === food.x && next.y === food.y;
    const bodyToCheck = ate ? queue : queue.slice(1);
    if (bodyToCheck.some((seg) => seg.x === next.x && seg.y === next.y)) {
      return { alive: false, ate: false, queue };
    }
    const nextQueue = [...queue];
    if (!ate) nextQueue.shift(); // Dequeue tail
    nextQueue.push(next);        // Enqueue head
    return { alive: true, ate, queue: nextQueue };
  }

  // 5. N-Queens Conflict Detection & Backtracking
  function getQueenConflicts(queens) {
    // queens: array of { r, c }
    const conflicts = new Set();
    for (let i = 0; i < queens.length; i++) {
      for (let j = i + 1; j < queens.length; j++) {
        const a = queens[i];
        const b = queens[j];
        if (a.r === b.r || a.c === b.c || Math.abs(a.r - b.r) === Math.abs(a.c - b.c)) {
          conflicts.add(`${a.r},${a.c}`);
          conflicts.add(`${b.r},${b.c}`);
        }
      }
    }
    return conflicts;
  }

  function solveNQueens(n) {
    const steps = [];
    const cols = new Set();
    const diag1 = new Set();
    const diag2 = new Set();
    const board = [];

    function backtrack(r) {
      if (r === n) return true;
      for (let c = 0; c < n; c++) {
        if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue;
        cols.add(c);
        diag1.add(r - c);
        diag2.add(r + c);
        board.push({ r, c });
        steps.push({ action: 'place', queens: [...board] });
        if (backtrack(r + 1)) return true;
        board.pop();
        cols.delete(c);
        diag1.delete(r - c);
        diag2.delete(r + c);
        steps.push({ action: 'remove', queens: [...board] });
      }
      return false;
    }

    const solved = backtrack(0);
    return { solved, solution: board, steps };
  }

  // 6. Binary Search Optimal Bound & Step
  function maxBinarySearchAttempts(rangeSize) {
    return Math.ceil(Math.log2(Math.max(1, rangeSize))) + 1;
  }

  function evaluateBinaryGuess(guess, target, low, high) {
    const mid = Math.floor((low + high) / 2);
    if (guess === target) {
      return { status: 'found', low: target, high: target, optimalMid: mid };
    }
    if (guess < target) {
      return { status: 'low', low: Math.max(low, guess + 1), high, optimalMid: mid };
    }
    return { status: 'high', low, high: Math.min(high, guess - 1), optimalMid: mid };
  }

  // 7. DSA Warrior Progression Calculator (from verified repo stats)
  function computeWarriorProfile(stats, arenaXP = 0) {
    const totals = (stats && stats.totals) || { easy: 0, medium: 0, hard: 0, all: 0, python3: 0, sql: 0 };
    const repoXP = totals.easy * 10 + totals.medium * 25 + totals.hard * 60;
    const totalXP = repoXP + arenaXP;
    const level = Math.floor(totalXP / 150) + 1;
    const nextLevelXP = level * 150;
    const currentLevelProgress = totalXP % 150;

    return {
      repoXP,
      arenaXP,
      totalXP,
      level,
      nextLevelXP,
      currentLevelProgress,
      solved: totals
    };
  }

  return {
    generateMaze,
    solveMaze,
    getSortTrace,
    solveHanoi,
    isLegalHanoiMove,
    stepSnakeQueue,
    getQueenConflicts,
    solveNQueens,
    maxBinarySearchAttempts,
    evaluateBinaryGuess,
    computeWarriorProfile
  };
});
