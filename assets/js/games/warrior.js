(function (global) {
  const TERRITORIES = [
    {
      id: 'array-citadel',
      name: 'Array Citadel',
      reqSolved: 10,
      boss: 'Sentinel of Indices',
      hp: 60,
      question: 'What is the time complexity of finding two numbers summing to target using a Hash Map?',
      options: ['O(n²)', 'O(n)', 'O(log n)', 'O(n log n)'],
      answer: 1
    },
    {
      id: 'tree-sanctum',
      name: 'Binary Tree Sanctum',
      reqSolved: 50,
      boss: 'Hydra of Recursion',
      hp: 80,
      question: 'Which traversal of a Binary Search Tree yields elements in non-decreasing sorted order?',
      options: ['Preorder', 'Postorder', 'Inorder', 'Level-order'],
      answer: 2
    },
    {
      id: 'sql-vault',
      name: 'Relational SQL Vault',
      reqSolved: 90,
      boss: 'Golem of Joins',
      hp: 90,
      question: 'Which clause filters aggregated groups after GROUP BY has been computed?',
      options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
      answer: 1
    },
    {
      id: 'dp-abyss',
      name: 'Dynamic Programming Abyss',
      reqSolved: 120,
      boss: 'Chronos, Weaver of States',
      hp: 100,
      question: 'Distinct Subsequences (LeetCode 115) optimizes overlapping subproblems using:',
      options: ['2D Memoization / Tabulation', 'Greedy choice only', 'Union-Find', 'Topological Sort'],
      answer: 0
    }
  ];

  function mount(container, infoPanel, onProgress, repoStats) {
    let activeBattle = null;
    let bossHP = 0;
    let playerHP = 100;

    function getProfile() {
      const state = global.ArenaStorage.loadState();
      return {
        state,
        profile: global.DSAAlgorithms.computeWarriorProfile(repoStats, state.xp)
      };
    }

    function render() {
      const { state, profile } = getProfile();
      const defeated = state.highScores.warriorBosses || [];

      infoPanel.innerHTML = `
        <h3>⚔️ DSA Warrior</h3>
        <div class="info-block">
          <p>Your Warrior Level scales directly from your <strong>verified repository solutions</strong> (${profile.solved.all} total) plus Arena XP!</p>
        </div>
        <div class="info-block">
          <h3>Verified XP Formula</h3>
          <div class="complexity-grid">
            <div class="complexity-box"><span>Easy (${profile.solved.easy})</span><code>× 10 XP</code></div>
            <div class="complexity-box"><span>Medium (${profile.solved.medium})</span><code>× 25 XP</code></div>
            <div class="complexity-box"><span>Hard (${profile.solved.hard})</span><code>× 60 XP</code></div>
            <div class="complexity-box"><span>Arena XP</span><code>+${profile.arenaXP} XP</code></div>
          </div>
        </div>
        <div class="info-block">
          <h3>Achievements</h3>
          <p>🏅 Centurion (100+ Solved): ${profile.solved.all >= 100 ? '✅ Unlocked' : '🔒'}</p>
          <p>🗄️ Polyglot (Python + SQL): ${profile.solved.sql > 0 ? '✅ Unlocked' : '🔒'}</p>
          <p>👑 Boss Slayer: ${defeated.length} / ${TERRITORIES.length}</p>
        </div>
      `;

      container.innerHTML = `
        <div class="telemetry-bar">
          <div class="telemetry-pill">Level:<strong id="war-lvl">${profile.level}</strong></div>
          <div class="telemetry-pill">Total XP:<strong id="war-xp">${profile.totalXP}</strong></div>
          <div class="telemetry-pill">Verified Solved:<strong>${profile.solved.all}</strong></div>
          <div class="telemetry-pill">Bosses Defeated:<strong>${defeated.length}/${TERRITORIES.length}</strong></div>
        </div>

        <div class="warrior-territories" id="war-territories"></div>
        <div id="war-battle-slot"></div>
      `;

      const tGrid = container.querySelector('#war-territories');
      TERRITORIES.forEach((t) => {
        const unlocked = profile.solved.all >= t.reqSolved;
        const isDefeated = defeated.includes(t.id);
        const card = document.createElement('div');
        card.className = `territory-card ${isDefeated ? 'defeated' : unlocked ? 'unlocked' : 'locked'}`;
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${t.name}</strong>
            <span>${isDefeated ? '👑' : unlocked ? '⚔️' : '🔒'}</span>
          </div>
          <small style="color:#94a3b8;">Boss: ${t.boss}</small>
          <small style="color:#64748b;">Requires: ${t.reqSolved} solved</small>
          <button class="btn btn-sm ${isDefeated ? 'btn-gold' : 'btn-primary'}" ${unlocked ? '' : 'disabled'}>
            ${isDefeated ? 'Rematch Boss' : unlocked ? 'Challenge Boss' : 'Locked'}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => startBattle(t));
        tGrid.appendChild(card);
      });

      if (activeBattle) renderBattle();
    }

    function startBattle(territory) {
      activeBattle = territory;
      bossHP = territory.hp;
      playerHP = 100;
      renderBattle();
    }

    function renderBattle() {
      const slot = container.querySelector('#war-battle-slot');
      if (!slot || !activeBattle) return;
      slot.innerHTML = `
        <div class="battle-arena">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>⚔️ ${activeBattle.boss}</strong>
            <span class="badge badge-gold">HP: ${bossHP} / ${activeBattle.hp}</span>
          </div>
          <div class="hp-bar-wrap"><div class="hp-bar boss" style="width:${(bossHP / activeBattle.hp) * 100}%"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#94a3b8;">
            <span>Warrior HP</span><span>${playerHP} / 100</span>
          </div>
          <div class="hp-bar-wrap"><div class="hp-bar" style="width:${playerHP}%"></div></div>

          <p style="margin-top:10px;font-weight:600;">${activeBattle.question}</p>
          <div class="quiz-options" id="war-options"></div>
          <div class="status-banner" id="war-battle-msg">Choose the correct algorithmic strike!</div>
        </div>
      `;

      const optsEl = slot.querySelector('#war-options');
      const msgEl = slot.querySelector('#war-battle-msg');

      activeBattle.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-outline';
        btn.style.justifyContent = 'flex-start';
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          if (idx === activeBattle.answer) {
            bossHP = 0;
            global.ArenaStorage.playTone(680, 0.14);
            const state = global.ArenaStorage.loadState();
            const bosses = state.highScores.warriorBosses || [];
            if (!bosses.includes(activeBattle.id)) {
              bosses.push(activeBattle.id);
              state.highScores.warriorBosses = bosses;
              global.ArenaStorage.saveState(state);
              global.ArenaStorage.addXP(100);
            }
            if (bosses.length >= TERRITORIES.length) {
              global.ArenaStorage.markGameCleared('warrior', 100);
            } else {
              global.ArenaStorage.markGameCleared('warrior', 40);
            }
            onProgress();
            activeBattle = null;
            render();
            const newSlot = container.querySelector('#war-battle-slot');
            if (newSlot) {
              newSlot.innerHTML = `<div class="status-banner success">🏆 Boss Defeated! +100 Arena XP earned!</div>`;
            }
          } else {
            playerHP = Math.max(0, playerHP - 35);
            global.ArenaStorage.playTone(170, 0.1, 'sawtooth');
            if (playerHP === 0) {
              msgEl.className = 'status-banner error';
              msgEl.textContent = 'You fell in battle! Study the complexity and challenge again.';
              optsEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
            } else {
              renderBattle();
              const refreshedMsg = container.querySelector('#war-battle-msg');
              if (refreshedMsg) {
                refreshedMsg.className = 'status-banner warn';
                refreshedMsg.textContent = 'Incorrect strike! Boss counter-attacked (-35 HP). Try again!';
              }
            }
          }
        });
        optsEl.appendChild(btn);
      });
    }

    render();
    return () => { activeBattle = null; };
  }

  global.WarriorGame = { mount };
})(window);
