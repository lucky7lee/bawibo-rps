/**
 * Main Application Controller & UI Renderer
 */
(() => {
  const { RPS_SVGS } = window.BawiboAssets;

  let currentMode = null; // 'single' | 'multi'
  let celebrationAnimId = null;

  // DOM Elements
  const screens = {
    main: document.getElementById('screen-main'),
    lobby: document.getElementById('screen-lobby'),
    room: document.getElementById('screen-room'),
    game: document.getElementById('screen-game'),
    champion: document.getElementById('screen-champion'),
    quiz: document.getElementById('screen-quiz')
  };

  const idInput = document.getElementById('player-id-input');
  const idErrorMsg = document.getElementById('id-error-msg');
  const mainRankBadge = document.getElementById('main-rank-badge');
  const mainStatsBar = document.getElementById('main-stats-bar');
  const mainStatHp = document.getElementById('main-stat-hp');
  const mainStatRecord = document.getElementById('main-stat-record');
  const mainStatBest = document.getElementById('main-stat-best');
  const singleModeBtn = document.getElementById('btn-single-mode');
  const singleModeSub = document.getElementById('single-mode-sub');

  const toastContainer = document.getElementById('toast-container');
  const celebrationCanvas = document.getElementById('celebration-canvas');

  // Inject RPS SVGs into bottom buttons
  document.querySelectorAll('.rps-btn-svg[data-rps-icon]').forEach((el) => {
    const type = el.getAttribute('data-rps-icon');
    if (RPS_SVGS[type]) el.innerHTML = RPS_SVGS[type];
  });

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
    if (name !== 'champion') {
      stopCelebration();
    }
    if (name === 'main') {
      refreshMainStats();
    }
  }

  function toast(msg, type = 'info') {
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.textContent = msg;
    toastContainer.appendChild(div);
    setTimeout(() => {
      div.remove();
    }, 3200);
  }

  function refreshMainStats() {
    const id = idInput.value.trim();
    const maxHp = window.BawiboStorage.MAX_HP;
    if (!id) {
      const baseRank = window.BawiboStorage.getRankInfo(0);
      mainRankBadge.innerHTML = window.BawiboStorage.getRankBadgeSvg(baseRank);
      mainRankBadge.title = `계급: ${baseRank.name}`;
      mainStatsBar.classList.add('hidden');
      singleModeBtn.disabled = false;
      singleModeBtn.classList.remove('btn-disabled-hp');
      singleModeSub.textContent = `7연승 AI 도장깨기 (HP ${maxHp})`;
      return;
    }
    const stats = window.BawiboStorage.getStats(id);
    const rank = window.BawiboStorage.getRankInfo(stats.bestStreak);
    mainRankBadge.innerHTML = window.BawiboStorage.getRankBadgeSvg(rank);
    mainRankBadge.title = `계급: ${rank.name} (최고 ${stats.bestStreak}연승)`;

    mainStatHp.textContent = `❤️ ${stats.hp} / ${maxHp}`;
    mainStatHp.classList.toggle('hp-zero', stats.hp <= 0);
    mainStatRecord.textContent = window.BawiboStorage.formatRecord(stats);
    mainStatBest.textContent = `${stats.bestStreak}연승 (${rank.name})`;
    mainStatsBar.classList.remove('hidden');

    if (stats.hp <= 0) {
      singleModeBtn.disabled = true;
      singleModeBtn.classList.add('btn-disabled-hp');
      singleModeSub.textContent = 'HP 소진! 퀴즈로 회복 필요';
    } else {
      singleModeBtn.disabled = false;
      singleModeBtn.classList.remove('btn-disabled-hp');
      singleModeSub.textContent = `7연승 AI 도장깨기 (HP ${stats.hp}/${maxHp})`;
    }
  }

  function validatePlayerId() {
    const id = idInput.value.trim();
    if (!id) {
      idErrorMsg.classList.remove('hidden');
      idInput.classList.remove('input-error');
      void idInput.offsetWidth; // trigger reflow for shake
      idInput.classList.add('input-error');
      idInput.focus();
      toast('ID 또는 성명을 입력해야 시작할 수 있습니다!', 'warn');
      return null;
    }
    idErrorMsg.classList.add('hidden');
    idInput.classList.remove('input-error');
    window.BawiboStorage.setLastPlayerId(id);
    return id;
  }

  // ==================== SHARED UI HELPERS ====================
  const uiHelpers = {
    showScreen,
    toast,

    setConnStatus(cls, text) {
      const badge = document.getElementById('conn-status-badge');
      badge.className = `conn-badge ${cls}`;
      badge.textContent = text;
    },

    updateLobbyInfo(playerId, stats) {
      document.getElementById('lobby-player-id').textContent = playerId;
      document.getElementById('lobby-stat-record').textContent = window.BawiboStorage.formatRecord(stats);
      document.getElementById('lobby-stat-streak').textContent = `${stats.currentMultiStreak}연승`;
    },

    renderLobbyRooms(list, onJoin) {
      const container = document.getElementById('room-list');
      if (!list.length) {
        container.innerHTML = `<div class="empty-state">현재 열린 방이 없습니다. 방을 만들어 보세요!</div>`;
        return;
      }
      container.innerHTML = '';
      list.forEach((room) => {
        const item = document.createElement('div');
        item.className = 'room-item';
        const isFull = Boolean(room.guestClientId) || room.status !== 'waiting';
        const count = room.guestClientId ? '2/2' : '1/2';
        const statusText = room.status === 'playing' ? '게임중' : (isFull ? '인원꽉참' : '대기중');

        const info = document.createElement('div');
        info.className = 'room-info';
        const titleEl = document.createElement('div');
        titleEl.className = 'room-title';
        titleEl.textContent = room.title;
        const metaEl = document.createElement('div');
        metaEl.className = 'room-meta';
        metaEl.textContent = `방장: ${room.hostId} · 인원 ${count} · ${statusText}`;
        info.appendChild(titleEl);
        info.appendChild(metaEl);

        const btn = document.createElement('button');
        btn.className = 'btn btn-primary btn-sm';
        btn.textContent = isFull ? statusText : '입장';
        btn.disabled = isFull;
        btn.onclick = () => onJoin(room.roomId);

        item.appendChild(info);
        item.appendChild(btn);
        container.appendChild(item);
      });
    },

    updateWaitingRoom({ title, playerId, hostName, guestName, isHost, bothJoined, guestReady, autoLeft }) {
      document.getElementById('room-header-title').textContent = title;
      document.getElementById('room-player-id').textContent = playerId;
      document.getElementById('room-host-name').textContent = hostName || '-';

      const guestEl = document.getElementById('room-guest-name');
      if (guestName) {
        guestEl.textContent = guestName;
        guestEl.classList.remove('waiting');
      } else {
        guestEl.textContent = '대기 중...';
        guestEl.classList.add('waiting');
      }

      const countdownBox = document.getElementById('room-countdown-box');
      const waitingMsg = document.getElementById('room-waiting-msg');
      const startBtn = document.getElementById('btn-room-start');
      const readyBtn = document.getElementById('btn-room-ready');

      if (!bothJoined) {
        countdownBox.classList.add('hidden');
        waitingMsg.textContent = '다른 플레이어가 입장할 때까지 기다리고 있습니다...';
        startBtn.classList.add('hidden');
        readyBtn.classList.add('hidden');
        return;
      }

      if (!guestReady) {
        countdownBox.classList.add('hidden');
        if (isHost) {
          waitingMsg.textContent = "참가자가 '게임 준비 완료'를 누르면 게임 시작 버튼이 활성화됩니다.";
          startBtn.classList.remove('hidden');
          startBtn.disabled = true;
          readyBtn.classList.add('hidden');
        } else {
          waitingMsg.textContent = "방에 입장했습니다! '게임 준비 완료' 버튼을 눌러주세요.";
          startBtn.classList.add('hidden');
          readyBtn.classList.remove('hidden');
          readyBtn.disabled = false;
          readyBtn.textContent = '게임 준비 완료';
        }
      } else {
        countdownBox.classList.remove('hidden');
        document.getElementById('room-auto-timer').textContent = autoLeft;
        if (isHost) {
          waitingMsg.textContent = '참가자 준비 완료! 게임 시작 버튼을 누르거나 30초 후 자동 시작됩니다.';
          startBtn.classList.remove('hidden');
          startBtn.disabled = false;
          readyBtn.classList.add('hidden');
        } else {
          waitingMsg.textContent = '준비 완료! 방장이 게임을 시작하거나 30초 후 자동 시작됩니다.';
          startBtn.classList.add('hidden');
          readyBtn.classList.remove('hidden');
          readyBtn.disabled = true;
          readyBtn.textContent = '준비 완료됨';
        }
      }
    },

    updateRoomCountdown(sec) {
      document.getElementById('room-auto-timer').textContent = Math.max(0, sec);
    },

    setGameHeader({ modeLabel, playerId, recordText, oppName, oppSub, oppAvatarSvg, timeLeft, hp = null, maxHp = 10 }) {
      document.getElementById('game-mode-badge').textContent = modeLabel;
      const stats = window.BawiboStorage.getStats(playerId);
      const rank = window.BawiboStorage.getRankInfo(stats.bestStreak);
      const gameRankEl = document.getElementById('game-rank-badge');
      gameRankEl.innerHTML = window.BawiboStorage.getRankBadgeSvg(rank);
      gameRankEl.title = `계급: ${rank.name}`;
      document.getElementById('game-player-id').textContent = playerId;
      document.getElementById('game-record-text').textContent = recordText;
      document.getElementById('game-opp-name').textContent = oppName;
      document.getElementById('game-opp-sub').textContent = oppSub;
      document.getElementById('arena-opp-avatar').innerHTML = oppAvatarSvg || '';

      const hpBarEl = document.getElementById('game-hp-bar');
      const hpHeartsEl = document.getElementById('game-hp-hearts');
      const hpTextEl = document.getElementById('game-hp-text');
      if (typeof hp === 'number') {
        hpBarEl.classList.remove('hidden');
        let heartsHtml = '';
        for (let i = 0; i < maxHp; i++) {
          const alive = i < hp;
          const lowClass = alive && hp <= 3 ? ' low' : '';
          heartsHtml += `<span class="hp-heart ${alive ? 'alive' : 'lost'}${lowClass}" aria-hidden="true"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg></span>`;
        }
        hpHeartsEl.innerHTML = heartsHtml;
        hpTextEl.textContent = `${hp}/${maxHp}`;
        hpTextEl.classList.toggle('hp-zero', hp <= 0);
      } else {
        hpBarEl.classList.add('hidden');
      }

      this.updateTimer(timeLeft);
    },

    updateTimer(sec) {
      const s = Math.max(0, sec);
      const circle = document.getElementById('game-timer-circle');
      const text = document.getElementById('game-timer-text');
      const bar = document.getElementById('game-timer-bar');
      text.textContent = s;
      bar.style.width = `${(s / 10) * 100}%`;
      const urgent = s <= 3;
      circle.classList.toggle('urgent', urgent);
      bar.classList.toggle('urgent', urgent);
    },

    resetArenaForRound(myName, oppName) {
      document.getElementById('arena-my-name').textContent = myName;
      document.getElementById('arena-opp-name').textContent = oppName;

      const myCard = document.getElementById('arena-my-card');
      const oppCard = document.getElementById('arena-opp-card');
      myCard.className = 'rps-display-card spinning';
      oppCard.className = 'rps-display-card spinning';

      document.getElementById('arena-vs-badge').classList.remove('hidden');
      document.getElementById('arena-result-box').classList.add('hidden');

      document.querySelectorAll('.rps-btn').forEach((b) => {
        b.classList.remove('selected');
        b.disabled = false;
      });
    },

    setLeftDisplay(svgHtml, label) {
      document.getElementById('arena-my-svg').innerHTML = svgHtml;
      document.getElementById('arena-my-choice-label').textContent = label;
    },

    setRightDisplay(svgHtml, label) {
      document.getElementById('arena-opp-svg').innerHTML = svgHtml;
      document.getElementById('arena-opp-choice-label').textContent = label;
    },

    highlightSelectedChoice(choice) {
      document.querySelectorAll('.rps-btn').forEach((b) => {
        b.classList.toggle('selected', b.getAttribute('data-choice') === choice);
      });
    },

    disableRpsButtons(disabled) {
      document.querySelectorAll('.rps-btn').forEach((b) => {
        b.disabled = disabled;
      });
    },

    stopSpinning() {
      document.getElementById('arena-my-card').classList.remove('spinning');
      document.getElementById('arena-opp-card').classList.remove('spinning');
    },

    setCardOutcomes(myCls, oppCls) {
      const myCard = document.getElementById('arena-my-card');
      const oppCard = document.getElementById('arena-opp-card');
      myCard.className = `rps-display-card ${myCls}`;
      oppCard.className = `rps-display-card ${oppCls}`;
    },

    showResult(type, title, streakText, subText) {
      document.getElementById('arena-vs-badge').classList.add('hidden');
      const box = document.getElementById('arena-result-box');
      const titleEl = document.getElementById('result-title');
      titleEl.className = `result-title ${type}`;
      titleEl.textContent = title;
      document.getElementById('result-streak').textContent = streakText;
      document.getElementById('result-sub').textContent = subText || '';
      box.classList.remove('hidden');
    },

    updateResultSub(subText) {
      document.getElementById('result-sub').textContent = subText;
    },

    showBottomMenu(which, opts = {}) {
      document.getElementById('rps-choice-menu').classList.toggle('hidden', which !== 'rps');
      document.getElementById('single-lose-menu').classList.toggle('hidden', which !== 'single-lose');
      document.getElementById('multi-post-menu').classList.toggle('hidden', which !== 'multi-post');
      if (which === 'single-lose') {
        const retryBtn = document.getElementById('btn-single-retry');
        const quizBtn = document.getElementById('btn-single-quiz');
        retryBtn.classList.toggle('hidden', Boolean(opts.hpZero));
        quizBtn.classList.toggle('hidden', !opts.hpZero);
      }
    },

    updateMultiPostState(myReady, oppReady) {
      const statusEl = document.getElementById('multi-post-status');
      const rematchBtn = document.getElementById('btn-multi-rematch');
      if (myReady && oppReady) {
        statusEl.textContent = '양쪽 모두 재대결을 선택했습니다! 대기방으로 이동합니다...';
        rematchBtn.disabled = true;
        rematchBtn.textContent = '재대결 준비 완료';
      } else if (myReady) {
        statusEl.textContent = '재대결 선택 완료! 상대방의 선택을 기다리는 중...';
        rematchBtn.disabled = true;
        rematchBtn.textContent = '상대 대기 중';
      } else if (oppReady) {
        statusEl.textContent = '상대방이 재대결을 원합니다! 재대결 또는 대기실로 돌아가기를 선택하세요.';
        rematchBtn.disabled = false;
        rematchBtn.textContent = '재대결';
      } else {
        statusEl.textContent = '재대결 또는 대기실로 돌아가기를 선택해 주세요.';
        rematchBtn.disabled = false;
        rematchBtn.textContent = '재대결';
      }
    },

    showChampionScreen(playerId) {
      document.getElementById('champion-player-id').textContent = playerId;
      showScreen('champion');
      window.BawiboAudio.champion();
      startCelebration();
    }
  };

  // ==================== FIREWORKS / CONFETTI ====================
  function startCelebration() {
    celebrationCanvas.classList.remove('hidden');
    const ctx = celebrationCanvas.getContext('2d');
    let w = celebrationCanvas.width = window.innerWidth;
    let h = celebrationCanvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#ffd43b', '#ff5c7a', '#2ee59d', '#5b7cfa', '#ff922b', '#ffffff'];

    function spawnBurst(playSound = false) {
      const cx = Math.random() * w * 0.8 + w * 0.1;
      const cy = Math.random() * h * 0.45 + h * 0.1;
      const color = colors[Math.floor(Math.random() * colors.length)];
      if (playSound) window.BawiboAudio.fireworkPop();
      for (let i = 0; i < 56; i++) {
        const angle = (Math.PI * 2 * i) / 56 + Math.random() * 0.15;
        const speed = 2.2 + Math.random() * 6.5;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          size: 2.5 + Math.random() * 3.5,
          color: i % 5 === 0 ? '#ffffff' : color
        });
      }
    }

    spawnBurst(false);
    setTimeout(() => { if (celebrationAnimId) spawnBurst(true); }, 250);
    let frame = 0;
    const loop = () => {
      frame += 1;
      if (frame % 26 === 0) spawnBurst(frame % 52 === 0);
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.alpha -= 0.015;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      celebrationAnimId = requestAnimationFrame(loop);
    };
    celebrationAnimId = requestAnimationFrame(loop);
  }

  function stopCelebration() {
    if (celebrationAnimId) {
      cancelAnimationFrame(celebrationAnimId);
      celebrationAnimId = null;
    }
    celebrationCanvas.classList.add('hidden');
  }

  // ==================== EVENT BINDINGS ====================
  window.BawiboSingle.init(uiHelpers);
  window.BawiboMulti.init(uiHelpers);
  window.BawiboQuiz.init(uiHelpers);

  const savedId = window.BawiboStorage.getLastPlayerId();
  if (savedId) {
    idInput.value = savedId;
  }
  refreshMainStats();

  idInput.addEventListener('input', () => {
    if (idInput.value.trim()) {
      idErrorMsg.classList.add('hidden');
      idInput.classList.remove('input-error');
    }
    refreshMainStats();
  });

  function updateSoundIcons() {
    const icon = window.BawiboAudio.isMuted() ? '🔇' : '🔊';
    document.getElementById('btn-sound-toggle-main').textContent = icon;
    document.getElementById('btn-sound-toggle-game').textContent = icon;
  }

  document.getElementById('btn-sound-toggle-main').addEventListener('click', () => {
    window.BawiboAudio.toggleMute();
    updateSoundIcons();
  });
  document.getElementById('btn-sound-toggle-game').addEventListener('click', () => {
    window.BawiboAudio.toggleMute();
    updateSoundIcons();
  });

  document.getElementById('btn-single-mode').addEventListener('click', () => {
    const id = validatePlayerId();
    if (!id) return;
    window.BawiboAudio.click();
    currentMode = 'single';
    window.BawiboSingle.start(id);
  });

  document.getElementById('btn-multi-mode').addEventListener('click', () => {
    const id = validatePlayerId();
    if (!id) return;
    window.BawiboAudio.click();
    currentMode = 'multi';
    history.pushState({ bawiboMulti: true }, '');
    window.BawiboMulti.enterLobby(id);
  });

  document.getElementById('btn-quiz-mode').addEventListener('click', () => {
    const id = validatePlayerId();
    if (!id) return;
    window.BawiboAudio.click();
    currentMode = 'quiz';
    window.BawiboQuiz.start(id);
  });

  // RPS choice buttons
  document.querySelectorAll('.rps-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-choice');
      if (currentMode === 'single') {
        window.BawiboSingle.selectChoice(choice);
      } else if (currentMode === 'multi') {
        window.BawiboMulti.selectChoice(choice);
      }
    });
  });

  // Single post-loss actions
  document.getElementById('btn-single-retry').addEventListener('click', () => {
    window.BawiboAudio.click();
    window.BawiboSingle.retryFromStart();
  });
  document.getElementById('btn-single-quiz').addEventListener('click', () => {
    window.BawiboAudio.click();
    window.BawiboSingle.stop();
    const id = idInput.value.trim();
    if (id) {
      currentMode = 'quiz';
      window.BawiboQuiz.start(id);
    } else {
      showScreen('main');
    }
  });
  document.getElementById('btn-single-home').addEventListener('click', () => {
    window.BawiboAudio.click();
    window.BawiboSingle.stop();
    showScreen('main');
  });

  // Quiz actions
  document.getElementById('btn-quiz-exit').addEventListener('click', () => {
    window.BawiboAudio.click();
    showScreen('main');
  });
  document.getElementById('btn-quiz-retry').addEventListener('click', () => {
    window.BawiboQuiz.retryFromStep1();
  });
  document.getElementById('btn-quiz-home').addEventListener('click', () => {
    window.BawiboAudio.click();
    showScreen('main');
  });

  // Champion actions
  document.getElementById('btn-champ-retry').addEventListener('click', () => {
    window.BawiboAudio.click();
    stopCelebration();
    const id = validatePlayerId();
    if (id) {
      currentMode = 'single';
      window.BawiboSingle.start(id);
    }
  });
  document.getElementById('btn-champ-home').addEventListener('click', () => {
    window.BawiboAudio.click();
    stopCelebration();
    showScreen('main');
  });

  // Game exit button
  document.getElementById('btn-game-exit').addEventListener('click', () => {
    window.BawiboAudio.click();
    if (currentMode === 'single') {
      window.BawiboSingle.stop();
      showScreen('main');
    } else if (currentMode === 'multi') {
      window.BawiboMulti.exitMidGameByUser();
    }
  });

  // Lobby & Room controls
  document.getElementById('btn-lobby-back').addEventListener('click', () => {
    window.BawiboAudio.click();
    window.BawiboMulti.leaveToMain();
  });

  document.getElementById('btn-create-room').addEventListener('click', () => {
    window.BawiboAudio.click();
    const titleInput = document.getElementById('room-title-input');
    window.BawiboMulti.createRoom(titleInput.value);
    titleInput.value = '';
  });

  document.getElementById('btn-refresh-rooms').addEventListener('click', () => {
    window.BawiboAudio.click();
    window.BawiboMulti.renderRoomList();
  });

  document.getElementById('btn-room-leave').addEventListener('click', () => {
    window.BawiboMulti.leaveWaitingRoom(false);
  });

  document.getElementById('btn-room-ready').addEventListener('click', () => {
    window.BawiboAudio.click();
    window.BawiboMulti.guestSetReady();
  });

  document.getElementById('btn-room-start').addEventListener('click', () => {
    window.BawiboAudio.click();
    window.BawiboMulti.hostStartGame();
  });

  // Multi post-round actions
  document.getElementById('btn-multi-rematch').addEventListener('click', () => {
    window.BawiboMulti.chooseRematch();
  });
  document.getElementById('btn-multi-quit').addEventListener('click', () => {
    window.BawiboMulti.chooseQuit();
  });
})();
