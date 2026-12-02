(function (global) {
  function mount(container, infoPanel, onProgress) {
    let n = 6;
    let queens = [];
    let solving = false;
    let timer = null;

    infoPanel.innerHTML = `
      <h3>♛ N-Queens Challenge</h3>
      <div class="info-block">
        <p>Place <strong>N Queens</strong> on an N×N chessboard so that no two queens share the same row, column, or diagonal.</p>
      </div>
      <div class="info-block">
        <h3>Complexity Analysis</h3>
        <div class="complexity-grid">
          <div class="complexity-box"><span>Time</span><code>O(N!)</code></div>
          <div class="complexity-box"><span>Space</span><code>O(N)</code></div>
          <div class="complexity-box"><span>Paradigm</span><code>Backtracking</code></div>
          <div class="complexity-box"><span>Pruning</span><code>Row/Col/Diag</code></div>
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="game-controls">
        <div class="control-group">
          <label for="nq-size">Board N:</label>
          <select id="nq-size">
            <option value="4">4 × 4</option>
            <option value="5">5 × 5</option>
            <option value="6" selected>6 × 6</option>
            <option value="7">7 × 7</option>
            <option value="8">8 × 8</option>
          </select>
        </div>
        <button class="btn btn-primary btn-sm" id="nq-solve">🤖 Visualize Backtracking</button>
        <button class="btn btn-blue btn-sm" id="nq-reset">🔄 Reset Board</button>
      </div>

      <div class="telemetry-bar">
        <div class="telemetry-pill">Placed:<strong id="nq-placed">0 / 6</strong></div>
        <div class="telemetry-pill">Conflicts:<strong id="nq-conflicts">0</strong></div>
      </div>

      <div class="queens-board" id="nq-board"></div>
      <div class="status-banner" id="nq-status">Click any square to place or remove a Queen.</div>
    `;

    const boardEl = container.querySelector('#nq-board');
    const placedEl = container.querySelector('#nq-placed');
    const conflictsEl = container.querySelector('#nq-conflicts');
    const statusEl = container.querySelector('#nq-status');
    const solveBtn = container.querySelector('#nq-solve');

    function stopSolve() {
      if (timer) clearTimeout(timer);
      timer = null;
      solving = false;
      solveBtn.disabled = false;
    }

    function render() {
      boardEl.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
      boardEl.innerHTML = '';
      const conflicts = global.DSAAlgorithms.getQueenConflicts(queens);
      const queenMap = new Set(queens.map((q) => `${q.r},${q.c}`));

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const cell = document.createElement('div');
          cell.className = `queen-cell ${(r + c) % 2 === 0 ? 'light' : 'dark'}`;
          const k = `${r},${c}`;
          if (queenMap.has(k)) {
            cell.classList.add('queen');
            cell.textContent = '♛';
            if (conflicts.has(k)) cell.classList.add('conflict');
          }
          cell.addEventListener('click', () => {
            if (solving) return;
            const idx = queens.findIndex((q) => q.r === r && q.c === c);
            if (idx >= 0) queens.splice(idx, 1);
            else queens.push({ r, c });
            global.ArenaStorage.playTone(420, 0.04);
            render();
          });
          boardEl.appendChild(cell);
        }
      }

      placedEl.textContent = `${queens.length} / ${n}`;
      conflictsEl.textContent = String(conflicts.size);

      if (queens.length === n && conflicts.size === 0) {
        statusEl.className = 'status-banner success';
        statusEl.textContent = `Victory! Valid ${n}-Queens configuration achieved!`;
        global.ArenaStorage.updateHighScore('nqueens', n, 'max');
        global.ArenaStorage.markGameCleared('nqueens', 70);
        onProgress();
      } else if (conflicts.size > 0) {
        statusEl.className = 'status-banner error';
        statusEl.textContent = 'Conflict detected! Highlighted queens attack each other.';
      } else {
        statusEl.className = 'status-banner';
        statusEl.textContent = `Place ${n - queens.length} more safe queen(s).`;
      }
    }

    solveBtn.addEventListener('click', () => {
      stopSolve();
      queens = [];
      solving = true;
      solveBtn.disabled = true;
      const result = global.DSAAlgorithms.solveNQueens(n);
      let idx = 0;
      const delay = n >= 7 ? 35 : 90;

      function step() {
        if (!solving || idx >= result.steps.length) {
          stopSolve();
          queens = result.solution;
          render();
          return;
        }
        queens = result.steps[idx++].queens.map((q) => ({ ...q }));
        render();
        timer = setTimeout(step, delay);
      }
      step();
    });

    container.querySelector('#nq-size').addEventListener('change', (e) => {
      stopSolve();
      n = Number(e.target.value);
      queens = [];
      render();
    });
    container.querySelector('#nq-reset').addEventListener('click', () => {
      stopSolve();
      queens = [];
      render();
    });

    render();
    return () => stopSolve();
  }

  global.NQueensGame = { mount };
})(window);
