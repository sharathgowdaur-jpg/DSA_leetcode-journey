(function (global) {
  function mount(container, infoPanel, onProgress) {
    const gridSize = 20;
    const cellSize = 19;
    let queue = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 12, y: 10 };
    let score = 0;
    let speed = 130;
    let running = false;
    let paused = false;
    let timer = null;

    infoPanel.innerHTML = `
      <h3>🐍 DSA Snake</h3>
      <div class="info-block">
        <p>Snake body segments are stored in a <strong>FIFO Queue</strong>. Moving forward enqueues the new head and dequeues the tail unless food is eaten!</p>
      </div>
      <div class="info-block">
        <h3>Complexity Analysis</h3>
        <div class="complexity-grid">
          <div class="complexity-box"><span>Move Step</span><code>O(1) Queue</code></div>
          <div class="complexity-box"><span>Collision</span><code>O(L)</code></div>
          <div class="complexity-box"><span>Space</span><code>O(L)</code></div>
          <div class="complexity-box"><span>Controls</span><code>WASD / Arrows</code></div>
        </div>
      </div>
      <div class="info-block">
        <h3>Live Queue State</h3>
        <p id="snake-queue-info" style="font-family:'JetBrains Mono',monospace;font-size:0.78rem;color:#67e8f9;">Length: 3</p>
      </div>
    `;

    container.innerHTML = `
      <div class="game-controls">
        <button class="btn btn-primary btn-sm" id="snake-start">▶ Start / Restart</button>
        <button class="btn btn-outline btn-sm" id="snake-pause" disabled>⏸ Pause</button>
      </div>

      <div class="telemetry-bar">
        <div class="telemetry-pill">Score:<strong id="snake-score">0</strong></div>
        <div class="telemetry-pill">High Score:<strong id="snake-best">${global.ArenaStorage.loadState().highScores.snake || 0}</strong></div>
        <div class="telemetry-pill">Speed:<strong id="snake-speed">1x</strong></div>
      </div>

      <div class="snake-wrap">
        <canvas id="snake-canvas" width="${gridSize * cellSize}" height="${gridSize * cellSize}"></canvas>
        <div class="dpad" aria-label="Mobile Snake Controls">
          <div></div><button data-dir="up">▲</button><div></div>
          <button data-dir="left">◀</button><button data-dir="down">▼</button><button data-dir="right">▶</button>
        </div>
      </div>
      <div class="status-banner" id="snake-status">Press Start or use Arrow Keys / WASD!</div>
    `;

    const canvas = container.querySelector('#snake-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = container.querySelector('#snake-score');
    const bestEl = container.querySelector('#snake-best');
    const speedEl = container.querySelector('#snake-speed');
    const statusEl = container.querySelector('#snake-status');
    const pauseBtn = container.querySelector('#snake-pause');
    const qInfoEl = infoPanel.querySelector('#snake-queue-info');

    function spawnFood() {
      let candidate;
      do {
        candidate = { x: Math.floor(Math.random() * gridSize), y: Math.floor(Math.random() * gridSize) };
      } while (queue.some((s) => s.x === candidate.x && s.y === candidate.y));
      food = candidate;
    }

    function draw() {
      ctx.fillStyle = '#070913';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      for (let i = 0; i <= gridSize; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
      }

      // Food
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(food.x * cellSize + cellSize / 2, food.y * cellSize + cellSize / 2, cellSize * 0.38, 0, Math.PI * 2);
      ctx.fill();

      // Queue segments
      queue.forEach((seg, idx) => {
        const isHead = idx === queue.length - 1;
        ctx.fillStyle = isHead ? '#10b981' : '#00b4d8';
        ctx.fillRect(seg.x * cellSize + 2, seg.y * cellSize + 2, cellSize - 4, cellSize - 4);
      });
    }

    function start() {
      if (timer) clearTimeout(timer);
      queue = [{ x: 4, y: 10 }, { x: 5, y: 10 }, { x: 6, y: 10 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      score = 0;
      speed = 130;
      running = true;
      paused = false;
      pauseBtn.disabled = false;
      pauseBtn.textContent = '⏸ Pause';
      scoreEl.textContent = '0';
      speedEl.textContent = '1.0x';
      spawnFood();
      statusEl.className = 'status-banner';
      statusEl.textContent = 'Game active! Collect gold nodes.';
      draw();
      tick();
    }

    function tick() {
      if (!running) return;
      if (paused) {
        timer = setTimeout(tick, 100);
        return;
      }
      dir = nextDir;
      const step = global.DSAAlgorithms.stepSnakeQueue(queue, dir, food, gridSize);
      if (!step.alive) {
        running = false;
        pauseBtn.disabled = true;
        statusEl.className = 'status-banner error';
        statusEl.textContent = `Game Over! Final Score: ${score}`;
        global.ArenaStorage.playTone(160, 0.16, 'sawtooth');
        return;
      }
      queue = step.queue;
      if (step.ate) {
        score += 10;
        speed = Math.max(65, speed - 3);
        scoreEl.textContent = String(score);
        speedEl.textContent = `${(130 / speed).toFixed(1)}x`;
        spawnFood();
        global.ArenaStorage.playTone(580, 0.06);
        const res = global.ArenaStorage.updateHighScore('snake', score, 'max');
        bestEl.textContent = res.best;
        if (score >= 30) {
          global.ArenaStorage.markGameCleared('snake', 50);
          onProgress();
        }
      }
      const tail = queue[0];
      const head = queue[queue.length - 1];
      qInfoEl.textContent = `Length: ${queue.length} | Tail:(${tail.x},${tail.y}) → Head:(${head.x},${head.y})`;
      draw();
      timer = setTimeout(tick, speed);
    }

    function setDirection(d) {
      if (!running || paused) return;
      if (d === 'up' && dir.y !== 1) nextDir = { x: 0, y: -1 };
      if (d === 'down' && dir.y !== -1) nextDir = { x: 0, y: 1 };
      if (d === 'left' && dir.x !== 1) nextDir = { x: -1, y: 0 };
      if (d === 'right' && dir.x !== -1) nextDir = { x: 1, y: 0 };
    }

    function onKeyDown(e) {
      const map = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
      if (map[e.key]) {
        e.preventDefault();
        setDirection(map[e.key]);
      }
    }

    global.addEventListener('keydown', onKeyDown);
    container.querySelectorAll('.dpad button').forEach((btn) => {
      btn.addEventListener('click', () => setDirection(btn.dataset.dir));
    });
    container.querySelector('#snake-start').addEventListener('click', start);
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? '▶ Resume' : '⏸ Pause';
    });

    queue = [{ x: 4, y: 10 }, { x: 5, y: 10 }, { x: 6, y: 10 }];
    draw();

    return () => {
      running = false;
      if (timer) clearTimeout(timer);
      global.removeEventListener('keydown', onKeyDown);
    };
  }

  global.SnakeGame = { mount };
})(window);
