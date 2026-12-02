(function (global) {
  function mount(container, infoPanel, onProgress) {
    let maxVal = 100;
    let target = 42;
    let low = 1;
    let high = maxVal;
    let attempts = 0;
    let found = false;
    let lastMid = null;

    infoPanel.innerHTML = `
      <h3>🔍 Binary Search Treasure Hunt</h3>
      <div class="info-block">
        <p>Find the hidden treasure number in the fewest attempts by halving the search space each turn.</p>
      </div>
      <div class="info-block">
        <h3>Complexity Analysis</h3>
        <div class="complexity-grid">
          <div class="complexity-box"><span>Time</span><code>O(log n)</code></div>
          <div class="complexity-box"><span>Space</span><code>O(1)</code></div>
          <div class="complexity-box"><span>Mid Formula</span><code>⌊(L+H)/2⌋</code></div>
          <div class="complexity-box"><span>Max Steps</span><code id="bs-max-steps">7</code></div>
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="game-controls">
        <div class="control-group">
          <label for="bs-range">Range:</label>
          <select id="bs-range">
            <option value="50">1 – 50 (Optimal ≤ 6)</option>
            <option value="100" selected>1 – 100 (Optimal ≤ 7)</option>
            <option value="200">1 – 200 (Optimal ≤ 8)</option>
          </select>
        </div>
        <button class="btn btn-gold btn-sm" id="bs-hint">💡 Suggest Midpoint</button>
        <button class="btn btn-blue btn-sm" id="bs-reset">🔄 New Treasure</button>
      </div>

      <div class="telemetry-bar">
        <div class="telemetry-pill">Active Range:<strong id="bs-bounds">[1, 100]</strong></div>
        <div class="telemetry-pill">Attempts:<strong id="bs-attempts">0</strong></div>
        <div class="telemetry-pill">Best Attempts:<strong id="bs-best">${global.ArenaStorage.loadState().highScores.binarySearch ?? '—'}</strong></div>
      </div>

      <div class="bs-range-track" id="bs-track"></div>

      <div class="bs-input-row">
        <input type="number" id="bs-input" min="1" max="100" placeholder="Enter guess" />
        <button class="btn btn-primary" id="bs-guess">🔎 Probe Number</button>
      </div>

      <div class="status-banner" id="bs-status">Guess a number or click any node in the active range!</div>
    `;

    const trackEl = container.querySelector('#bs-track');
    const boundsEl = container.querySelector('#bs-bounds');
    const attemptsEl = container.querySelector('#bs-attempts');
    const bestEl = container.querySelector('#bs-best');
    const statusEl = container.querySelector('#bs-status');
    const inputEl = container.querySelector('#bs-input');

    function initGame() {
      target = Math.floor(Math.random() * maxVal) + 1;
      low = 1;
      high = maxVal;
      attempts = 0;
      found = false;
      lastMid = Math.floor((low + high) / 2);
      inputEl.max = String(maxVal);
      inputEl.value = '';
      infoPanel.querySelector('#bs-max-steps').textContent = String(global.DSAAlgorithms.maxBinarySearchAttempts(maxVal));
      statusEl.className = 'status-banner';
      statusEl.textContent = `Treasure hidden between 1 and ${maxVal}. Start probing!`;
      render();
    }

    function render() {
      boundsEl.textContent = found ? `[${target}]` : `[${low}, ${high}]`;
      attemptsEl.textContent = String(attempts);
      trackEl.innerHTML = '';

      for (let num = 1; num <= maxVal; num++) {
        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'bs-node';
        node.textContent = String(num);
        if (found && num === target) node.classList.add('found');
        else if (num < low || num > high) node.classList.add('eliminated');
        else if (num === lastMid) node.classList.add('mid');

        node.addEventListener('click', () => {
          if (found || num < low || num > high) return;
          submitGuess(num);
        });
        trackEl.appendChild(node);
      }
    }

    function submitGuess(val) {
      if (found) return;
      const guess = Number(val);
      if (!Number.isInteger(guess) || guess < 1 || guess > maxVal) {
        statusEl.className = 'status-banner warn';
        statusEl.textContent = `Please enter a valid integer between 1 and ${maxVal}.`;
        return;
      }
      attempts++;
      const res = global.DSAAlgorithms.evaluateBinaryGuess(guess, target, low, high);
      low = res.low;
      high = res.high;
      lastMid = Math.floor((low + high) / 2);

      if (res.status === 'found') {
        found = true;
        statusEl.className = 'status-banner success';
        statusEl.textContent = `Treasure Found (${target}) in ${attempts} attempts!`;
        const bestRes = global.ArenaStorage.updateHighScore('binarySearch', attempts, 'min');
        bestEl.textContent = bestRes.best;
        global.ArenaStorage.markGameCleared('binarySearch', 50);
        global.ArenaStorage.playTone(720, 0.14);
        onProgress();
      } else if (res.status === 'low') {
        statusEl.className = 'status-banner warn';
        statusEl.textContent = `${guess} is TOO LOW! Eliminated [1..${guess}].`;
        global.ArenaStorage.playTone(320, 0.05);
      } else {
        statusEl.className = 'status-banner warn';
        statusEl.textContent = `${guess} is TOO HIGH! Eliminated [${guess}..${maxVal}].`;
        global.ArenaStorage.playTone(320, 0.05);
      }
      render();
    }

    container.querySelector('#bs-guess').addEventListener('click', () => submitGuess(inputEl.value));
    inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitGuess(inputEl.value); });
    container.querySelector('#bs-hint').addEventListener('click', () => {
      if (found) return;
      const mid = Math.floor((low + high) / 2);
      inputEl.value = String(mid);
      statusEl.className = 'status-banner';
      statusEl.textContent = `Optimal binary search midpoint for [${low}, ${high}] is ${mid}.`;
    });
    container.querySelector('#bs-range').addEventListener('change', (e) => {
      maxVal = Number(e.target.value);
      initGame();
    });
    container.querySelector('#bs-reset').addEventListener('click', initGame);

    initGame();
    return () => {};
  }

  global.BinarySearchGame = { mount };
})(window);
