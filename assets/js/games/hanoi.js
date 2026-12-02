(function (global) {
  const DISK_COLORS = ['#a855f7', '#00b4d8', '#10b981', '#fbbf24', '#f43f5e', '#38bdf8', '#c084fc'];

  function mount(container, infoPanel, onProgress) {
    let diskCount = 4;
    let pegs = [[], [], []];
    let selectedPeg = null;
    let moves = 0;
    let autoTimer = null;
    let autoSolving = false;

    infoPanel.innerHTML = `
      <h3>🗼 Tower of Hanoi</h3>
      <div class="info-block">
        <p>Move all disks from Peg A to Peg C. You may only move one top disk at a time, and never place a larger disk onto a smaller disk.</p>
      </div>
      <div class="info-block">
        <h3>Complexity Analysis</h3>
        <div class="complexity-grid">
          <div class="complexity-box"><span>Time</span><code>O(2ⁿ)</code></div>
          <div class="complexity-box"><span>Space (Stack)</span><code>O(n)</code></div>
          <div class="complexity-box"><span>Min Moves</span><code>2ⁿ - 1</code></div>
          <div class="complexity-box"><span>Pattern</span><code>Recursion</code></div>
        </div>
      </div>
      <div class="info-block">
        <h3>Recursive Call Trace</h3>
        <pre id="hanoi-trace" style="font-family:'JetBrains Mono',monospace;font-size:0.76rem;color:#94a3b8;white-space:pre-wrap;max-height:170px;overflow:auto;">Ready.</pre>
      </div>
    `;

    container.innerHTML = `
      <div class="game-controls">
        <div class="control-group">
          <label for="hanoi-disks">Disks:</label>
          <select id="hanoi-disks">
            <option value="3">3 Disks (7 moves)</option>
            <option value="4" selected>4 Disks (15 moves)</option>
            <option value="5">5 Disks (31 moves)</option>
            <option value="6">6 Disks (63 moves)</option>
          </select>
        </div>
        <button class="btn btn-primary btn-sm" id="hanoi-auto">🤖 Auto-Solve</button>
        <button class="btn btn-blue btn-sm" id="hanoi-reset">🔄 Restart</button>
      </div>

      <div class="telemetry-bar">
        <div class="telemetry-pill">Moves:<strong id="hanoi-moves">0</strong></div>
        <div class="telemetry-pill">Optimal:<strong id="hanoi-optimal">15</strong></div>
        <div class="telemetry-pill">Best:<strong id="hanoi-best">${global.ArenaStorage.loadState().highScores.hanoi ?? '—'}</strong></div>
      </div>

      <div class="hanoi-stage" id="hanoi-stage">
        <div class="hanoi-peg" data-peg="0"><div class="hanoi-pole"></div><div class="hanoi-base"></div></div>
        <div class="hanoi-peg" data-peg="1"><div class="hanoi-pole"></div><div class="hanoi-base"></div></div>
        <div class="hanoi-peg" data-peg="2"><div class="hanoi-pole"></div><div class="hanoi-base"></div></div>
      </div>
      <div class="status-banner" id="hanoi-status">Click a peg to select its top disk, then click destination peg.</div>
    `;

    const pegEls = container.querySelectorAll('.hanoi-peg');
    const movesEl = container.querySelector('#hanoi-moves');
    const optimalEl = container.querySelector('#hanoi-optimal');
    const bestEl = container.querySelector('#hanoi-best');
    const statusEl = container.querySelector('#hanoi-status');
    const traceEl = infoPanel.querySelector('#hanoi-trace');
    const autoBtn = container.querySelector('#hanoi-auto');

    function initGame() {
      stopAuto();
      pegs = [Array.from({ length: diskCount }, (_, i) => diskCount - i), [], []];
      selectedPeg = null;
      moves = 0;
      movesEl.textContent = '0';
      optimalEl.textContent = String(Math.pow(2, diskCount) - 1);
      traceEl.textContent = `solve(${diskCount}, A -> C)`;
      statusEl.className = 'status-banner';
      statusEl.textContent = 'Click Peg A to pick up the top disk.';
      render();
    }

    function render() {
      pegEls.forEach((pegEl, idx) => {
        pegEl.classList.toggle('selected', selectedPeg === idx);
        pegEl.querySelectorAll('.hanoi-disk').forEach((d) => d.remove());
        pegs[idx].forEach((diskSize) => {
          const d = document.createElement('div');
          d.className = 'hanoi-disk';
          d.style.width = `${32 + diskSize * 11}%`;
          d.style.background = DISK_COLORS[(diskSize - 1) % DISK_COLORS.length];
          d.textContent = diskSize;
          pegEl.appendChild(d);
        });
      });
    }

    function checkWin() {
      if (pegs[2].length === diskCount) {
        statusEl.className = 'status-banner success';
        const opt = Math.pow(2, diskCount) - 1;
        statusEl.textContent = `Solved in ${moves} moves! (Optimal: ${opt})`;
        const res = global.ArenaStorage.updateHighScore('hanoi', moves, 'min');
        bestEl.textContent = res.best;
        global.ArenaStorage.markGameCleared('hanoi', 60);
        global.ArenaStorage.playTone(660, 0.14);
        onProgress();
        return true;
      }
      return false;
    }

    function stopAuto() {
      if (autoTimer) clearTimeout(autoTimer);
      autoTimer = null;
      autoSolving = false;
      autoBtn.disabled = false;
    }

    pegEls.forEach((pegEl, idx) => {
      pegEl.addEventListener('click', () => {
        if (autoSolving) return;
        if (selectedPeg === null) {
          if (pegs[idx].length === 0) return;
          selectedPeg = idx;
          global.ArenaStorage.playTone(360, 0.04);
        } else if (selectedPeg === idx) {
          selectedPeg = null;
        } else {
          if (global.DSAAlgorithms.isLegalHanoiMove(pegs, selectedPeg, idx)) {
            const disk = pegs[selectedPeg].pop();
            pegs[idx].push(disk);
            moves++;
            movesEl.textContent = String(moves);
            traceEl.textContent = `Move disk ${disk}: Peg ${'ABC'[selectedPeg]} → Peg ${'ABC'[idx]}`;
            selectedPeg = null;
            global.ArenaStorage.playTone(480, 0.05);
            render();
            checkWin();
            return;
          } else {
            statusEl.className = 'status-banner warn';
            statusEl.textContent = 'Illegal move! Cannot place a larger disk on a smaller disk.';
            selectedPeg = null;
            global.ArenaStorage.playTone(180, 0.08, 'sawtooth');
          }
        }
        render();
      });
    });

    autoBtn.addEventListener('click', () => {
      initGame();
      autoSolving = true;
      autoBtn.disabled = true;
      const solutionMoves = global.DSAAlgorithms.solveHanoi(diskCount, 0, 2, 1);
      let i = 0;

      function step() {
        if (!autoSolving || i >= solutionMoves.length) {
          stopAuto();
          checkWin();
          return;
        }
        const m = solutionMoves[i++];
        const disk = pegs[m.from].pop();
        pegs[m.to].push(disk);
        moves++;
        movesEl.textContent = String(moves);
        traceEl.textContent = `Step ${i}/${solutionMoves.length}: Disk ${disk} (${'ABC'[m.from]} → ${'ABC'[m.to]})`;
        global.ArenaStorage.playTone(320 + disk * 40, 0.04);
        render();
        autoTimer = setTimeout(step, 340);
      }
      step();
    });

    container.querySelector('#hanoi-disks').addEventListener('change', (e) => {
      diskCount = Number(e.target.value);
      initGame();
    });
    container.querySelector('#hanoi-reset').addEventListener('click', initGame);

    initGame();
    return () => stopAuto();
  }

  global.HanoiGame = { mount };
})(window);
