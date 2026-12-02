(function (global) {
  function mount(container, infoPanel, onProgress) {
    let rows = 15;
    let cols = 21;
    let algo = 'bfs';
    let speedMs = 24;
    let running = false;
    let paused = false;
    let mazeData = global.DSAAlgorithms.generateMaze(rows, cols);
    let timerId = null;

    infoPanel.innerHTML = `
      <h3>🧭 Algorithm Maze Runner</h3>
      <div class="info-block">
        <p>Click any cell to toggle walls, pick a pathfinding algorithm, and watch how the frontier expands from <strong style="color:#10b981">Start</strong> to <strong style="color:#f43f5e">Target</strong>.</p>
      </div>
      <div class="info-block">
        <h3>Complexity Analysis</h3>
        <div class="complexity-grid">
          <div class="complexity-box"><span>BFS / Dijkstra</span><code>O(V + E)</code></div>
          <div class="complexity-box"><span>DFS</span><code>O(V + E)</code></div>
          <div class="complexity-box"><span>Space</span><code>O(V)</code></div>
          <div class="complexity-box"><span>Shortest Path</span><code>BFS / Dijk</code></div>
        </div>
      </div>
      <div class="info-block">
        <h3>Algorithm Notes</h3>
        <p><strong>BFS</strong> explores layer-by-layer (guarantees shortest unweighted path). <strong>DFS</strong> dives deep via stack (fast, non-optimal). <strong>Dijkstra</strong> uses priority queue relaxation.</p>
      </div>
    `;

    container.innerHTML = `
      <div class="game-controls">
        <div class="control-group">
          <label for="maze-algo">Algorithm:</label>
          <select id="maze-algo">
            <option value="bfs">BFS (Shortest)</option>
            <option value="dfs">DFS (Depth-First)</option>
            <option value="dijkstra">Dijkstra</option>
          </select>
        </div>
        <div class="control-group">
          <label for="maze-speed">Speed:</label>
          <input id="maze-speed" type="range" min="5" max="80" value="56" />
        </div>
        <button class="btn btn-primary btn-sm" id="maze-run">▶ Visualize</button>
        <button class="btn btn-outline btn-sm" id="maze-pause" disabled>⏸ Pause</button>
        <button class="btn btn-blue btn-sm" id="maze-gen">🎲 New Maze</button>
        <button class="btn btn-ghost btn-sm" id="maze-clear">🧹 Clear Path</button>
      </div>

      <div class="telemetry-bar">
        <div class="telemetry-pill">Visited:<strong id="maze-visited">0</strong></div>
        <div class="telemetry-pill">Path Length:<strong id="maze-pathlen">0</strong></div>
        <div class="telemetry-pill">Best Visited:<strong id="maze-best">${global.ArenaStorage.loadState().highScores.maze ?? '—'}</strong></div>
      </div>

      <div class="maze-grid" id="maze-grid" style="grid-template-columns: repeat(${cols}, 1fr);"></div>
      <div class="status-banner" id="maze-status">Click cells to edit walls or press Visualize!</div>
    `;

    const gridEl = container.querySelector('#maze-grid');
    const visitedEl = container.querySelector('#maze-visited');
    const pathLenEl = container.querySelector('#maze-pathlen');
    const bestEl = container.querySelector('#maze-best');
    const statusEl = container.querySelector('#maze-status');
    const runBtn = container.querySelector('#maze-run');
    const pauseBtn = container.querySelector('#maze-pause');

    function renderGrid() {
      gridEl.innerHTML = '';
      for (let r = 0; r < mazeData.grid.length; r++) {
        for (let c = 0; c < mazeData.grid[0].length; c++) {
          const cell = document.createElement('div');
          cell.className = 'maze-cell';
          cell.dataset.r = r;
          cell.dataset.c = c;
          if (r === mazeData.start[0] && c === mazeData.start[1]) cell.classList.add('start');
          else if (r === mazeData.end[0] && c === mazeData.end[1]) cell.classList.add('end');
          else if (mazeData.grid[r][c] === 1) cell.classList.add('wall');

          cell.addEventListener('click', () => {
            if (running) return;
            if ((r === mazeData.start[0] && c === mazeData.start[1]) || (r === mazeData.end[0] && c === mazeData.end[1])) return;
            mazeData.grid[r][c] = mazeData.grid[r][c] === 1 ? 0 : 1;
            cell.classList.toggle('wall');
            clearMarks();
          });
          gridEl.appendChild(cell);
        }
      }
    }

    function clearMarks() {
      gridEl.querySelectorAll('.maze-cell').forEach((el) => {
        el.classList.remove('visited', 'path');
      });
      visitedEl.textContent = '0';
      pathLenEl.textContent = '0';
    }

    function stopAnim() {
      if (timerId) clearTimeout(timerId);
      timerId = null;
      running = false;
      paused = false;
      runBtn.disabled = false;
      pauseBtn.disabled = true;
      pauseBtn.textContent = '⏸ Pause';
    }

    function visualize() {
      if (running) return;
      clearMarks();
      const result = global.DSAAlgorithms.solveMaze(mazeData.grid, mazeData.start, mazeData.end, algo);
      running = true;
      paused = false;
      runBtn.disabled = true;
      pauseBtn.disabled = false;
      statusEl.className = 'status-banner';
      statusEl.textContent = `Running ${algo.toUpperCase()}...`;

      let vIdx = 0;
      let pIdx = 0;

      function step() {
        if (!running) return;
        if (paused) {
          timerId = setTimeout(step, 80);
          return;
        }
        if (vIdx < result.visitedOrder.length) {
          const [r, c] = result.visitedOrder[vIdx++];
          const cell = gridEl.querySelector(`[data-r="${r}"][data-c="${c}"]`);
          if (cell && !cell.classList.contains('start') && !cell.classList.contains('end')) {
            cell.classList.add('visited');
          }
          visitedEl.textContent = String(vIdx);
          timerId = setTimeout(step, speedMs);
        } else if (pIdx < result.path.length) {
          const [r, c] = result.path[pIdx++];
          const cell = gridEl.querySelector(`[data-r="${r}"][data-c="${c}"]`);
          if (cell && !cell.classList.contains('start') && !cell.classList.contains('end')) {
            cell.classList.add('path');
          }
          pathLenEl.textContent = String(pIdx);
          global.ArenaStorage.playTone(300 + pIdx * 12, 0.04);
          timerId = setTimeout(step, speedMs + 10);
        } else {
          stopAnim();
          if (result.found) {
            statusEl.className = 'status-banner success';
            statusEl.textContent = `Path found! Length: ${result.path.length} steps, Visited: ${result.visitedOrder.length} cells.`;
            const res = global.ArenaStorage.updateHighScore('maze', result.visitedOrder.length, 'min');
            bestEl.textContent = res.best;
            global.ArenaStorage.markGameCleared('maze', 60);
            onProgress();
          } else {
            statusEl.className = 'status-banner error';
            statusEl.textContent = 'No path exists! Try removing a few walls.';
          }
        }
      }
      step();
    }

    container.querySelector('#maze-algo').addEventListener('change', (e) => { algo = e.target.value; });
    container.querySelector('#maze-speed').addEventListener('input', (e) => { speedMs = 85 - Number(e.target.value); });
    runBtn.addEventListener('click', visualize);
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? '▶ Resume' : '⏸ Pause';
    });
    container.querySelector('#maze-gen').addEventListener('click', () => {
      stopAnim();
      mazeData = global.DSAAlgorithms.generateMaze(rows, cols);
      renderGrid();
      clearMarks();
      statusEl.className = 'status-banner';
      statusEl.textContent = 'Generated fresh randomized DFS maze!';
    });
    container.querySelector('#maze-clear').addEventListener('click', () => {
      stopAnim();
      clearMarks();
      statusEl.className = 'status-banner';
      statusEl.textContent = 'Path cleared.';
    });

    renderGrid();
    return () => stopAnim();
  }

  global.MazeGame = { mount };
})(window);
