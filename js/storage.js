/**
 * Player stats, HP (10 lives), rank persistence, and device-based identification in localStorage.
 */
window.BawiboStorage = (() => {
  const MAX_HP = 10;
  const DEVICE_ID_KEY = 'bawibo_device_id_v1';
  const KEY_PREFIX = 'bawibo_stats_v2_';
  const LAST_ID_KEY = 'bawibo_last_player_id_v1';

  function getDeviceId() {
    let deviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      const rand = Math.random().toString(36).slice(2, 10);
      const ts = Date.now().toString(36);
      deviceId = `dev_${ts}_${rand}`;
      localStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  }

  function getStorageKey(playerId) {
    return `${KEY_PREFIX}${getDeviceId()}_${playerId}`;
  }

  function getLastPlayerId() {
    return localStorage.getItem(LAST_ID_KEY) || '';
  }

  function setLastPlayerId(id) {
    if (id) localStorage.setItem(LAST_ID_KEY, id);
  }

  function defaultStats() {
    return {
      wins: 0,
      losses: 0,
      draws: 0,
      bestStreak: 0,
      currentMultiStreak: 0,
      hp: MAX_HP
    };
  }

  function getStats(playerId) {
    if (!playerId) return defaultStats();
    try {
      const raw = localStorage.getItem(getStorageKey(playerId));
      if (!raw) return defaultStats();
      const parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        losses: Number(parsed.losses) || 0,
        draws: Number(parsed.draws) || 0,
        bestStreak: Number(parsed.bestStreak) || 0,
        currentMultiStreak: Number(parsed.currentMultiStreak) || 0,
        hp: typeof parsed.hp === 'number' ? Math.max(0, Math.min(MAX_HP, parsed.hp)) : MAX_HP
      };
    } catch {
      return defaultStats();
    }
  }

  function saveStats(playerId, stats) {
    if (!playerId) return;
    localStorage.setItem(getStorageKey(playerId), JSON.stringify(stats));
  }

  function recordResult(playerId, outcome, streakOverride = null, deductHpOnLose = false) {
    const stats = getStats(playerId);
    if (outcome === 'win') {
      stats.wins += 1;
      stats.currentMultiStreak += 1;
      const streakToCheck = streakOverride !== null ? streakOverride : stats.currentMultiStreak;
      if (streakToCheck > stats.bestStreak) {
        stats.bestStreak = streakToCheck;
      }
    } else if (outcome === 'lose') {
      stats.losses += 1;
      stats.currentMultiStreak = 0;
      if (deductHpOnLose) {
        stats.hp = Math.max(0, stats.hp - 1);
      }
    } else if (outcome === 'draw') {
      stats.draws += 1;
    }
    saveStats(playerId, stats);
    return stats;
  }

  function restoreHp(playerId) {
    const stats = getStats(playerId);
    stats.hp = MAX_HP;
    saveStats(playerId, stats);
    return stats;
  }

  function formatRecord(stats) {
    return `${stats.wins}승 ${stats.losses}패 ${stats.draws}무`;
  }

  /**
   * Returns military rank info based on highest achieved win streak (persists permanently).
   * 0: 이등병, 1: 일병, 2~3: 상병, 4: 병장, 5: 별1개, 6: 별2개, 7+: 별3개
   */
  function getRankInfo(bestStreak) {
    const s = Number(bestStreak) || 0;
    if (s >= 7) return { key: 'star3', name: '별 3개', tier: 6, stars: 3, bars: 0 };
    if (s >= 6) return { key: 'star2', name: '별 2개', tier: 5, stars: 2, bars: 0 };
    if (s >= 5) return { key: 'star1', name: '별 1개', tier: 4, stars: 1, bars: 0 };
    if (s >= 4) return { key: 'sergeant', name: '병장', tier: 3, stars: 0, bars: 4 };
    if (s >= 2) return { key: 'corporal', name: '상병', tier: 2, stars: 0, bars: 3 };
    if (s >= 1) return { key: 'private1', name: '일병', tier: 1, stars: 0, bars: 2 };
    return { key: 'private2', name: '이등병', tier: 0, stars: 0, bars: 1 };
  }

  function getRankBadgeSvg(rankInfo) {
    if (rankInfo.stars > 0) {
      const starPositions =
        rankInfo.stars === 1
          ? [24]
          : rankInfo.stars === 2
          ? [16, 32]
          : [10, 24, 38];
      const starsSvg = starPositions
        .map(
          (cx) =>
            `<polygon points="${cx},15 ${cx + 2.2},21 ${cx + 8},21.5 ${cx + 3.4},25.2 ${cx + 5},31 ${cx},27.5 ${cx - 5},31 ${cx - 3.4},25.2 ${cx - 8},21.5 ${cx - 2.2},21" fill="#FFD43B" stroke="#B07D00" stroke-width="1"/>`
        )
        .join('');
      return `
        <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-label="${rankInfo.name}">
          <rect x="2" y="6" width="44" height="36" rx="8" fill="#1d2b53" stroke="#FFD43B" stroke-width="2.5"/>
          ${starsSvg}
        </svg>
      `;
    }

    const barCount = rankInfo.bars;
    const totalHeight = barCount * 4 + (barCount - 1) * 3;
    const startY = (48 - totalHeight) / 2;
    let barsSvg = '';
    for (let i = 0; i < barCount; i++) {
      const y = startY + i * 7;
      barsSvg += `<rect x="11" y="${y}" width="26" height="4" rx="2" fill="#74c0fc"/>`;
    }
    return `
      <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-label="${rankInfo.name}">
        <rect x="2" y="6" width="44" height="36" rx="8" fill="#18223d" stroke="#5b7cfa" stroke-width="2"/>
        ${barsSvg}
      </svg>
    `;
  }

  return {
    MAX_HP,
    getDeviceId,
    getLastPlayerId,
    setLastPlayerId,
    getStats,
    saveStats,
    recordResult,
    restoreHp,
    formatRecord,
    getRankInfo,
    getRankBadgeSvg
  };
})();
