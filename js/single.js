/**
 * Single-Player 7-Win Streak Mode with 5 HP (Lives)
 */
window.BawiboSingle = (() => {
  const { RPS_LIST, RPS_LABELS, RPS_SVGS, AI_CHARACTERS, judgeRPS } = window.BawiboAssets;

  const TARGET_STREAK = 7;

  let active = false;
  let playerId = '';
  let currentStreak = 0; // 0 = challenging stage 1 (1연승 도전), 6 = challenging stage 7 (7연승 도전)
  let myChoice = null;
  let oppChoice = null;
  let timeLeft = 10;
  let spinTimer = null;
  let countdownTimer = null;
  let nextStageTimer = null;
  let roundResolved = false;

  // Callbacks injected by app.js
  let ui = null;

  function init(uiHelpers) {
    ui = uiHelpers;
  }

  function start(id) {
    const stats = window.BawiboStorage.getStats(id);
    if (stats.hp <= 0) {
      window.BawiboAudio.hpEmpty();
      ui.toast('체력(HP)이 0입니다! 퀴즈를 풀어 체력을 회복한 뒤 다시 도전하세요.', 'error');
      return false;
    }
    playerId = id;
    currentStreak = 0;
    active = true;
    ui.showScreen('game');
    startRound();
    return true;
  }

  function stop() {
    active = false;
    clearAllTimers();
  }

  function clearAllTimers() {
    if (spinTimer) { clearInterval(spinTimer); spinTimer = null; }
    if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
    if (nextStageTimer) { clearInterval(nextStageTimer); nextStageTimer = null; }
  }

  function getCurrentAI() {
    const idx = Math.min(currentStreak, AI_CHARACTERS.length - 1);
    return AI_CHARACTERS[idx];
  }

  function updateTopBar() {
    const stats = window.BawiboStorage.getStats(playerId);
    const ai = getCurrentAI();
    const maxHp = window.BawiboStorage.MAX_HP;
    ui.setGameHeader({
      modeLabel: `싱글 ${TARGET_STREAK}연승`,
      playerId,
      recordText: `${window.BawiboStorage.formatRecord(stats)} · ${currentStreak}연승`,
      oppName: ai.name,
      oppSub: `${ai.stage}연승 도전 (${ai.title})`,
      oppAvatarSvg: ai.avatarSvg,
      timeLeft,
      hp: stats.hp,
      maxHp
    });
  }

  function startRound() {
    if (!active) return;
    clearAllTimers();
    myChoice = null;
    oppChoice = null;
    roundResolved = false;
    timeLeft = 10;

    updateTopBar();
    ui.resetArenaForRound(playerId, getCurrentAI().name);
    ui.showBottomMenu('rps');
    window.BawiboAudio.roundStart();

    // Start spinning random RPS images on both sides
    let spinIdx = 0;
    spinTimer = setInterval(() => {
      spinIdx = (spinIdx + 1) % 3;
      const leftPick = RPS_LIST[Math.floor(Math.random() * 3)];
      const rightPick = RPS_LIST[(spinIdx + Math.floor(Math.random() * 2)) % 3];
      if (!myChoice) {
        ui.setLeftDisplay(RPS_SVGS[leftPick], '선택 중...');
      }
      ui.setRightDisplay(RPS_SVGS[rightPick], '고민 중...');
      window.BawiboAudio.spinTick(spinIdx);
    }, 95);

    // 10-second choice timer
    countdownTimer = setInterval(() => {
      timeLeft -= 1;
      ui.updateTimer(timeLeft);
      if (timeLeft <= 5 && timeLeft > 0) {
        window.BawiboAudio.tick(timeLeft);
      }
      if (timeLeft <= 0) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        if (!roundResolved) {
          resolveRound(true);
        }
      }
    }, 1000);
  }

  function selectChoice(choice) {
    if (!active || roundResolved || myChoice) return;
    window.BawiboAudio.rpsSelect();
    myChoice = choice;
    oppChoice = RPS_LIST[Math.floor(Math.random() * 3)];
    ui.highlightSelectedChoice(choice);
    resolveRound(false);
  }

  function resolveRound(isTimeout) {
    if (roundResolved) return;
    roundResolved = true;
    clearAllTimers();

    if (isTimeout && !myChoice) {
      oppChoice = RPS_LIST[Math.floor(Math.random() * 3)];
      ui.setLeftDisplay(
        `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#2b1929" stroke="#ff5c7a" stroke-width="4"/><text x="60" y="72" text-anchor="middle" font-size="40">⏰</text></svg>`,
        '시간 초과!'
      );
      ui.setRightDisplay(RPS_SVGS[oppChoice], RPS_LABELS[oppChoice]);
    } else {
      ui.setLeftDisplay(RPS_SVGS[myChoice], RPS_LABELS[myChoice]);
      ui.setRightDisplay(RPS_SVGS[oppChoice], RPS_LABELS[oppChoice]);
    }

    ui.stopSpinning();
    ui.disableRpsButtons(true);

    const outcome = isTimeout && !myChoice ? 'lose' : judgeRPS(myChoice, oppChoice);

    if (outcome === 'win') {
      const prevTier = window.BawiboStorage.getRankInfo(
        window.BawiboStorage.getStats(playerId).bestStreak
      ).tier;
      currentStreak += 1;
      const updatedStats = window.BawiboStorage.recordResult(playerId, 'win', currentStreak, false);
      const newRank = window.BawiboStorage.getRankInfo(updatedStats.bestStreak);

      window.BawiboAudio.win();
      if (newRank.tier > prevTier) {
        setTimeout(() => window.BawiboAudio.rankUp(), 260);
        ui.toast(`계급 진급! [${newRank.name}] 마크를 획득했습니다!`, 'success');
      }
      ui.setCardOutcomes('winner', 'loser');

      if (currentStreak >= TARGET_STREAK) {
        ui.showResult('win', '승리!', `${currentStreak}연승 대업 달성!`, '전설의 챔피언 무대로 이동합니다!');
        updateTopBar();
        setTimeout(() => {
          if (!active) return;
          active = false;
          ui.showChampionScreen(playerId);
        }, 1500);
        return;
      }

      let waitSec = 4;
      ui.showResult('win', '승리', `${currentStreak}연승!`, `${waitSec}초 후 다음 도전자 등장`);
      updateTopBar();

      nextStageTimer = setInterval(() => {
        waitSec -= 1;
        if (!active) { clearInterval(nextStageTimer); return; }
        if (waitSec <= 0) {
          clearInterval(nextStageTimer);
          nextStageTimer = null;
          startRound();
        } else {
          ui.updateResultSub(`${waitSec}초 후 다음 도전자 등장`);
        }
      }, 1000);
    } else if (outcome === 'draw') {
      window.BawiboStorage.recordResult(playerId, 'draw', null, false);
      window.BawiboAudio.draw();
      ui.setCardOutcomes('locked', 'locked');

      let waitSec = 3;
      ui.showResult('draw', '무승부', `현재 ${currentStreak}연승 유지`, `${waitSec}초 후 재대결`);
      updateTopBar();

      nextStageTimer = setInterval(() => {
        waitSec -= 1;
        if (!active) { clearInterval(nextStageTimer); return; }
        if (waitSec <= 0) {
          clearInterval(nextStageTimer);
          nextStageTimer = null;
          startRound();
        } else {
          ui.updateResultSub(`${waitSec}초 후 재대결`);
        }
      }, 1000);
    } else {
      // Loss: deduct 1 HP and reset streak
      const lostAt = currentStreak + 1;
      const updatedStats = window.BawiboStorage.recordResult(playerId, 'lose', null, true);

      if (updatedStats.hp <= 0) {
        window.BawiboAudio.hpEmpty();
      } else if (isTimeout && !myChoice) {
        window.BawiboAudio.timeout();
      } else {
        window.BawiboAudio.lose();
      }

      ui.setCardOutcomes('loser', 'winner');

      const hpMsg = updatedStats.hp <= 0
        ? '체력(HP)이 모두 소진되어 싱글게임이 비활성화되었습니다!'
        : `남은 체력(HP): ${updatedStats.hp}/${window.BawiboStorage.MAX_HP}`;
      const subMsg = isTimeout && !myChoice
        ? `10초 초과 패배 (${lostAt}연승 실패) · ${hpMsg}`
        : `${lostAt}연승 도전 실패 · ${hpMsg}`;

      ui.showResult('lose', '패배', '연승 초기화', subMsg);
      currentStreak = 0;
      updateTopBar();
      ui.showBottomMenu('single-lose', { hpZero: updatedStats.hp <= 0 });
    }
  }

  function retryFromStart() {
    if (!playerId) return;
    const stats = window.BawiboStorage.getStats(playerId);
    if (stats.hp <= 0) {
      window.BawiboAudio.hpEmpty();
      ui.toast('체력(HP)이 없습니다! 퀴즈를 풀어 체력을 회복하세요.', 'error');
      return;
    }
    currentStreak = 0;
    active = true;
    startRound();
  }

  return {
    init,
    start,
    stop,
    selectChoice,
    retryFromStart
  };
})();
