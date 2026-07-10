/* ================================================================
   game-stars.js — Star Wish Logic Optimization (Demand 1)
   Self-contained IIFE module. Attaches to window.wishStarManager.
   ================================================================ */
(function() {
  'use strict';

  /* ===== Configuration ===== */
  var MAX_VISIBLE = 8;
  var FADE_IN_MS = 800;         // fade-in when night starts
  var FLICKER_MIN = 400;        // flicker interval min
  var FLICKER_MAX = 700;        // flicker interval max

  /* 8 fixed positions in upper sky (higher, evenly distributed) */
  var FIXED_POSITIONS = [
    { x: 5,  y: 5 },   { x: 18, y: 15 },  { x: 35, y: 3 },  { x: 50, y: 10 },
    { x: 65, y: 5 },   { x: 78, y: 15 },  { x: 88, y: 4 },  { x: 42, y: 22 }
  ];
  var STORAGE_KEY = 'little_prince_wishes';
  var OLD_STORAGE_KEY = 'wishingStars';

  /* ===== 30 Preset Wishes (user wishes, all dated 7/9) ===== */
  var PRESET_WISHES = [
    '希望考试顺利通过',
    '希望家人身体健康',
    '希望能交到好朋友',
    '希望每天都开心',
    '希望能去远方旅行',
    '希望考上理想大学',
    '希望世界和平美好',
    '希望能养一只小猫',
    '希望学会弹吉他',
    '希望看一场流星雨',
    '希望能勇敢做自己',
    '希望烦恼都消失',
    '希望收到一封信',
    '希望数学能考好',
    '希望妈妈多陪陪我',
    '希望种的花能开',
    '希望能去看大海',
    '希望今晚做个好梦',
    '希望爸爸少加班',
    '希望自己能更自信',
    '希望雨天后有彩虹',
    '希望遇见有趣的人',
    '希望能写出好文章',
    '希望篮球越打越好',
    '希望星空永远璀璨',
    '希望能帮助到别人',
    '希望明天会更好',
    '希望被世界温柔以待',
    '希望能画出心中的画',
    '希望所有愿望都实现'
  ];

  /* ===== State ===== */
  var allWishes = [];           // All stored wishes [{text, date, isPreset}]
  var activeStars = [];        // Currently visible stars
  var updateInterval = null;   // Interval for day/night check
  var lastKnownMode = 'view';  // Track game mode for tooltip behavior

  /* ===== DOM Refs (initialized in init) ===== */
  var wishStarsLayer = null;
  var wishTooltip = null;
  var wishInput = null;
  var wishOverlay = null;
  var wishSubmitBtn = null;
  var wishCloseBtn = null;
  var wishBtn = null;

  /* ==========================================================================
     Data Loading & Migration
     ========================================================================== */

  /**
   * Load wishes from localStorage. Migrate from old key if needed.
   * On first load, generate 30 preset wishes.
   */
  function loadAllWishes() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        allWishes = JSON.parse(raw);
        // Ensure all entries have isPreset field
        for (var i = 0; i < allWishes.length; i++) {
          if (allWishes[i].isPreset === undefined) {
            allWishes[i].isPreset = false;
          }
        }
        return;
      }
    } catch (e) {
      allWishes = [];
    }

    // Try migrating from old key
    try {
      var oldRaw = localStorage.getItem(OLD_STORAGE_KEY);
      if (oldRaw) {
        var oldData = JSON.parse(oldRaw);
        for (var j = 0; j < oldData.length; j++) {
          allWishes.push({
            text: oldData[j].text || '',
            date: oldData[j].date || new Date().toISOString().slice(0, 10),
            isPreset: false
          });
        }
        // Don't remove old key, just migrate
      }
    } catch (e) {
      /* ignore */
    }

    // Generate 30 preset wishes
    var today = new Date().toISOString().slice(0, 10);
    for (var k = 0; k < PRESET_WISHES.length; k++) {
      allWishes.push({
        text: PRESET_WISHES[k],
        date: today,
        isPreset: true
      });
    }

    saveAllWishes();
  }

  function saveAllWishes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allWishes));
    } catch (e) {
      /* storage full or unavailable */
    }
  }

  /**
   * Get wishes sorted: user wishes first (newest first), then presets.
   */
  function getSortedWishes() {
    var userWishes = [];
    var presetWishes = [];
    for (var i = 0; i < allWishes.length; i++) {
      if (allWishes[i].isPreset) {
        presetWishes.push(allWishes[i]);
      } else {
        userWishes.push(allWishes[i]);
      }
    }
    // Sort user wishes by date descending (newest first)
    userWishes.sort(function(a, b) {
      if (a.date > b.date) return -1;
      if (a.date < b.date) return 1;
      return 0;
    });
    // Presets remain in original order
    return userWishes.concat(presetWishes);
  }

  /* ==========================================================================
     Star Display Management
     ========================================================================== */

  /**
   * Get a random position in the upper 55% of the screen.
   * Avoid bottom clock area.
   */
  /**
   * Determine if it's currently "night" based on game time.
   * Tries to read from the game state if available.
   */
  function isNightTime() {
    // Try to access the game's state.time via the DOM clock text
    try {
      var timeBig = document.getElementById('timeBig');
      if (timeBig) {
        var text = timeBig.textContent || '';
        var parts = text.split(':');
        if (parts.length >= 1) {
          var hour = parseInt(parts[0], 10);
          if (!isNaN(hour)) {
            var isNight = hour < 5 || hour >= 18;
            // console.log('[game-stars] isNightTime: hour=' + hour + ' night=' + isNight);
            return isNight;
          }
        }
      }
    } catch (e) { /* ignore */ }
    // Fallback: check real time
    var nowHour = new Date().getHours();
    return nowHour < 5 || nowHour >= 18;
  }

  /**
   * Get current game mode from DOM.
   */
  function getCurrentGameMode() {
    try {
      var modeBtn = document.getElementById('modeBtn');
      if (modeBtn) {
        var span = modeBtn.querySelector('span');
        if (span) {
          var text = span.textContent || '';
          if (text.indexOf('观景') >= 0) return 'view';
          if (text.indexOf('禅') >= 0) return 'zen';
          if (text.indexOf('无尽') >= 0) return 'endless';
        }
      }
    } catch (e) { /* ignore */ }
    return 'view';
  }

  /**
   * Create a wish star DOM element and start its display lifecycle.
   */
  function createStarElement(wishData, posIndex) {
    var el = document.createElement('div');
    el.className = 'wish-star';
    el.textContent = '⭐';

    var pos = getStarPosition(posIndex);
    el.style.left = pos.x + '%';
    el.style.top = pos.y + '%';
    el.style.opacity = '0.9'; // Stars only created at night, so always visible

    // Tooltip on hover
    el.addEventListener('mouseenter', function(e) {
      if (getCurrentGameMode() !== 'view') return;
      if (!wishTooltip) return;
      wishTooltip.textContent = wishData.text + '\n' + wishData.date;
      wishTooltip.classList.add('show');
    });
    el.addEventListener('mousemove', function(e) {
      if (!wishTooltip) return;
      wishTooltip.style.left = e.clientX + 'px';
      wishTooltip.style.top = e.clientY + 'px';
    });
    el.addEventListener('mouseleave', function() {
      if (!wishTooltip) return;
      wishTooltip.classList.remove('show');
    });

    wishStarsLayer.appendChild(el);

    // Subtle flicker while visible
    var flickerTimer = null;
    function scheduleFlicker() {
      var interval = FLICKER_MIN + Math.random() * (FLICKER_MAX - FLICKER_MIN);
      flickerTimer = setTimeout(function() {
        el.style.opacity = (0.85 + Math.random() * 0.15).toFixed(2);
        scheduleFlicker();
      }, interval);
    }
    scheduleFlicker();

    var starObj = {
      el: el,
      data: wishData,
      flickerTimer: flickerTimer,
      posIndex: posIndex
    };
    activeStars.push(starObj);
    return starObj;
  }

  /**
   * Schedule the next star to appear after a random cooldown.
   */
  function getStarPosition(index) {
    var pos = FIXED_POSITIONS[index % FIXED_POSITIONS.length];
    return { x: pos.x, y: pos.y };
  }

  function clearAllStars() {
    for (var i = activeStars.length - 1; i >= 0; i--) {
      var star = activeStars[i];
      if (star.flickerTimer) clearTimeout(star.flickerTimer);
      if (star.el && star.el.parentNode) star.el.parentNode.removeChild(star.el);
    }
    activeStars = [];
  }

  function refreshDisplay() {
    console.log('[game-stars] refreshDisplay() called');
    clearAllStars();
    showAllStars();
  }

  function showAllStars() {
    // Clear existing stars
    clearAllStars();

    if (!isNightTime()) {
      console.log('[game-stars] Daytime, not showing stars');
      return;
    }

    var sorted = getSortedWishes();
    if (sorted.length === 0) return;

    // Show up to 8 stars (user wishes first, then presets)
    var count = Math.min(MAX_VISIBLE, sorted.length);
    console.log('[game-stars] Showing ' + count + ' stars at fixed positions');
    for (var i = 0; i < count; i++) {
      createStarElement(sorted[i], i);
    }
    // Play star appear sound
    if (count > 0 && window.playSound) { window.playSound('starAppear'); }
  }

  /* ==========================================================================
     Day/Night Visibility Toggle
     ========================================================================== */

  /**
   * Periodically check day/night state and show/hide stars accordingly.
   */
  /* Calculate smooth opacity from hour (0=day, 1=night with smooth edges) */
  function getDarkness(hour) {
    if (hour >= 21 || hour < 4) return 1.0;       // deep night
    if (hour >= 4 && hour < 5) return 0.3 + (hour-4)*0.7;   // pre-dawn
    if (hour >= 5 && hour < 6) return 0.1 + (hour-5)*0.2;   // dawn start
    if (hour >= 6 && hour < 17) return 0.06;       // full day (barely visible)
    if (hour >= 17 && hour < 18) return 0.06 + (hour-17)*0.24; // dusk start
    if (hour >= 18 && hour < 19) return 0.3 + (hour-18)*0.3;   // dusk
    if (hour >= 19 && hour < 20) return 0.6 + (hour-19)*0.3;   // evening
    if (hour >= 20 && hour < 21) return 0.9 + (hour-20)*0.1;   // night start
    return 0.06;
  }

  /* Read game hour from #timeBig */
  function getGameHour() {
    try {
      var tb = document.getElementById('timeBig');
      if (tb) {
        var h = parseInt((tb.textContent||'').split(':')[0], 10);
        if (!isNaN(h)) return h;
      }
    } catch(e) {}
    return new Date().getHours();
  }

  /* Update star opacity and drift continuously */
  var _starDrift = {}; // {posIndex: {dx, dy}}
  function updateStarAppearance() {
    // Only handle drift at night (opacity set by day/night switch)
    for (var i = 0; i < activeStars.length; i++) {
      var star = activeStars[i];
      if (!star.el || !star.el.parentNode) continue;

      // Small drift around fixed position
      if (!_starDrift[star.posIndex]) {
        _starDrift[star.posIndex] = { dx: 0, dy: 0 };
      }
      var dr = _starDrift[star.posIndex];
      dr.dx += ((Math.random() - 0.5) * 2.5 - dr.dx) * 0.08;
      dr.dy += ((Math.random() - 0.5) * 2 - dr.dy) * 0.08;

      var pos = FIXED_POSITIONS[star.posIndex % FIXED_POSITIONS.length];
      star.el.style.left = (pos.x + dr.dx) + '%';
      star.el.style.top = (pos.y + dr.dy) + '%';
    }
  }

  function startVisibilityUpdater() {
    console.log('[game-stars] startVisibilityUpdater()');
    if (updateInterval) clearInterval(updateInterval);

    var wasNight = isNightTime();
    if (wasNight) {
      // It's night, show stars immediately
      console.log('[game-stars] Starting at night, showing stars NOW');
      showAllStars();
      // Force full opacity immediately
      for (var i = 0; i < activeStars.length; i++) {
        activeStars[i].el.style.opacity = '0.9';
      }
    } else {
      console.log('[game-stars] Starting at daytime, stars hidden');
    }

    updateInterval = setInterval(function() {
      var night = isNightTime();

      if (night && !wasNight) {
        // Just entered night: show stars IMMEDIATELY
        console.log('[game-stars] Entered night! Showing stars now');
        showAllStars();
        // Force instant opacity
        setTimeout(function() {
          for (var j = 0; j < activeStars.length; j++) {
            if (activeStars[j].el) activeStars[j].el.style.opacity = '0.9';
          }
        }, 50);
      } else if (!night && wasNight) {
        // Just entered day: hide stars IMMEDIATELY
        console.log('[game-stars] Entered day! Hiding stars');
        for (var k = activeStars.length - 1; k >= 0; k--) {
          var star = activeStars[k];
          if (star.flickerTimer) clearTimeout(star.flickerTimer);
          star.el.style.opacity = '0';
          star.el.style.transition = 'none';
          if (star.el.parentNode) star.el.parentNode.removeChild(star.el);
        }
        activeStars = [];
      }

      // If at night, drift stars slowly
      if (night && activeStars.length > 0) {
        updateStarAppearance();
      }

      wasNight = night;
      lastKnownMode = getCurrentGameMode();
    }, 1500);
  }

  /* ==========================================================================
     Wish Submission Interception
     ========================================================================== */

  /**
   * Intercept the wish submit button to handle new wishes through our system.
   * Uses capture phase to run before the original inline handler.
   */
  function setupWishSubmitInterception() {
    wishSubmitBtn = document.getElementById('wishSubmit');
    wishInput = document.getElementById('wishInput');
    wishOverlay = document.getElementById('wishOverlay');
    wishCloseBtn = document.getElementById('wishClose');
    wishBtn = document.getElementById('wishBtn');

    if (!wishSubmitBtn || !wishInput || !wishOverlay) {
      console.log('[game-stars] Wish UI elements missing');
      return;
    }

    // Wish button opens overlay
    if (wishBtn) {
      wishBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        console.log('[game-stars] wishBtn clicked');
        wishOverlay.classList.add('open');
        wishInput.value = '';
        setTimeout(function() { wishInput.focus(); }, 150);
      });
    }

    // Close button
    if (wishCloseBtn) {
      wishCloseBtn.addEventListener('click', function() {
        wishOverlay.classList.remove('open');
      });
    }

    // Click outside to close
    if (wishOverlay) {
      wishOverlay.addEventListener('click', function(e) {
        if (e.target === wishOverlay) wishOverlay.classList.remove('open');
      });
    }

    // Wish submission
    wishSubmitBtn.addEventListener('click', function(e) {
      var text = wishInput.value.trim();
      if (!text) return;
      var today = new Date().toISOString().slice(0, 10);
      allWishes.unshift({ text: text, date: today, isPreset: false });
      saveAllWishes();
      console.log('[game-stars] Wish saved: ' + text.substring(0, 30) + '... (total=' + allWishes.length + ')');
      wishOverlay.classList.remove('open');
      refreshDisplay();
    });
  }

  /* ==========================================================================
     Initialization
     ========================================================================== */

  function init() {
    console.log('[game-stars] init() called');
    // Get DOM refs
    wishStarsLayer = document.getElementById('wishStarsLayer');
    wishTooltip = document.getElementById('wishTooltip');

    if (!wishStarsLayer) {
      console.log('[game-stars] wishStarsLayer not found, retrying in 200ms');
      setTimeout(init, 200);
      return;
    }
    console.log('[game-stars] wishStarsLayer found, initializing...');

    // Load wishes from localStorage (or generate presets on first load)
    loadAllWishes();
    console.log('[game-stars] Loaded ' + allWishes.length + ' wishes (presets: ' + allWishes.filter(function(w){return w.isPreset;}).length + ', user: ' + allWishes.filter(function(w){return !w.isPreset;}).length + ')');

    // Clear any existing wish stars rendered by the original inline script
    wishStarsLayer.innerHTML = '';

    // Setup wish submission interception
    setupWishSubmitInterception();

    // Start the star display system
    refreshDisplay();

    // Start day/night visibility updater
    startVisibilityUpdater();

    console.log('[game-stars] Initialized. Total wishes:', allWishes.length,
                'Presets:', allWishes.filter(function(w){return w.isPreset;}).length,
                'User:', allWishes.filter(function(w){return !w.isPreset;}).length);
  }

  /* ==========================================================================
     Public API (exposed on window)
     ========================================================================== */

  window.wishStarManager = {
    refresh: refreshDisplay,
    getWishes: getSortedWishes,
    getActiveCount: function() { return activeStars.length; },
    addWish: function(text) {
      var today = new Date().toISOString().slice(0, 10);
      allWishes.unshift({ text: text, date: today, isPreset: false });
      saveAllWishes();
      refreshDisplay();
    },
    clearAll: function() {
      allWishes = [];
      saveAllWishes();
      refreshDisplay();
    },
    resetPresets: function() {
      // Remove all presets and regenerate
      allWishes = allWishes.filter(function(w) { return !w.isPreset; });
      var today = new Date().toISOString().slice(0, 10);
      for (var i = 0; i < PRESET_WISHES.length; i++) {
        allWishes.push({ text: PRESET_WISHES[i], date: today, isPreset: true });
      }
      saveAllWishes();
      refreshDisplay();
    }
  };

  /* ==========================================================================
     Start when DOM is ready
     ========================================================================== */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM already loaded, but inline scripts may still be running.
    // Delay slightly to let princess.html's inline script finish.
    setTimeout(init, 100);
  }

})();
