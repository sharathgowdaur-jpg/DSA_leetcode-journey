(function (global) {
  const STORAGE_KEY = 'dsa_gaming_arena_v1';

  const DEFAULT_STATE = {
    soundEnabled: true,
    xp: 0,
    highScores: {
      maze: null,
      sorting: null,
      hanoi: null,
      snake: 0,
      nqueens: null,
      binarySearch: null,
      warriorBosses: []
    },
    clearedGames: {}
  };

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_STATE,
        ...parsed,
        highScores: { ...DEFAULT_STATE.highScores, ...(parsed.highScores || {}) },
        clearedGames: { ...(parsed.clearedGames || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/private-mode storage errors gracefully
    }
  }

  function addXP(amount) {
    const state = loadState();
    state.xp = Math.max(0, (state.xp || 0) + amount);
    saveState(state);
    return state.xp;
  }

  function markGameCleared(gameId, xpReward = 50) {
    const state = loadState();
    const firstTime = !state.clearedGames[gameId];
    state.clearedGames[gameId] = true;
    if (firstTime) {
      state.xp = (state.xp || 0) + xpReward;
    }
    saveState(state);
    return { state, firstTime };
  }

  function updateHighScore(key, value, mode = 'max') {
    const state = loadState();
    const prev = state.highScores[key];
    let updated = false;
    if (prev === null || prev === undefined) {
      state.highScores[key] = value;
      updated = true;
    } else if (mode === 'max' && value > prev) {
      state.highScores[key] = value;
      updated = true;
    } else if (mode === 'min' && value < prev) {
      state.highScores[key] = value;
      updated = true;
    }
    saveState(state);
    return { updated, best: state.highScores[key] };
  }

  function resetAll() {
    const fresh = structuredClone(DEFAULT_STATE);
    saveState(fresh);
    return fresh;
  }

  function getRank(xp) {
    if (xp >= 1500) return 'Grandmaster';
    if (xp >= 800) return 'Architect';
    if (xp >= 400) return 'Strategist';
    if (xp >= 150) return 'Apprentice';
    return 'Initiate';
  }

  // Lightweight Web Audio sound effects (no external audio files)
  let audioCtx = null;
  function playTone(freq = 440, duration = 0.07, type = 'sine') {
    const state = loadState();
    if (!state.soundEnabled) return;
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Audio optional
    }
  }

  global.ArenaStorage = {
    loadState,
    saveState,
    addXP,
    markGameCleared,
    updateHighScore,
    resetAll,
    getRank,
    playTone
  };
})(typeof window !== 'undefined' ? window : globalThis);
