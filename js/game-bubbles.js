(function() {
  'use strict';

  /* ===== Greeting Bubbles + Mood Tree Hole AI ===== */

  var DEEPSEEK_KEY = 'YOUR_DEEPSEEK_API_KEY';
  var DEEPSEEK_ENDPOINT = 'https://api.deepseek.com/v1/chat/completions';

  var greetings = [
    '有什么想和我说的吗？',
    '今天感觉怎么样？',
    '最近过得好吗？',
    '想聊聊吗？'
  ];

  var quotes = [
    '星星之所以美丽，是因为某一颗上面有一朵看不见的花。',
    '所有的大人都曾经是小孩。',
    '如果你驯养了我，我们就彼此需要了。',
    '只有用心去看，才能看得真切。',
    '沙漠之所以美丽，是因为它在某处藏着一口井。'
  ];

  var allMessages = greetings.concat(quotes);
  var lastShownMsgs = [];
  var currentBubble = null;
  var bubbleTimer = null;
  var pageLoadTime = null;
  var lastBubbleScheduled = 0; // seconds, the NEXT scheduled time after first
  var bubbleRafId = null; // RAF handle for real-time position tracking

  function loadState() {
    try {
      var saved = localStorage.getItem('little_prince_bubble_state');
      if (saved) {
        var data = JSON.parse(saved);
        lastShownMsgs = data.lastShownMsgs || [];
      }
    } catch (e) { /* ignore */ }
  }

  function saveState() {
    try {
      localStorage.setItem('little_prince_bubble_state', JSON.stringify({
        lastBubbleTime: Date.now(),
        lastShownMsgs: lastShownMsgs
      }));
    } catch (e) { /* ignore */ }
  }

  /* Save chat history for night stars */
  function saveToChatHistory(text, reply) {
    try {
      var key = 'little_prince_chat_history';
      var raw = localStorage.getItem(key);
      var history = raw ? JSON.parse(raw) : [];
      history.push({
        id: 'bubble_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        text: text,
        reply: reply,
        timestamp: Date.now()
      });
      if (history.length > 50) history = history.slice(-50);
      localStorage.setItem(key, JSON.stringify(history));
    } catch (e) { /* ignore */ }
  }

  function getRandomMessage() {
    var available = allMessages.filter(function (m) {
      return lastShownMsgs.indexOf(m) === -1;
    });
    if (available.length === 0) {
      available = allMessages.slice();
      lastShownMsgs = [];
    }
    var msg = available[Math.floor(Math.random() * available.length)];
    lastShownMsgs.push(msg);
    if (lastShownMsgs.length > 3) {
      lastShownMsgs.shift();
    }
    saveState();
    return msg;
  }

  function isDaytime() {
    var sun = document.getElementById('sun');
    return sun && parseFloat(sun.style.opacity) > 0.1;
  }

  function getGameMode() {
    var btn = document.getElementById('modeBtn');
    if (!btn) return 'view';
    var span = btn.querySelector('span');
    if (!span) return 'view';
    var text = span.textContent || '';
    if (text.indexOf('无尽') !== -1) return 'endless';
    if (text.indexOf('禅') !== -1) return 'zen';
    return 'view';
  }

  function getCelestialPosition() {
    var day = isDaytime();
    var body = document.getElementById(day ? 'sun' : 'moon');
    if (!body) {
      return { x: window.innerWidth / 2, y: window.innerHeight * 0.4 };
    }
    var rect = body.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    };
  }

  /* Update bubble position to track sun/moon in real-time */
  function updateBubblePosition() {
    if (!currentBubble) { bubbleRafId = null; return; }
    var pos = getCelestialPosition();
    var bubbleWidth = 220;
    var bLeft = pos.x - bubbleWidth / 2;
    var bTop = pos.y - 55 - 50;
    if (bLeft < 10) bLeft = 10;
    if (bLeft + bubbleWidth > window.innerWidth - 10) bLeft = window.innerWidth - bubbleWidth - 10;
    if (bTop < 10) bTop = pos.y + 60;
    currentBubble.style.left = bLeft + 'px';
    currentBubble.style.top = bTop + 'px';
    bubbleRafId = requestAnimationFrame(updateBubblePosition);
  }

  function startBubbleTracking() {
    if (bubbleRafId) cancelAnimationFrame(bubbleRafId);
    bubbleRafId = requestAnimationFrame(updateBubblePosition);
  }

  function stopBubbleTracking() {
    if (bubbleRafId) { cancelAnimationFrame(bubbleRafId); bubbleRafId = null; }
  }

  function removeBubble(bubble) {
    if (!bubble) return;
    bubble.style.opacity = '0';
    bubble.style.transition = 'opacity 0.25s ease';
    bubble.style.pointerEvents = 'none';
    setTimeout(function () {
      if (bubble.parentNode) bubble.remove();
    }, 260);
    if (currentBubble === bubble) {
      currentBubble = null;
      stopBubbleTracking();
    }
  }

  function createBubble() {
    var mode = getGameMode();
    if (mode === 'endless') {
      // Don't show bubbles in endless mode, but keep scheduling
      return;
    }

    var pos = getCelestialPosition();
    var msg = getRandomMessage();
    var day = isDaytime();

    // Remove existing bubble
    if (currentBubble) {
      removeBubble(currentBubble);
      currentBubble = null;
    }

    var bubble = document.createElement('div');
    bubble.className = 'greeting-bubble';
    bubble.textContent = msg;

    // Position: 50px above the celestial body, centered horizontally
    var bubbleWidth = 220;
    var bubbleLeft = pos.x - bubbleWidth / 2;
    var bubbleTop = pos.y - 55 - 50; // 55px half-height of sun, 50px gap

    // Keep bubble within screen bounds
    if (bubbleLeft < 10) bubbleLeft = 10;
    if (bubbleLeft + bubbleWidth > window.innerWidth - 10) {
      bubbleLeft = window.innerWidth - bubbleWidth - 10;
    }
    if (bubbleTop < 10) bubbleTop = pos.y + 60; // place below instead

    bubble.style.left = bubbleLeft + 'px';
    bubble.style.top = bubbleTop + 'px';
    bubble.setAttribute('data-greeting', 'true');

    // Tail direction class
    if (bubbleTop < pos.y) {
      bubble.classList.add('tail-above'); // tail points down toward body below
    } else {
      bubble.classList.add('tail-below'); // tail points up toward body above
    }

    // Click handler
    bubble.addEventListener('click', function (e) {
      e.stopPropagation();
      var self = this;
      self.style.pointerEvents = 'none';
      self.style.opacity = '0';
      self.style.transition = 'opacity 0.2s ease';
      setTimeout(function () {
        if (self.parentNode) self.remove();
      }, 210);
      if (currentBubble === self) {
        currentBubble = null;
        stopBubbleTracking();
      }
      openMoodModal();
    });

    var scene = document.getElementById('scene');
    if (scene) {
      scene.appendChild(bubble);
    } else {
      document.body.appendChild(bubble);
    }

    currentBubble = bubble;
    startBubbleTracking();
    if (window.playSound) { window.playSound('bubble'); }

    // Auto disappear after 3 seconds
    setTimeout(function () {
      if (currentBubble === bubble && bubble.parentNode) {
        removeBubble(bubble);
      }
    }, 3000);
  }

  /* ===== Mood Modal ===== */

  function openMoodModal() {
    // Remove any existing modal
    var existing = document.querySelector('.treehole-modal-overlay');
    if (existing) existing.remove();

    var overlay = document.createElement('div');
    overlay.className = 'treehole-modal-overlay';

    var modal = document.createElement('div');
    modal.className = 'treehole-modal';

    modal.innerHTML =
      '<h3>把心情说给星星听...</h3>' +
      '<textarea class="treehole-input" placeholder="写下你想说的话..."></textarea>' +
      '<button class="treehole-submit">告诉星星 ✨</button>' +
      '<div class="treehole-reply"></div>';

    overlay.appendChild(modal);

    var scene = document.getElementById('scene');
    if (scene) {
      scene.appendChild(overlay);
    } else {
      document.body.appendChild(overlay);
    }

    // Focus textarea after render
    setTimeout(function () {
      var ta = modal.querySelector('.treehole-input');
      if (ta) ta.focus();
    }, 150);

    var textarea = modal.querySelector('.treehole-input');
    var submitBtn = modal.querySelector('.treehole-submit');
    var replyDiv = modal.querySelector('.treehole-reply');

    function closeModal() {
      document.removeEventListener('keydown', onKeyDown);
      if (overlay.parentNode) overlay.remove();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        closeModal();
      }
    }

    document.addEventListener('keydown', onKeyDown);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) {
        closeModal();
      }
    });

    submitBtn.addEventListener('click', function () {
      var text = textarea.value.trim();
      if (!text) return;

      submitBtn.disabled = true;
      submitBtn.textContent = '星星正在听...';
      replyDiv.textContent = '';
      replyDiv.classList.remove('show');
      replyDiv.style.opacity = '0';

      fetch(DEEPSEEK_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + DEEPSEEK_KEY
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: '你是一颗温柔的小星星，用温暖、童真的语气回复用户。回复不超过60字。像小王子中的角色一样说话。'
            },
            {
              role: 'user',
              content: text
            }
          ],
          max_tokens: 120
        })
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          var aiReply = '';
          if (data.choices && data.choices[0] && data.choices[0].message) {
            aiReply = data.choices[0].message.content;
          } else {
            aiReply = '星星眨了眨眼，没有说话...';
          }
          replyDiv.textContent = aiReply;
          replyDiv.classList.add('show');
          replyDiv.style.opacity = '1';
          // Save to chat history for night stars
          saveToChatHistory(text, aiReply);
        })
        .catch(function () {
          replyDiv.textContent = '星星睡着了，待会儿再来吧...';
          replyDiv.classList.add('show');
          replyDiv.style.opacity = '1';
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = '告诉星星 ✨';
        });
    });
  }

  /* ===== Scheduling ===== */

  var FIRST_BUBBLE_DELAY = 8000;   // 8 seconds
  var BUBBLE_INTERVAL = 15000;     // 15 seconds between bubbles

  function scheduleNext() {
    clearTimeout(bubbleTimer);

    var now = Date.now();
    var elapsed = (now - pageLoadTime); // ms since page load

    var nextDelay;
    if (lastBubbleScheduled === 0) {
      // First bubble
      nextDelay = FIRST_BUBBLE_DELAY - elapsed;
    } else {
      // Next at lastBubbleScheduled + BUBBLE_INTERVAL
      var nextTarget = lastBubbleScheduled + BUBBLE_INTERVAL;
      nextDelay = nextTarget - elapsed;
    }

    // If we missed a window (e.g. tab was backgrounded), schedule soon
    if (nextDelay < 1000) {
      nextDelay = BUBBLE_INTERVAL;
    }

    bubbleTimer = setTimeout(function () {
      var e = Date.now() - pageLoadTime;
      lastBubbleScheduled = Math.round(e / 1000); // record scheduled second

      createBubble();
      scheduleNext();
    }, nextDelay);
  }

  /* ===== Injected Styles ===== */

  function injectStyles() {
    var style = document.createElement('style');
    style.textContent =
      '/* Greeting Bubble */' +
      '.greeting-bubble {' +
      '  position: absolute;' +
      '  z-index: 30;' +
      '  max-width: 220px;' +
      '  padding: 12px 18px;' +
      '  background: rgba(255, 248, 240, 0.85);' +
      '  border-radius: 16px;' +
      '  color: #4a3728;' +
      '  font-size: 0.9rem;' +
      '  text-align: center;' +
      '  cursor: pointer;' +
      '  border: 1px solid rgba(255, 200, 100, 0.25);' +
      '  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);' +
      '  backdrop-filter: blur(4px);' +
      '  -webkit-backdrop-filter: blur(4px);' +
      '  animation: bubbleFadeIn 0.3s ease forwards;' +
      '  line-height: 1.5;' +
      '  pointer-events: auto;' +
      '}' +
      '.greeting-bubble::after {' +
      '  content: "";' +
      '  position: absolute;' +
      '  left: 50%;' +
      '  transform: translateX(-50%);' +
      '  width: 0;' +
      '  height: 0;' +
      '  border-left: 8px solid transparent;' +
      '  border-right: 8px solid transparent;' +
      '}' +
      '.greeting-bubble.tail-above::after {' +
      '  bottom: -8px;' +
      '  border-top: 8px solid rgba(255, 248, 240, 0.85);' +
      '}' +
      '.greeting-bubble.tail-below::after {' +
      '  top: -8px;' +
      '  border-bottom: 8px solid rgba(255, 248, 240, 0.85);' +
      '}' +
      '@keyframes bubbleFadeIn {' +
      '  from { opacity: 0; transform: translateY(-8px); }' +
      '  to   { opacity: 1; transform: translateY(0); }' +
      '}' +
      '/* Treehole Modal */' +
      '.treehole-modal-overlay {' +
      '  position: absolute;' +
      '  inset: 0;' +
      '  z-index: 55;' +
      '  background: rgba(0, 0, 0, 0.6);' +
      '  backdrop-filter: blur(8px);' +
      '  -webkit-backdrop-filter: blur(8px);' +
      '  display: flex;' +
      '  align-items: center;' +
      '  justify-content: center;' +
      '  animation: overlayFadeIn 0.25s ease;' +
      '}' +
      '.treehole-modal {' +
      '  background: rgba(20, 18, 35, 0.92);' +
      '  border: 1px solid rgba(255, 255, 255, 0.15);' +
      '  border-radius: 20px;' +
      '  padding: 28px 24px;' +
      '  max-width: 380px;' +
      '  width: 90%;' +
      '  text-align: center;' +
      '  backdrop-filter: blur(16px);' +
      '  -webkit-backdrop-filter: blur(16px);' +
      '  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(255, 200, 50, 0.08);' +
      '  animation: modalSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);' +
      '}' +
      '.treehole-modal h3 {' +
      '  color: #fff;' +
      '  margin: 0 0 16px 0;' +
      '  font-size: 1.2rem;' +
      '  font-weight: 600;' +
      '  letter-spacing: 0.04em;' +
      '}' +
      '.treehole-input {' +
      '  width: 100%;' +
      '  min-height: 80px;' +
      '  padding: 12px 14px;' +
      '  border-radius: 12px;' +
      '  border: 1px solid rgba(255, 255, 255, 0.15);' +
      '  background: rgba(255, 255, 255, 0.05);' +
      '  color: #fff;' +
      '  font-size: 0.9rem;' +
      '  resize: none;' +
      '  outline: none;' +
      '  font-family: inherit;' +
      '  margin-bottom: 16px;' +
      '  box-sizing: border-box;' +
      '  transition: border-color 0.2s ease;' +
      '}' +
      '.treehole-input:focus {' +
      '  border-color: rgba(255, 200, 50, 0.5);' +
      '}' +
      '.treehole-input::placeholder {' +
      '  color: rgba(255, 255, 255, 0.2);' +
      '}' +
      '.treehole-submit {' +
      '  padding: 10px 32px;' +
      '  border: none;' +
      '  border-radius: 20px;' +
      '  background: linear-gradient(135deg, rgba(255, 200, 50, 0.4), rgba(255, 180, 30, 0.3));' +
      '  color: #fff;' +
      '  font-size: 0.95rem;' +
      '  cursor: pointer;' +
      '  transition: all 0.2s ease;' +
      '  font-family: inherit;' +
      '}' +
      '.treehole-submit:hover {' +
      '  filter: brightness(1.15);' +
      '  transform: translateY(-1px);' +
      '}' +
      '.treehole-submit:disabled {' +
      '  opacity: 0.6;' +
      '  cursor: not-allowed;' +
      '  transform: none;' +
      '}' +
      '.treehole-reply {' +
      '  margin-top: 16px;' +
      '  color: rgba(255, 255, 255, 0.85);' +
      '  font-size: 0.9rem;' +
      '  min-height: 20px;' +
      '  line-height: 1.6;' +
      '  opacity: 0;' +
      '  transition: opacity 0.4s ease;' +
      '  word-break: break-word;' +
      '}' +
      '.treehole-reply.show {' +
      '  animation: replyFadeIn 0.5s ease forwards;' +
      '}' +
      '@keyframes overlayFadeIn {' +
      '  from { opacity: 0; }' +
      '  to   { opacity: 1; }' +
      '}' +
      '@keyframes modalSlideIn {' +
      '  from { opacity: 0; transform: translateY(12px); }' +
      '  to   { opacity: 1; transform: translateY(0); }' +
      '}' +
      '@keyframes replyFadeIn {' +
      '  from { opacity: 0; transform: translateY(6px); }' +
      '  to   { opacity: 1; transform: translateY(0); }' +
      '}';
    document.head.appendChild(style);
  }

  /* ===== Init ===== */

  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    injectStyles();
    loadState();
    pageLoadTime = Date.now();
    scheduleNext();

    // Sun/moon click opens chat directly
    var sun = document.getElementById('sun');
    var moon = document.getElementById('moon');
    if (sun) {
      sun.style.pointerEvents = 'auto';
      sun.style.cursor = 'pointer';
      sun.addEventListener('click', function(e) {
        e.stopPropagation();
        console.log('[bubbles] Sun clicked, opening mood modal');
        openMoodModal();
      });
    }
    if (moon) {
      moon.style.pointerEvents = 'auto';
      moon.style.cursor = 'pointer';
      moon.addEventListener('click', function(e) {
        e.stopPropagation();
        console.log('[bubbles] Moon clicked, opening mood modal');
        openMoodModal();
      });
    }
  }

  init();
})();
