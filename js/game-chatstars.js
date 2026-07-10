(function() {
  'use strict';

  /* ===== Chat History Stars — Show past AI conversations as night stars ===== */

  var CHAT_KEY = 'little_prince_chat_history';
  var MAX_VISIBLE = 13;
  var DISPLAY_MIN = 5000;     // 5 seconds
  var DISPLAY_MAX = 10000;    // 10 seconds
  var FADE_IN_MS = 800;       // fade in duration
  var FADE_OUT_MS = 800;      // fade out duration
  var COOLDOWN_MS = 60000;    // 60 seconds before same record repeats
  var SPAWN_INTERVAL = 8000;  // try spawning every 8 seconds

  var activeStars = [];
  var recentlyShown = {};     // { recordId: timestamp }
  var spawnTimer = null;
  var scene = null;

  /* ===== Helpers ===== */

  function getGameTime() {
    try {
      var tb = document.getElementById('timeBig');
      if (tb) {
        var parts = (tb.textContent || '').split(':');
        var h = parseInt(parts[0], 10);
        if (!isNaN(h)) return h;
      }
    } catch (e) {}
    return new Date().getHours();
  }

  function isNightTime() {
    var h = getGameTime();
    return h < 5 || h >= 18;
  }

  function getGameMode() {
    try {
      var btn = document.getElementById('modeBtn');
      if (btn) {
        var span = btn.querySelector('span');
        if (span) {
          var t = span.textContent || '';
          if (t.indexOf('无尽') !== -1) return 'endless';
          if (t.indexOf('禅') !== -1) return 'zen';
        }
      }
    } catch (e) {}
    return 'view';
  }

  function getChatHistory() {
    try {
      var raw = localStorage.getItem(CHAT_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  /* ===== Star Element ===== */

  function createChatStar(record) {
    var el = document.createElement('div');
    el.className = 'chat-star fading-in';

    // Random position in upper sky (avoid UI)
    var left = 3 + Math.random() * 90; // 3-93%
    var top = 3 + Math.random() * 38;  // 3-41%
    el.style.left = left + '%';
    el.style.top = top + '%';

    // Random size variation
    var size = 18 + Math.random() * 10; // 18-28px
    el.style.width = size + 'px';
    el.style.height = size + 'px';

    el.dataset.recordId = record.id;
    el.title = '点击查看对话';

    var duration = DISPLAY_MIN + Math.random() * (DISPLAY_MAX - DISPLAY_MIN);

    // Click: show tooltip with conversation
    el.addEventListener('click', function(e) {
      e.stopPropagation();
      showTooltip(record, e.clientX, e.clientY);
    });

    // Fade in
    var layer = document.getElementById('wishStarsLayer');
    if (!layer) {
      // Try to find scene
      var s = document.getElementById('scene');
      if (!s) return;
      // Create layer if needed
      layer = document.createElement('div');
      layer.id = 'wishStarsLayer';
      layer.className = 'wish-stars-layer';
      layer.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none';
      s.appendChild(layer);
    }
    layer.appendChild(el);
    activeStars.push({ el: el, recordId: record.id });

    // After fade-in, switch to subtle pulse
    setTimeout(function() {
      el.classList.remove('fading-in');
      el.classList.add('active-pulse');
    }, FADE_IN_MS);

    // First flicker at 30% of duration
    var flicker1 = duration * 0.3;
    setTimeout(function() {
      if (!el.parentNode) return;
      el.classList.add('chat-flicker');
      setTimeout(function() { el.classList.remove('chat-flicker'); }, 350);
    }, flicker1);

    // Second flicker at 70% of duration
    var flicker2 = duration * 0.7;
    setTimeout(function() {
      if (!el.parentNode) return;
      el.classList.add('chat-flicker');
      setTimeout(function() { el.classList.remove('chat-flicker'); }, 350);
    }, flicker2);

    // Fade out and remove
    setTimeout(function() {
      if (!el.parentNode) return;
      el.classList.remove('active-pulse');
      el.classList.add('fading-out');
      setTimeout(function() {
        if (el.parentNode) el.parentNode.removeChild(el);
        // Remove from activeStars
        for (var i = activeStars.length - 1; i >= 0; i--) {
          if (activeStars[i].el === el) { activeStars.splice(i, 1); break; }
        }
      }, FADE_OUT_MS);
    }, duration);
  }

  /* ===== Tooltip ===== */

  function showTooltip(record, x, y) {
    // Remove existing tooltip
    var existing = document.querySelector('.chatstar-tooltip');
    if (existing) existing.remove();

    var tip = document.createElement('div');
    tip.className = 'chatstar-tooltip';

    var timeStr = '';
    try {
      var d = new Date(record.timestamp);
      timeStr = (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
                String(d.getHours()).padStart(2, '0') + ':' +
                String(d.getMinutes()).padStart(2, '0');
    } catch (e) { timeStr = '未知时间'; }

    var userText = record.text || '';
    if (userText.length > 50) userText = userText.substring(0, 50) + '...';
    var replyText = record.reply || '';
    if (replyText.length > 50) replyText = replyText.substring(0, 50) + '...';

    tip.innerHTML =
      '<div class="chatstar-tt-time">⭐ ' + timeStr + '</div>' +
      '<div class="chatstar-tt-you">你说：' + escapeHtml(userText) + '</div>' +
      '<div class="chatstar-tt-ai">✨ ' + escapeHtml(replyText) + '</div>';

    tip.style.left = Math.min(x, window.innerWidth - 230) + 'px';
    tip.style.top = Math.max(10, y - 80) + 'px';

    document.body.appendChild(tip);

    // Auto-remove after 4 seconds
    setTimeout(function() {
      if (tip.parentNode) tip.remove();
    }, 4000);

    // Click anywhere else to close
    function closeTip(e) {
      if (!tip.contains(e.target)) {
        if (tip.parentNode) tip.remove();
        document.removeEventListener('click', closeTip);
      }
    }
    setTimeout(function() {
      document.addEventListener('click', closeTip);
    }, 100);
  }

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ===== Spawn Logic ===== */

  function trySpawn() {
    if (!isNightTime()) return;
    // console.log('[chatstars] trySpawn: night, checking...');
    var mode = getGameMode();
    if (mode === 'endless') return;

    if (activeStars.length >= MAX_VISIBLE) return;

    var history = getChatHistory();
    if (history.length === 0) { /* console.log('[chatstars] No chat history yet'); */ return; }

    // Filter out recently shown records
    var now = Date.now();
    var available = history.filter(function(r) {
      var lastShown = recentlyShown[r.id] || 0;
      return (now - lastShown) > COOLDOWN_MS;
    });

    if (available.length === 0) return;

    // Pick random record
    var record = available[Math.floor(Math.random() * available.length)];
    recentlyShown[record.id] = now;

    // Clean old entries from recentlyShown
    var cutoff = now - COOLDOWN_MS * 2;
    Object.keys(recentlyShown).forEach(function(k) {
      if (recentlyShown[k] < cutoff) delete recentlyShown[k];
    });

    console.log('[chatstars] Spawning star for record: ' + record.id + ' (active=' + activeStars.length + ')');
    createChatStar(record);
  }

  /* ===== Scheduling ===== */

  function startSpawning() {
    console.log('[chatstars] startSpawning() - interval ' + (SPAWN_INTERVAL/1000) + 's');
    if (spawnTimer) clearInterval(spawnTimer);
    spawnTimer = setInterval(function() {
      trySpawn();
    }, SPAWN_INTERVAL);
  }

  /* ===== Inject Styles ===== */

  function injectStyles() {
    if (document.getElementById('chatstar-styles')) return;
    var style = document.createElement('style');
    style.id = 'chatstar-styles';
    style.textContent =
      '/* Chat History Stars */' +
      '.chat-star {' +
      '  position: absolute;' +
      '  pointer-events: auto;' +
      '  cursor: pointer;' +
      '  background: radial-gradient(circle, #ffd700 0%, #ffaa00 60%, #ff8800 100%);' +
      '  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%,' +
      '    50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);' +
      '  box-shadow: 0 0 6px rgba(255,200,50,0.5), 0 0 16px rgba(255,180,30,0.25);' +
      '  border: 1px solid rgba(255,200,100,0.12);' +
      '  opacity: 0;' +
      '  transition: opacity 0.6s ease;' +
      '  z-index: 3;' +
      '}' +
      '.chat-star.fading-in {' +
      '  animation: chatStarFadeIn 0.8s ease forwards;' +
      '}' +
      '.chat-star.fading-out {' +
      '  animation: chatStarFadeOut 0.8s ease forwards;' +
      '}' +
      '.chat-star.active-pulse {' +
      '  opacity: 0.85;' +
      '  animation: chatStarPulse 2.5s ease-in-out infinite;' +
      '}' +
      '.chat-star.chat-flicker {' +
      '  animation: chatStarFlicker 0.35s ease;' +
      '}' +
      '@keyframes chatStarFadeIn {' +
      '  from { opacity: 0; transform: scale(0.4); }' +
      '  to   { opacity: 0.85; transform: scale(1); }' +
      '}' +
      '@keyframes chatStarFadeOut {' +
      '  from { opacity: 0.85; transform: scale(1); }' +
      '  to   { opacity: 0; transform: scale(0.4); }' +
      '}' +
      '@keyframes chatStarPulse {' +
      '  0%, 100% { opacity: 0.8; transform: scale(1); }' +
      '  50% { opacity: 0.95; transform: scale(1.06); }' +
      '}' +
      '@keyframes chatStarFlicker {' +
      '  0% { opacity: 0.85; }' +
      '  40% { opacity: 1; }' +
      '  60% { opacity: 0.85; }' +
      '  80% { opacity: 1; }' +
      '  100% { opacity: 0.85; }' +
      '}' +
      '/* Chat Star Tooltip */' +
      '.chatstar-tooltip {' +
      '  position: fixed;' +
      '  z-index: 9999;' +
      '  background: rgba(20, 15, 35, 0.94);' +
      '  border: 1px solid rgba(255, 200, 80, 0.3);' +
      '  border-radius: 14px;' +
      '  padding: 12px 16px;' +
      '  max-width: 220px;' +
      '  font-size: 0.82rem;' +
      '  line-height: 1.5;' +
      '  color: rgba(255, 255, 255, 0.9);' +
      '  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);' +
      '  pointer-events: auto;' +
      '  animation: tooltipIn 0.25s ease;' +
      '}' +
      '.chatstar-tt-time {' +
      '  font-size: 0.7rem;' +
      '  color: rgba(255, 255, 255, 0.5);' +
      '  margin-bottom: 6px;' +
      '}' +
      '.chatstar-tt-you {' +
      '  color: rgba(255, 255, 255, 0.7);' +
      '  margin-bottom: 4px;' +
      '}' +
      '.chatstar-tt-ai {' +
      '  color: rgba(255, 220, 150, 0.85);' +
      '  font-style: italic;' +
      '}' +
      '@keyframes tooltipIn {' +
      '  from { opacity: 0; transform: translateY(6px); }' +
      '  to   { opacity: 1; transform: translateY(0); }' +
      '}';
    document.head.appendChild(style);
  }

  /* ===== Init ===== */

  function init() {
    console.log('[chatstars] init() called');
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }
    injectStyles();
    startSpawning();
  }

  init();
})();
