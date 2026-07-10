(function() {
  'use strict';

  /* ===== Mini Clock Controller - 360 Degree Dial Synced with Main Clock ===== */

  var miniClock = null;
  var miniHand = null;
  var isDragging = false;
  var rafId = null;
  var observer = null;

  /* ===== Helpers ===== */

  function timeToAngleDeg(t) {
    // 0:00 = top (0°), clockwise. Returns angle in degrees (0-360).
    return ((t % 24) / 24) * 360;
  }

  function angleToTime(angleDeg) {
    // angleDeg: 0° = top, clockwise. Convert back to hours (0-24).
    var t = ((angleDeg % 360 + 360) % 360) / 360 * 24;
    return t;
  }

  function readMainClockTime() {
    var hand = document.getElementById('clockHand');
    if (!hand) return 12;
    var transform = hand.style.transform || '';
    // Format: translateX(-50%) rotate(ANGLEdeg)
    var match = transform.match(/rotate\(([^)]+)deg\)/);
    if (!match) return 12;
    var angle = parseFloat(match[1]);
    // setHandByTime: ang = timeToAngle(t) - 90
    // so angle + 90 = timeToAngle(t) = (t/24)*180
    // t = (angle + 90) / 180 * 24
    var t = ((angle + 90) / 180) * 24;
    return ((t % 24) + 24) % 24;
  }

  /* ===== Update Mini Clock Hand ===== */

  function setMiniHandByTime(t) {
    if (!miniHand) return;
    // Mini clock: 0° at top, clockwise
    var angle = timeToAngleDeg(t);
    miniHand.style.transform = 'translateX(-50%) rotate(' + angle + 'deg)';
  }

  // Public API for the main game's animate loop to call
  window.updateMiniClock = function (time) {
    setMiniHandByTime(time);
  };

  /* ===== Interaction ===== */

  function getMiniClockCenter() {
    if (!miniClock) return { x: 0, y: 0 };
    var rect = miniClock.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    };
  }

  function pointerAngleFromCenter(e) {
    var center = getMiniClockCenter();
    var dx = e.clientX - center.x;
    var dy = e.clientY - center.y;
    // atan2: angle from positive X axis. We want angle from top (negative Y).
    // angle from top = atan2(dx, -dy) in radians, converted to degrees
    var angleRad = Math.atan2(dx, -dy);
    var angleDeg = (angleRad * 180) / Math.PI;
    if (angleDeg < 0) angleDeg += 360;
    return angleDeg;
  }

  function onPointerDown(e) {
    if (!miniClock) return;
    // Only handle left mouse button or touch
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    isDragging = true;
    miniClock.setPointerCapture(e.pointerId);

    var angle = pointerAngleFromCenter(e);
    var newTime = angleToTime(angle);
    if (window.__setTime) {
      window.__setTime(newTime);
    }
    setMiniHandByTime(newTime);
  }

  function onPointerMove(e) {
    if (!isDragging || !miniClock) return;
    e.preventDefault();

    var angle = pointerAngleFromCenter(e);
    var newTime = angleToTime(angle);
    if (window.__setTime) {
      window.__setTime(newTime);
    }
    setMiniHandByTime(newTime);
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    if (miniClock && e.pointerId !== undefined) {
      try { miniClock.releasePointerCapture(e.pointerId); } catch (ex) { /* ignore */ }
    }
  }

  /* ===== Bidirectional Sync: Main -> Mini ===== */

  function startSyncObserver() {
    var hand = document.getElementById('clockHand');
    if (!hand) return;

    // MutationObserver on clock hand's style attribute
    if (typeof MutationObserver !== 'undefined') {
      try {
        observer = new MutationObserver(function (mutations) {
          mutations.forEach(function (mutation) {
            if (mutation.attributeName === 'style') {
              var t = readMainClockTime();
              setMiniHandByTime(t);
            }
          });
        });
        observer.observe(hand, { attributes: true, attributeFilter: ['style'] });
      } catch (e) {
        observer = null;
      }
    }

    // Fallback: RAF polling (also runs if observer is set, as belt-and-suspenders)
    function poll() {
      if (!observer) {
        // Only poll if MutationObserver is not available
        var t = readMainClockTime();
        setMiniHandByTime(t);
      }
      rafId = requestAnimationFrame(poll);
    }

    // Always run a slow poll to catch any edge cases
    var lastPolled = 0;
    function slowPoll(now) {
      if (now - lastPolled > 500) {
        lastPolled = now;
        var t = readMainClockTime();
        setMiniHandByTime(t);
      }
      requestAnimationFrame(slowPoll);
    }
    requestAnimationFrame(slowPoll);
  }

  /* ===== Build Mini Clock DOM ===== */

  function createMiniClockDOM() {
    var shell = document.querySelector('.clock-shell');
    if (!shell) {
      // Retry after a short delay - DOM might not be fully parsed
      setTimeout(createMiniClockDOM, 200);
      return;
    }

    // Create mini clock container
    miniClock = document.createElement('div');
    miniClock.id = 'miniClock';
    miniClock.className = 'mini-clock';

    // Face
    var face = document.createElement('div');
    face.className = 'mini-clock-face';

    // Tick marks (12)
    for (var i = 0; i < 12; i++) {
      var tick = document.createElement('div');
      tick.className = 'mini-tick';
      var angle = (i / 12) * 360;
      tick.style.transform = 'rotate(' + angle + 'deg) translateY(-50%)';
      face.appendChild(tick);
    }

    // Hour numbers (optional small numbers at 0, 6, 12, 18)
    var labels = [
      { h: 0, label: '0' },
      { h: 6, label: '6' },
      { h: 12, label: '12' },
      { h: 18, label: '18' }
    ];
    labels.forEach(function (item) {
      var lbl = document.createElement('div');
      lbl.className = 'mini-label';
      var angleDeg = timeToAngleDeg(item.h);
      var rad = (angleDeg - 90) * (Math.PI / 180);
      var radius = 0.35; // % of face radius
      var cx = 50, cy = 50;
      lbl.style.left = (cx + Math.cos(rad) * radius * 100) + '%';
      lbl.style.top = (cy + Math.sin(rad) * radius * 100) + '%';
      lbl.textContent = item.label;
      face.appendChild(lbl);
    });

    // Hand
    miniHand = document.createElement('div');
    miniHand.className = 'mini-clock-hand';

    // Center dot
    var centerDot = document.createElement('div');
    centerDot.className = 'mini-clock-center';

    face.appendChild(miniHand);
    face.appendChild(centerDot);
    miniClock.appendChild(face);

    // Insert before the clock-face div
    var clockFaceEl = document.getElementById('clockFace');
    if (clockFaceEl && clockFaceEl.parentNode === shell) {
      shell.insertBefore(miniClock, clockFaceEl);
    } else {
      shell.appendChild(miniClock);
    }

    // Set initial hand position
    var initialTime = readMainClockTime();
    setMiniHandByTime(initialTime);

    // Attach pointer events
    miniClock.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    // Also listen for lost capture
    miniClock.addEventListener('lostpointercapture', function () {
      isDragging = false;
    });

    // Start sync
    startSyncObserver();
  }

  /* ===== Injected Styles ===== */

  function injectStyles() {
    var style = document.createElement('style');
    style.textContent =
      '/* Mini Clock */' +
      '#miniClock {' +
      '  width: 90px;' +
      '  height: 90px;' +
      '  border-radius: 50%;' +
      '  background: rgba(255, 255, 255, 0.06);' +
      '  backdrop-filter: blur(12px);' +
      '  -webkit-backdrop-filter: blur(12px);' +
      '  border: 1px solid rgba(255, 255, 255, 0.1);' +
      '  position: absolute;' +
      '  left: -115px;' +
      '  bottom: 10px;' +
      '  cursor: pointer;' +
      '  touch-action: none;' +
      '}' +
      '.mini-clock-face {' +
      '  position: absolute;' +
      '  inset: 0;' +
      '  border-radius: 50%;' +
      '}' +
      '.mini-tick {' +
      '  position: absolute;' +
      '  top: 4px;' +
      '  left: 50%;' +
      '  width: 1px;' +
      '  height: 8px;' +
      '  background: rgba(255, 255, 255, 0.3);' +
      '  transform-origin: center 41px;' +
      '}' +
      '.mini-label {' +
      '  position: absolute;' +
      '  transform: translate(-50%, -50%);' +
      '  color: rgba(255, 255, 255, 0.35);' +
      '  font-size: 0.5rem;' +
      '  pointer-events: none;' +
      '  font-weight: 500;' +
      '}' +
      '.mini-clock-hand {' +
      '  position: absolute;' +
      '  left: 50%;' +
      '  top: 50%;' +
      '  width: 3px;' +
      '  height: 38%;' +
      '  background: linear-gradient(180deg, #fff, #f2d6a4);' +
      '  border-radius: 999px;' +
      '  transform-origin: top center;' +
      '  transform: translateX(-50%) rotate(0deg);' +
      '  pointer-events: none;' +
      '}' +
      '.mini-clock-center {' +
      '  position: absolute;' +
      '  left: 50%;' +
      '  top: 50%;' +
      '  width: 8px;' +
      '  height: 8px;' +
      '  transform: translate(-50%, -50%);' +
      '  border-radius: 50%;' +
      '  background: #fff;' +
      '  pointer-events: none;' +
      '  box-shadow: 0 0 6px rgba(255, 255, 255, 0.3);' +
      '}' +
      '/* Responsive */' +
      '@media (max-width: 720px) {' +
      '  #miniClock {' +
      '    width: 60px;' +
      '    height: 60px;' +
      '    left: -80px;' +
      '    bottom: 6px;' +
      '  }' +
      '  .mini-tick {' +
      '    height: 5px;' +
      '    transform-origin: center 26px;' +
      '  }' +
      '  .mini-clock-hand {' +
      '    width: 2px;' +
      '    height: 34%;' +
      '  }' +
      '  .mini-clock-center {' +
      '    width: 6px;' +
      '    height: 6px;' +
      '  }' +
      '  .mini-label {' +
      '    font-size: 0.4rem;' +
      '  }' +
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
    createMiniClockDOM();
  }

  init();
})();
