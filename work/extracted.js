
'use strict';

/* ====================================================
 * 缁忓吀灏煎鍗氬紙 路 鏍稿績閫昏緫 + 鎻愮ず + 鑳屾櫙闊充箰
 * ==================================================== */

var INITIAL_PILES = [3, 5, 7];

var state = {
  piles: INITIAL_PILES.slice(),
  currentPlayer: 'player',
  firstPlayer: 'player',
  selectedPile: null,
  gameActive: true,
  animating: false,
  systemTurnPending: false
};

/* ---------- 1) Nim-sum 鎻愮ず鏇存柊 ---------- */
function computeNimsum(piles) { return piles[0] ^ piles[1] ^ piles[2]; }

function updateHint() {
  var panel = document.getElementById('hint-panel');
  var formula = document.getElementById('hint-formula');
  var result = document.getElementById('hint-result');
  var badge = document.getElementById('hint-badge');
  var sug = document.getElementById('hint-suggestion');
  var tactic = document.getElementById('hint-tactic');

  var p = state.piles;
  var nimsum = computeNimsum(p);

  formula.textContent = p[0] + ' 鈯?' + p[1] + ' 鈯?' + p[2] + ' =';
  result.textContent = nimsum;

  if (!state.gameActive) {
    panel.className = 'hint-panel neutral';
    badge.textContent = '宸茬粨鏉?apos;;
    sug.textContent = '鏈眬鍗氬紙宸茬粨鏉燂紝鍙偣鍑汇€屽啀鏉ヤ竴灞€銆嶆垨銆岃繑鍥炰富鑿滃崟銆嶇户缁€?apos;;
    tactic.textContent = '馃挕 鍏抽敭鍥為【锛氬厛鎵嬬帺瀹跺彧瑕佺淮鎸?Nim-sum = 0 缁欏鎵嬪嵆鍙繀鑳溿€?apos;;
    return;
  }

  if (nimsum === 0) {
    panel.className = 'hint-panel losing';
    badge.textContent = '涓嶅埄';
    if (state.currentPlayer === 'player') {
      sug.textContent = '鈿?浣犻潰鍓嶆槸 Nim-sum = 0锛屾棤璁烘€庝箞鎷匡紝绯荤粺閮借兘鍙嶅埗銆傞櫎闈炵郴缁熷け璇紝鏈眬蹇呰触 鈥斺€?鎶婂畠褰撲綔鍗氬紙缁冧範銆?apos;;
    } else {
      sug.textContent = '鉂?绯荤粺澶勪簬蹇呰触鎬侊細鍙瀹冪姱涓€娆￠敊锛堣浣犳嬁鍒?Nim-sum 鈮?0锛夛紝浣犲氨鑳藉弽璐ヤ负鑳溿€?apos;;
    }
    tactic.textContent = '馃摉 鍘熺悊锛歂im-sum = 0 鏃讹紝浠讳綍鎷挎硶閮戒細璁?Nim-sum 鈮?0銆?apos;;
  } else {
    panel.className = 'hint-panel winning';
    badge.textContent = '蹇呰儨';
    var winPile = -1, winCount = -1;
    for (var i = 0; i < p.length; i++) {
      if (p[i] === 0) continue;
      var target = p[i] ^ nimsum;
      if (target < p[i]) { winPile = i; winCount = p[i] - target; break; }
    }
    if (state.currentPlayer === 'player') {
      if (winPile >= 0) {
        sug.innerHTML = '馃幆 <strong>鏈€浼樻</strong>锛氫粠绗?<strong>' + (winPile + 1) + '</strong> 鍫嗗彇璧?<strong>' + winCount + '</strong> 棰楀嵆鍙 Nim-sum 褰掗浂銆?apos;;
      } else {
        sug.textContent = '褰撳墠 Nim-sum 鈮?0锛屼綘澶勪簬蹇呰儨鎬併€?apos;;
      }
    } else {
      sug.textContent = '馃 绯荤粺澶勪簬蹇呰儨鎬?鈥斺€?绯荤粺灏嗛€夊嚭璁?Nim-sum 褰掗浂鐨勯偅涓€姝ャ€?apos;;
    }
    tactic.textContent = '馃挕 璧㈠彇鍏抽敭锛氭湰杞粨鏉熸椂锛屾妸 Nim-sum = 0 鐣欑粰瀵规墜銆?apos;;
  }
}
/* ---------- 2) 灞忓箷鍒囨崲 ---------- */
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
  var target = document.getElementById('screen-' + name);
  if (target) target.classList.add('active');
  if (music.enabled) {
    var sc = (name === 'c') ? (state.currentPlayer === 'system' ? 'gameplay_system' : 'gameplay_player') : name;
    music.setScene(sc);
  }
}

/* ---------- 3) 娓告垙娴佺▼ ---------- */
function startGame(firstPlayer) {
  state.piles = INITIAL_PILES.slice();
  state.firstPlayer = firstPlayer;
  state.currentPlayer = firstPlayer;
  state.selectedPile = null;
  state.gameActive = true;
  state.animating = false;
  state.systemTurnPending = false;

  renderPiles();
  updateStatus();
  updateHint();
  resetOperationArea('鐐瑰嚮涓婃柟浠绘剰涓€鍫嗗紑濮嬫搷浣?apos;);

  showScreen('c');
  if (music.enabled) music.setScene(firstPlayer === 'system' ? 'gameplay_system' : 'gameplay_player');
  if (firstPlayer === 'system') {
    setTimeout(systemTurn, 600);
  }
}

function restartFromGame() {
  hideHand();
  document.getElementById('modal').classList.remove('active');
  showScreen('b');
}

function updateStatus() {
  var bar = document.getElementById('status-bar');
  bar.classList.remove('player-turn', 'system-turn', 'idle');
  if (!state.gameActive)       { bar.classList.add('idle');        bar.innerHTML = '馃弫 娓告垙缁撴潫'; }
  else if (state.animating)     { bar.classList.add('system-turn'); bar.innerHTML = '馃 绯荤粺鎷垮彇涓€?apos;; }
  else if (state.currentPlayer === 'player') { bar.classList.add('player-turn'); bar.innerHTML = '馃懁 鐜╁鍥炲悎'; }
  else                          { bar.classList.add('system-turn'); bar.innerHTML = '馃 绯荤粺鍥炲悎'; }
}

function renderPiles() {
  var container = document.getElementById('piles-container');
  container.innerHTML = '';
  state.piles.forEach(function (count, i) {
    var pile = document.createElement('div');
    pile.className = 'pile';
    if (count === 0) pile.classList.add('empty');
    if (state.selectedPile === i) pile.classList.add('selected');
    var canClick = state.gameActive && !state.animating && state.currentPlayer === 'player' && count > 0;
    if (!canClick) pile.classList.add('disabled'); else pile.classList.add('interactive');
    var stonesHtml = count === 0
      ? '<span class="operation-hint">锛堢┖锛?/span>'
      : Array.from({ length: count }, function () { return '<span class="stone"></span>'; }).join('');
    pile.innerHTML =
      '<div class="pile-label">绗?' + (i + 1) + ' 鍫?/div>' +
      '<div class="pile-count">' + count + ' 棰?/div>' +
      '<div class="pile-stones" data-pile="' + i + '">' + stonesHtml + '</div>';
    if (canClick) {
      pile.addEventListener('click', function () { onUserGesture(); playClick(); selectPile(i); });
    }
    container.appendChild(pile);
  });
}

function resetOperationArea(html) {
  var area = document.getElementById('operation-area');
  area.classList.remove('disabled');
  area.innerHTML = '<div class="operation-hint">' + html + '</div>';
}
function setOperationAreaDisabled(disabled) {
  var area = document.getElementById('operation-area');
  area.classList.toggle('disabled', !!disabled);
}

function selectPile(i) {
  if (state.currentPlayer !== 'player') return;
  if (!state.gameActive || state.animating) return;
  if (state.piles[i] <= 0) return;

  state.selectedPile = i;
  renderPiles();

  var count = state.piles[i];
  var area = document.getElementById('operation-area');
  area.classList.remove('disabled');
  area.innerHTML = '';

  var hint = document.createElement('div');
  hint.className = 'operation-hint';
  hint.innerHTML = '宸查€変腑 <strong>绗?' + (i + 1) + ' 鍫?/strong>锛岃閫夋嫨瑕佹嬁鍙栫殑鏁伴噺';
  area.appendChild(hint);

  var buttons = document.createElement('div');
  buttons.className = 'number-buttons';
  for (var n = 1; n <= count; n++) {
    var btn = document.createElement('button');
    btn.className = 'number-btn';
    btn.textContent = n + ' 棰?apos;;
    (function (pileIdx, take) {
      btn.addEventListener('click', function () { onUserGesture(); playerTake(pileIdx, take); });
    })(i, n);
    buttons.appendChild(btn);
  }
  area.appendChild(buttons);
}

function playerTake(pileIdx, count) {
  if (state.animating) return;
  if (!state.gameActive || state.currentPlayer !== 'player') return;
  if (count < 1 || count > state.piles[pileIdx]) return;

  state.animating = true;
  updateStatus();
  setOperationAreaDisabled(true);

  var pileEl = document.querySelector('.pile-stones[data-pile="' + pileIdx + '"]');
  var stones = pileEl ? pileEl.querySelectorAll('.stone') : [];
  var startIdx = stones.length - count;
  for (var i = startIdx; i < stones.length; i++) {
    if (stones[i]) stones[i].classList.add('removing');
  }

  setTimeout(function () {
    state.piles[pileIdx] -= count;
    state.selectedPile = null;

    if (checkWinAndShow()) return;

    state.currentPlayer = 'system';
    updateStatus();
    renderPiles();
    updateHint();
    resetOperationArea('绯荤粺姝ｅ湪鎬濊€冣€?apos;);
    if (music.enabled) music.setScene('gameplay_system');
    setTimeout(systemTurn, 500);
  }, 300);
}
/* ---------- AI锛歂im-sum 寮傛垨蹇呰儨绛栫暐 ---------- */
function computeAIMove() {
  var piles = state.piles;
  var nimsum = piles[0] ^ piles[1] ^ piles[2];
  if (nimsum !== 0) {
    for (var i = 0; i < piles.length; i++) {
      if (piles[i] === 0) continue;
      var target = piles[i] ^ nimsum;
      if (target < piles[i]) return { pile: i, count: piles[i] - target };
    }
  }
  var m = -1, mv = 0;
  for (var j = 0; j < piles.length; j++) if (piles[j] > mv) { mv = piles[j]; m = j; }
  return { pile: m, count: 1 };
}

function systemTurn() {
  if (!state.gameActive) return;
  if (state.systemTurnPending) return;
  state.systemTurnPending = true;
  state.animating = true;
  updateStatus();
  renderPiles();

  var move = computeAIMove();
  startSystemHandAnimation(move, function () {
    state.systemTurnPending = false;
    setTimeout(function () {
      hideHand();
      if (checkWinAndShow()) return;
      state.animating = false;
      state.currentPlayer = 'player';
      updateStatus();
      renderPiles();
      updateHint();
      resetOperationArea('杞埌浣犱簡锛岀偣鍑讳笂鏂逛换鎰忎竴鍫?apos;);
      if (music.enabled) music.setScene('gameplay_player');
    }, 320);
  });
}

function startSystemHandAnimation(move, onSettle) {
  var hand = document.getElementById('hand');
  var pileEl = document.querySelectorAll('.pile')[move.pile];
  if (!pileEl) { onSettle(); return; }

  var rect = pileEl.getBoundingClientRect();
  var targetX = rect.left + rect.width / 2 - 32;
  var targetY = rect.top + rect.height / 2 - 32;
  var offX = window.innerWidth + 100;
  var midY = window.innerHeight / 2 - 32;

  hand.style.transition = 'none';
  hand.style.left = offX + 'px'; hand.style.top = midY + 'px';
  hand.style.transform = 'rotate(0deg) scale(1)';
  hand.style.opacity = '1';
  hand.classList.add('active');
  void hand.offsetWidth;
  pileEl.classList.add('system-target');

  hand.style.transition = 'left 0.8s ease-in-out, top 0.8s ease-in-out';
  hand.style.left = targetX + 'px'; hand.style.top = targetY + 'px';

  setTimeout(function () {
    hand.style.transition = 'transform 0.15s ease';
    hand.style.transform = 'rotate(-12deg) scale(1.18)';
    setTimeout(function () {
      hand.style.transform = 'rotate(8deg) scale(1.12)';
      setTimeout(function () {
        hand.style.transform = 'rotate(-4deg) scale(1.05)';
        setTimeout(function () {
          playSwoosh();
          animateStoneRemoval(move.pile, move.count, function () {
            state.piles[move.pile] -= move.count;
            pileEl.classList.remove('system-target');
            hand.style.transition = 'left 0.8s ease-in-out, top 0.8s ease-in-out';
            hand.style.left = offX + 'px'; hand.style.top = midY + 'px';
            setTimeout(function () {
              hand.style.transform = 'rotate(0deg) scale(1)';
              onSettle && onSettle();
            }, 320);
          });
        }, 90);
      }, 130);
    }, 90);
  }, 800);
}

function hideHand() {
  var hand = document.getElementById('hand');
  hand.classList.remove('active');
  hand.style.opacity = '0';
}

function animateStoneRemoval(pileIdx, count, callback) {
  var pileEl = document.querySelector('.pile-stones[data-pile="' + pileIdx + '"]');
  if (!pileEl) { callback(); return; }
  var stones = pileEl.querySelectorAll('.stone');
  var startIdx = stones.length - count;
  for (var i = startIdx; i < stones.length; i++) {
    if (stones[i]) stones[i].classList.add('removing');
  }
  setTimeout(callback, 300);
}

function checkWinAndShow() {
  if (state.piles.every(function (p) { return p === 0; })) {
    state.gameActive = false;
    state.animating = false;
    updateStatus();
    renderPiles();
    updateHint();
    resetOperationArea('娓告垙缁撴潫');
    setTimeout(showResult, 500);
    return true;
  }
  return false;
}

function showResult() {
  var playerWon = state.currentPlayer === 'player';
  var modal = document.getElementById('modal');
  var emoji  = document.getElementById('modal-emoji');
  var title  = document.getElementById('modal-title');
  var msg    = document.getElementById('modal-message');
  if (playerWon) {
    emoji.textContent = '馃帀'; title.textContent = '浣犺耽浜嗭紒'; title.className = 'modal-title win';
    msg.innerHTML = '鎭枩浣犳嬁璧颁簡鏈€鍚庝竴棰楃煶瀛愶紝璧㈠緱浜嗚繖灞€鍗氬紙锛?apos;;
    if (music.enabled) music.setScene('win');
  } else {
    emoji.textContent = '馃槩'; title.textContent = '浣犺緭浜嗭紝鍐嶆潵涓€灞€锛?apos;; title.className = 'modal-title lose';
    msg.innerHTML = '绯荤粺宸у鍦版嬁璧颁簡鏈€鍚庝竴棰楃煶瀛愩€?br>鍐嶆帴鍐嶅帀鍚э紒';
    if (music.enabled) music.setScene('lose');
  }
  modal.classList.add('active');
}

function playAgain()  { document.getElementById('modal').classList.remove('active'); startGame(state.firstPlayer); }
function backToMenu() { document.getElementById('modal').classList.remove('active'); hideHand(); showScreen('a'); }
/* ====================================================
 * Web Audio API 路 绋嬪簭鍖栬儗鏅煶涔?& 闊虫晥锛堥浂鏂囦欢渚濊禆锛? * ==================================================== */
var music = (function () {
  var ctx = null, master = null, delay = null, delayFB = null, delayOut = null;
  var scene = null, handle = null, step = 0, totalSteps = 999;
  var muted = false;
  var ACTIVE_GAIN = 0.16;

  function ensureContext() {
    if (ctx) return ctx;
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ctx = new A();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : ACTIVE_GAIN;
    master.connect(ctx.destination);
    delay = ctx.createDelay(1);
    delay.delayTime.value = 0.28;
    delayFB = ctx.createGain(); delayFB.gain.value = 0.32;
    delay.connect(delayFB).connect(delay);
    delayOut = ctx.createGain(); delayOut.gain.value = 0.4;
    delay.connect(delayOut).connect(master);
    return ctx;
  }
  function resume() { if (ctx && ctx.state === 'suspended') { ctx.resume().catch(function () {}); } }

  function note(freq, when, dur, vol, type) {
    if (!ctx) return;
    type = type || 'sine';
    vol = vol == null ? 0.1 : vol;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(master);
    g.connect(delay);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }
  function chord(freqs, when, dur, vol, type) {
    for (var i = 0; i < freqs.length; i++) {
      note(freqs[i], when + i * 0.004, dur, vol, type);
    }
  }
  function beatMs(s) {
    var bpm = { splash: 70, selection: 90, gameplay_player: 105, gameplay_system: 95, win: 130, lose: 80 };
    return 60000 / (bpm[s] || 90);
  }

  function tick(s, n, when) {
    if (s === 'splash') {
      var prog = [
        [261.63, 329.63, 392.00], [220.00, 261.63, 329.63],
        [174.61, 220.00, 261.63], [196.00, 246.94, 293.66]
      ];
      chord(prog[n % 4], when, beatMs(s) / 1000 * 3.6, 0.08, 'triangle');
      if (n % 4 === 0) note(523.25, when + 0.05, 1.2, 0.05, 'sine');
    }
    else if (s === 'selection') {
      var prog2 = [[261.63, 329.63, 392.00], [349.23, 440.00, 523.25]];
      chord(prog2[n % 2], when, beatMs(s) / 1000 * 1.7, 0.07, 'triangle');
      if (n % 2 === 0) note(880, when + 0.02, 0.3, 0.04, 'sine');
    }
    else if (s === 'gameplay_player') {
      var pent = [392.00, 440.00, 493.88, 587.33, 659.25];
      note(pent[n % 5], when, 0.5, 0.09, 'sine');
      if (n % 4 === 0) note(pent[(n / 4) % 5] / 2, when, 1.0, 0.06, 'triangle');
    }
    else if (s === 'gameplay_system') {
      var bass = [110.00, 116.54, 98.00, 103.83];
      note(bass[n % 4], when, 0.5, 0.10, 'sawtooth');
      if (n % 4 === 0) chord([220.00, 261.63, 329.63], when, beatMs(s) / 1000 * 1.6, 0.04, 'triangle');
    }
    else if (s === 'win') {
      var scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1318.50];
      note(scale[n % scale.length], when, 0.45, 0.13, 'triangle');
      if (n === 0) chord([261.63, 329.63, 392.00], when, 2.0, 0.07, 'sine');
    }
    else if (s === 'lose') {
      var descend = [440.00, 415.30, 392.00, 369.99, 349.23, 329.63, 311.13, 293.66];
      note(descend[n % descend.length], when, 0.7, 0.10, 'triangle');
      if (n % 3 === 0) chord([220.00, 261.63, 329.63], when, 1.0, 0.04, 'triangle');
    }
  }

  function startLoop(s) {
    if (!ctx || muted) return;
    if (handle) clearInterval(handle);
    step = 0;
    totalSteps = (s === 'win' || s === 'lose') ? 16 : 9999;
    var interval = beatMs(s);
    handle = setInterval(function () {
      if (step >= totalSteps) { stop(); return; }
      var when = ctx.currentTime + 0.05;
      tick(s, step, when);
      step++;
    }, interval);
  }
  function stop() { if (handle) { clearInterval(handle); handle = null; } step = 0; }

  return {
    enabled: false,
    enable: function () { ensureContext(); resume(); if (ctx) this.enabled = true; return Promise.resolve(); },
    setScene: function (s) { scene = s; startLoop(s); },
    toggleMute: function () {
      muted = !muted;
      this.enabled = !muted;
      if (master) master.gain.value = muted ? 0 : ACTIVE_GAIN;
      if (muted) stop();
      else if (scene) startLoop(scene);
      return muted;
    },
    isMuted: function () { return muted; },
    stop: stop
  };
})();

/* ---------- 鐭煶鏁堬細鐐瑰嚮 / 澶ф墜 swoosh ---------- */
function getSfxCtx() {
  if (window.__nimSfxCtx) return window.__nimSfxCtx;
  var A = window.AudioContext || window.webkitAudioContext;
  if (!A) return null;
  window.__nimSfxCtx = new A();
  return window.__nimSfxCtx;
}
function playClick() {
  if (!music.enabled) return;
  var ctx = getSfxCtx(); if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(function () {});
  var now = ctx.currentTime;
  var osc = ctx.createOscillator();
  var g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(440, now + 0.08);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.18, now + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  osc.connect(g).connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.13);
}
function playSwoosh() {
  if (!music.enabled) return;
  var ctx = getSfxCtx(); if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(function () {});
  var now = ctx.currentTime;
  var osc = ctx.createOscillator();
  var filt = ctx.createBiquadFilter();
  var g = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(120, now);
  osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
  filt.type = 'lowpass'; filt.frequency.value = 600;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.18, now + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
  osc.connect(filt).connect(g).connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.45);
}
/* ---------- 闊充箰寮€鍏?+ 鍚姩 ---------- */
async function toggleMusic() {
  await music.enable();
  var nowMuted = music.toggleMute();
  var btn = document.getElementById('music-toggle');
  var icon = btn.querySelector('.vol-icon');
  var label = document.getElementById('music-label');
  if (nowMuted) {
    icon.textContent = '馃攪'; label.textContent = '闊充箰 鍏?apos;; btn.classList.add('muted');
  } else {
    icon.textContent = '馃攰'; label.textContent = '闊充箰 寮€'; btn.classList.remove('muted');
    var screen = document.querySelector('.screen.active');
    if (screen) {
      var name = screen.id.replace('screen-', '');
      var sc = (name === 'c') ? (state.currentPlayer === 'system' ? 'gameplay_system' : 'gameplay_player') : name;
      music.setScene(sc);
    }
  }
  try { localStorage.setItem('nim_music_muted', nowMuted ? '1' : '0'); } catch (e) {}
}

function onUserGesture() {
  music.enable();
  var btn = document.getElementById('music-toggle');
  var icon = btn.querySelector('.vol-icon');
  var label = document.getElementById('music-label');
  if (music.isMuted()) {
    icon.textContent = '馃攪'; label.textContent = '闊充箰 鍏?apos;; btn.classList.add('muted');
  } else {
    icon.textContent = '馃攰'; label.textContent = '闊充箰 寮€'; btn.classList.remove('muted');
  }
}

window.addEventListener('DOMContentLoaded', function () {
  showScreen('a');
  updateHint();
  try {
    var stored = localStorage.getItem('nim_music_muted');
    if (stored === '1') {
      music.enable().then(function () { music.toggleMute(); });
    }
  } catch (e) {}
});
