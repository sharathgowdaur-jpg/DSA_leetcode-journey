(function (global) {
  const COMPLEXITIES = {
    bubble: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', note: 'Repeatedly swaps adjacent elements if out of order.' },
    selection: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', note: 'Selects minimum unsorted element and places it at the front.' },
    insertion: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', note: 'Builds sorted prefix one element at a time.' },
    merge: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', note: 'Divide-and-conquer splitting and linear merging.' },
    quick: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', note: 'Partitions around a pivot element recursively.' },
    heap: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', note: 'Builds a max-heap and extracts the maximum element.' }
  };

  function mount(container, infoPanel, onProgress) {
    let size = 32;
    let algo = 'quick';
    let speedMs = 28;
    let array = [];
    let running = false;
    let paused = false;
    let timerId = null;

    function randomArray(n) {
      return Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 10);
    }

    function updateInfo() {
      const c = COMPLEXITIES[algo];
      infoPanel.innerHTML = `
        <h3>📊 Sorting Battle</h3>
        <div class="info-block">
          <p>${c.note}</p>
        </div>
        <div class="info-block">
          <h3>Complexity Analysis (${algo.toUpperCase()})</h3>
          <div class="complexity-grid">
            <div class="complexity-box"><span>Best</span><code>${c.best}</code></div>
            <div class="complexity-box"><span>Average</span><code>${c.avg}</code></div>
            <div class="complexity-box"><span>Worst</span><code>${c.worst}</code></div>
            <div class="complexity-box"><span>Space</span><code>${c.space}</code></div>
          </div>
        </div>
        <div class="info-block">
          <h3>Color Legend</h3>
          <p><span style="color:#fbbf24">■ Gold</span> = Comparing &nbsp; <span style="color:#f43f5e">■ Rose</span> = Swapping &nbsp; <span style="color:#10b981">■ Green</span> = Sorted</p>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="game-controls">
        <div class="control-group">
          <label for="sort-algo">Algorithm:</label>
          <select id="sort-algo">
            <option value="bubble">Bubble Sort</option>
            <option value="selection">Selection Sort</option>
            <option value="insertion">Insertion Sort</option>
            <option value="merge">Merge Sort</option>
            <option value="quick" selected>Quick Sort</option>
            <option value="heap">Heap Sort</option>
          </select>
        </div>
        <div class="control-group">
          <label for="sort-size">Size:</label>
          <input id="sort-size" type="range" min="12" max="60" value="32" />
        </div>
        <div class="control-group">
          <label for="sort-speed">Speed:</label>
          <input id="sort-speed" type="range" min="5" max="90" value="65" />
        </div>
        <button class="btn btn-primary btn-sm" id="sort-run">▶ Battle Sort</button>
        <button class="btn btn-outline btn-sm" id="sort-pause" disabled>⏸ Pause</button>
        <button class="btn btn-blue btn-sm" id="sort-shuffle">🎲 Shuffle</button>
      </div>

      <div class="telemetry-bar">
        <div class="telemetry-pill">Comparisons:<strong id="sort-comp">0</strong></div>
        <div class="telemetry-pill">Swaps:<strong id="sort-swaps">0</strong></div>
        <div class="telemetry-pill">Array Size:<strong id="sort-len">${size}</strong></div>
      </div>

      <div class="sort-bars" id="sort-bars"></div>
      <div class="status-banner" id="sort-status">Pick an algorithm and hit Battle Sort!</div>
    `;

    const barsEl = container.querySelector('#sort-bars');
    const compEl = container.querySelector('#sort-comp');
    const swapsEl = container.querySelector('#sort-swaps');
    const lenEl = container.querySelector('#sort-len');
    const statusEl = container.querySelector('#sort-status');
    const runBtn = container.querySelector('#sort-run');
    const pauseBtn = container.querySelector('#sort-pause');

    function renderBars(arr, highlight = [], type = '', allSorted = false) {
      barsEl.innerHTML = '';
      arr.forEach((val, idx) => {
        const bar = document.createElement('div');
        bar.className = 'sort-bar';
        bar.style.height = `${val}%`;
        if (allSorted) bar.classList.add('sorted');
        else if (highlight.includes(idx)) {
          bar.classList.add(type === 'swap' ? 'swapping' : 'comparing');
        }
        barsEl.appendChild(bar);
      });
    }

    function stopSort() {
      if (timerId) clearTimeout(timerId);
      timerId = null;
      running = false;
      paused = false;
      runBtn.disabled = false;
      pauseBtn.disabled = true;
      pauseBtn.textContent = '⏸ Pause';
    }

    function startSort() {
      if (running) return;
      const trace = global.DSAAlgorithms.getSortTrace(array, algo);
      running = true;
      paused = false;
      runBtn.disabled = true;
      pauseBtn.disabled = false;
      statusEl.className = 'status-banner';
      statusEl.textContent = `Sorting ${array.length} elements using ${algo.toUpperCase()} Sort...`;

      let idx = 0;
      function step() {
        if (!running) return;
        if (paused) {
          timerId = setTimeout(step, 80);
          return;
        }
        if (idx < trace.frames.length) {
          const frame = trace.frames[idx++];
          renderBars(frame.array, frame.indices, frame.type, false);
          compEl.textContent = String(frame.comparisons);
          swapsEl.textContent = String(frame.swaps);
          if (frame.type === 'swap') global.ArenaStorage.playTone(260 + frame.array[frame.indices[0]] * 4, 0.03);
          timerId = setTimeout(step, speedMs);
        } else {
          array = trace.sorted;
          renderBars(array, [], '', true);
          stopSort();
          statusEl.className = 'status-banner success';
          statusEl.textContent = `Completed! ${trace.comparisons} comparisons, ${trace.swaps} swaps.`;
          global.ArenaStorage.updateHighScore('sorting', trace.comparisons, 'min');
          global.ArenaStorage.markGameCleared('sorting', 50);
          onProgress();
        }
      }
      step();
    }

    container.querySelector('#sort-algo').addEventListener('change', (e) => {
      algo = e.target.value;
      updateInfo();
    });
    container.querySelector('#sort-size').addEventListener('input', (e) => {
      stopSort();
      size = Number(e.target.value);
      lenEl.textContent = String(size);
      array = randomArray(size);
      renderBars(array);
    });
    container.querySelector('#sort-speed').addEventListener('input', (e) => {
      speedMs = Math.max(4, 95 - Number(e.target.value));
    });
    runBtn.addEventListener('click', startSort);
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? '▶ Resume' : '⏸ Pause';
    });
    container.querySelector('#sort-shuffle').addEventListener('click', () => {
      stopSort();
      array = randomArray(size);
      compEl.textContent = '0';
      swapsEl.textContent = '0';
      renderBars(array);
      statusEl.className = 'status-banner';
      statusEl.textContent = 'Array shuffled. Ready for battle!';
    });

    array = randomArray(size);
    updateInfo();
    renderBars(array);
    return () => stopSort();
  }

  global.SortingGame = { mount };
})(window);
