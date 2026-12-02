(function (global) {
  const GAMES = [
    {
      id: 'maze',
      title: 'Algorithm Maze Runner',
      icon: '🧭',
      badge: 'BFS • DFS • Dijkstra',
      badgeClass: 'badge-blue',
      accent: 'rgba(0, 180, 216, 0.18)',
      border: '#00b4d8',
      desc: 'Generate randomized mazes, toggle custom walls, and watch BFS, DFS, and Dijkstra race to the target.',
      instructions: [
        'Click any grid cell to place or remove walls.',
        'Select BFS, DFS, or Dijkstra and adjust the animation speed.',
        'Click Visualize to watch frontier exploration and shortest path reconstruction.'
      ],
      scoreLabel: (s) => (s.highScores.maze != null ? `Best Visited: ${s.highScores.maze}` : 'Not cleared yet'),
      mount: (c, i, cb) => global.MazeGame.mount(c, i, cb)
    },
    {
      id: 'sorting',
      title: 'Sorting Battle',
      icon: '📊',
      badge: '6 Sorting Algos',
      badgeClass: 'badge-purple',
      accent: 'rgba(168, 85, 247, 0.2)',
      border: '#a855f7',
      desc: 'Compare Bubble, Selection, Insertion, Merge, Quick, and Heap Sort with live comparisons and swaps.',
      instructions: [
        'Choose one of the 6 classic sorting algorithms.',
        'Adjust array size and animation speed sliders.',
        'Press Battle Sort to watch real-time comparisons and swaps.'
      ],
      scoreLabel: (s) => (s.highScores.sorting != null ? `Min Comps: ${s.highScores.sorting}` : 'Not cleared yet'),
      mount: (c, i, cb) => global.SortingGame.mount(c, i, cb)
    },
    {
      id: 'hanoi',
      title: 'Tower of Hanoi',
      icon: '🗼',
      badge: 'Recursion • 2ⁿ-1',
      badgeClass: 'badge-gold',
      accent: 'rgba(251, 191, 36, 0.18)',
      border: '#fbbf24',
      desc: 'Move disks across pegs following strict size rules, inspect recursive call traces, or trigger Auto-Solve.',
      instructions: [
        'Click a source peg to select its top disk, then click a destination peg.',
        'Larger disks can never be placed on top of smaller disks.',
        'Use Auto-Solve to watch the optimal recursive solution.'
      ],
      scoreLabel: (s) => (s.highScores.hanoi != null ? `Best Moves: ${s.highScores.hanoi}` : 'Not cleared yet'),
      mount: (c, i, cb) => global.HanoiGame.mount(c, i, cb)
    },
    {
      id: 'snake',
      title: 'DSA Snake',
      icon: '🐍',
      badge: 'FIFO Queue • Grid',
      badgeClass: 'badge-green',
      accent: 'rgba(16, 185, 129, 0.18)',
      border: '#10b981',
      desc: 'Classic arcade powered by a FIFO Queue. Watch head enqueue and tail dequeue with increasing speed.',
      instructions: [
        'Press Start and steer using Arrow Keys, WASD, or the mobile D-pad.',
        'Eat gold nodes to grow the queue and increase speed.',
        'Avoid hitting walls or your own body!'
      ],
      scoreLabel: (s) => `High Score: ${s.highScores.snake || 0}`,
      mount: (c, i, cb) => global.SnakeGame.mount(c, i, cb)
    },
    {
      id: 'nqueens',
      title: 'N-Queens Challenge',
      icon: '♛',
      badge: 'Backtracking',
      badgeClass: 'badge-purple',
      accent: 'rgba(168, 85, 247, 0.2)',
      border: '#a855f7',
      desc: 'Place N Queens with zero row, column, or diagonal conflicts — or watch Backtracking solve it live.',
      instructions: [
        'Click any square on the N×N board to place or remove a Queen.',
        'Conflicting queens highlight automatically in rose red.',
        'Click Visualize Backtracking to see pruning and recursion in action.'
      ],
      scoreLabel: (s) => (s.highScores.nqueens != null ? `Max N Solved: ${s.highScores.nqueens}×${s.highScores.nqueens}` : 'Not cleared yet'),
      mount: (c, i, cb) => global.NQueensGame.mount(c, i, cb)
    },
    {
      id: 'binary-search',
      title: 'Binary Search Treasure Hunt',
      icon: '🔍',
      badge: 'O(log n) Search',
      badgeClass: 'badge-blue',
      accent: 'rgba(0, 180, 216, 0.18)',
      border: '#00b4d8',
      desc: 'Halve the search space each turn to uncover the hidden treasure within the optimal log₂(N) bound.',
      instructions: [
        'Enter a number or click any active node in the range track.',
        'Each probe eliminates half of the remaining candidates.',
        'Use Suggest Midpoint if you want to verify the optimal binary split.'
      ],
      scoreLabel: (s) => (s.highScores.binarySearch != null ? `Best Attempts: ${s.highScores.binarySearch}` : 'Not cleared yet'),
      mount: (c, i, cb) => global.BinarySearchGame.mount(c, i, cb)
    },
    {
      id: 'warrior',
      title: 'DSA Warrior',
      icon: '⚔️',
      badge: 'Repo RPG • Bosses',
      badgeClass: 'badge-gold',
      accent: 'rgba(251, 191, 36, 0.18)',
      border: '#fbbf24',
      desc: 'Unlock algorithm territories from verified repository solutions and defeat bosses in complexity battles.',
      instructions: [
        'Your Warrior Level and Territories unlock from verified repo stats (Python3 + SQL).',
        'Challenge unlocked Territory Bosses and answer DSA questions to deal damage.',
        'Defeat all 4 bosses to earn the Boss Slayer achievement!'
      ],
      scoreLabel: (s) => `Bosses: ${(s.highScores.warriorBosses || []).length}/4`,
      mount: (c, i, cb) => global.WarriorGame.mount(c, i, cb, repoStats)
    }
  ];

  let repoStats = {
    totals: { python3: 124, sql: 12, easy: 107, medium: 23, hard: 6, all: 136 }
  };
  let activeCleanup = null;
  let currentGame = null;

  const hubView = document.getElementById('hub-view');
  const stageView = document.getElementById('stage-view');
  const gamesGrid = document.getElementById('games-grid');
  const gameContainer = document.getElementById('game-container');
  const gameInfoPanel = document.getElementById('game-info-panel');
  const stageTitle = document.getElementById('stage-title');
  const stageBadge = document.getElementById('stage-algo-badge');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');

  async function loadRepoStats() {
    try {
      const resp = await fetch('assets/data/stats.json', { cache: 'no-store' });
      if (resp.ok) {
        repoStats = await resp.json();
      }
    } catch {
      // Fallback to verified default snapshot if opened via file://
    }
    refreshDashboardStats();
  }

  function refreshDashboardStats() {
    const state = global.ArenaStorage.loadState();
    const t = repoStats.totals || { python3: 124, sql: 12, easy: 107, medium: 23, hard: 6, all: 136 };
    const profile = global.DSAAlgorithms.computeWarriorProfile(repoStats, state.xp);
    const clearedCount = Object.keys(state.clearedGames || {}).filter((k) => state.clearedGames[k]).length;

    document.getElementById('stat-total').textContent = String(t.all);
    document.getElementById('stat-lang-split').textContent = `${t.python3} Python • ${t.sql} SQL`;
    document.getElementById('stat-diff-split').textContent = `${t.easy} / ${t.medium} / ${t.hard}`;
    document.getElementById('stat-arena-xp').textContent = String(profile.totalXP);
    document.getElementById('stat-arena-rank').textContent = `Lv.${profile.level} • ${global.ArenaStorage.getRank(state.xp)}`;
    document.getElementById('stat-games-cleared').textContent = `${clearedCount} / ${GAMES.length}`;

    renderCards();
  }

  function renderCards() {
    const state = global.ArenaStorage.loadState();
    gamesGrid.innerHTML = '';
    GAMES.forEach((g) => {
      const cleared = Boolean(state.clearedGames && state.clearedGames[g.id]);
      const card = document.createElement('article');
      card.className = 'game-card';
      card.style.setProperty('--card-accent', g.accent);
      card.style.setProperty('--card-border', g.border);
      card.innerHTML = `
        <div class="game-card-top">
          <div class="game-icon">${g.icon}</div>
          <span class="badge ${g.badgeClass}">${g.badge}</span>
        </div>
        <h3>${g.title} ${cleared ? '✅' : ''}</h3>
        <p>${g.desc}</p>
        <div class="game-card-meta">
          <span class="game-card-score">${g.scoreLabel(state)}</span>
          <span style="color:#f8fafc;font-weight:600;">Play →</span>
        </div>
      `;
      card.addEventListener('click', () => launchGame(g.id));
      gamesGrid.appendChild(card);
    });
  }

  function launchGame(gameId, updateHash = true) {
    const game = GAMES.find((g) => g.id === gameId);
    if (!game) return;
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
    currentGame = game;
    hubView.classList.add('hidden');
    stageView.classList.remove('hidden');
    stageTitle.textContent = `${game.icon} ${game.title}`;
    stageBadge.textContent = game.badge;
    stageBadge.className = `badge ${game.badgeClass}`;

    if (updateHash) {
      window.location.hash = `game=${game.id}`;
    }

    activeCleanup = game.mount(gameContainer, gameInfoPanel, refreshDashboardStats);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showHub(updateHash = true) {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
    currentGame = null;
    stageView.classList.add('hidden');
    hubView.classList.remove('hidden');
    if (updateHash) {
      window.location.hash = 'home';
    }
    refreshDashboardStats();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function updateSoundBtn() {
    const state = global.ArenaStorage.loadState();
    const btn = document.getElementById('btn-sound');
    btn.setAttribute('aria-pressed', String(state.soundEnabled));
    btn.innerHTML = `<span class="icon">${state.soundEnabled ? '🔊' : '🔇'}</span> <span class="hide-sm">${state.soundEnabled ? 'Sound' : 'Muted'}</span>`;
  }

  document.getElementById('btn-sound').addEventListener('click', () => {
    const state = global.ArenaStorage.loadState();
    state.soundEnabled = !state.soundEnabled;
    global.ArenaStorage.saveState(state);
    updateSoundBtn();
  });

  document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);
  document.getElementById('btn-stage-fullscreen').addEventListener('click', toggleFullscreen);
  document.getElementById('btn-back-hub').addEventListener('click', () => showHub(true));
  document.getElementById('nav-home').addEventListener('click', (e) => {
    e.preventDefault();
    showHub(true);
  });

  document.querySelectorAll('[data-launch]').forEach((btn) => {
    btn.addEventListener('click', () => launchGame(btn.dataset.launch));
  });

  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    global.ArenaStorage.resetAll();
    refreshDashboardStats();
  });

  document.getElementById('btn-instructions').addEventListener('click', () => {
    if (!currentGame) return;
    modalTitle.textContent = `${currentGame.icon} ${currentGame.title} — Instructions`;
    modalBody.innerHTML = `
      <p>${currentGame.desc}</p>
      <ul>${currentGame.instructions.map((item) => `<li>${item}</li>`).join('')}</ul>
    `;
    modalBackdrop.classList.remove('hidden');
  });

  document.getElementById('btn-close-modal').addEventListener('click', () => modalBackdrop.classList.add('hidden'));
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) modalBackdrop.classList.add('hidden');
  });

  function handleRoute() {
    const hash = window.location.hash || '';
    const params = new URLSearchParams(window.location.search);
    const queryGame = params.get('game');
    const hashMatch = hash.match(/game=([a-z-]+)/);
    const target = queryGame || (hashMatch ? hashMatch[1] : null);
    if (target && GAMES.some((g) => g.id === target)) {
      launchGame(target, false);
    } else {
      showHub(false);
    }
  }

  window.addEventListener('hashchange', handleRoute);

  updateSoundBtn();
  loadRepoStats().then(handleRoute);
})(window);
