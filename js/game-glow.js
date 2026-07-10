/* ================================================================
   game-glow.js — Score Feedback Glow Handler (Demand 4)
   Self-contained IIFE module.
   Detects score changes and triggers visual feedback.
   ================================================================ */
(function() {
  'use strict';

  /* ===== State ===== */
  var lastScore = -1;
  var observer = null;
  var edgeGlowOverlay = null;
  var scoreTextEl = null;
  var sceneEl = null;

  /* ===== Configuration ===== */
  var PLANET_GLOW_DURATION = 1100;   // matches glowPulse animation (1.1s)
  var EDGE_GLOW_DURATION = 2000;     // matches edgeGlowPulse animation (2s)
  var SHAKE_DURATION = 200;          // matches shake animation (0.2s)

  /* ==========================================================================
     Edge Glow Overlay
     ========================================================================== */

  /**
   * Create the edge glow overlay div and append to the scene.
   */
  function createEdgeGlowOverlay() {
    if (edgeGlowOverlay) return;

    edgeGlowOverlay = document.createElement('div');
    edgeGlowOverlay.id = 'edgeGlowOverlay';
    // Position and style are handled by CSS (#edgeGlowOverlay in game-visuals.css)
    // We set a few inline defaults in case the CSS file isn't loaded
    edgeGlowOverlay.style.cssText = [
      'position: fixed',
      'inset: 0',
      'pointer-events: none',
      'z-index: 30',
      'opacity: 0'
    ].join(';') + ';';

    // Append to the scene or body
    if (sceneEl) {
      sceneEl.appendChild(edgeGlowOverlay);
    } else {
      document.body.appendChild(edgeGlowOverlay);
    }
  }

  /* ==========================================================================
     Glow Effects
     ========================================================================== */

  /**
   * Trigger planet glow via postMessage to parent (index.html).
   * The parent must handle the 'planetGlow' message type.
   */
  function triggerPlanetGlow() {
    try {
      window.parent.postMessage({ type: 'planetGlow' }, '*');
    } catch (e) {
      /* cross-origin or unavailable */
    }
  }

  /**
   * Trigger edge glow on the overlay.
   */
  function triggerEdgeGlow() {
    if (!edgeGlowOverlay) createEdgeGlowOverlay();

    // Remove any existing animation
    edgeGlowOverlay.classList.remove('edge-glow');

    // Force reflow to restart animation
    void edgeGlowOverlay.offsetWidth;

    // Add the glow class
    edgeGlowOverlay.classList.add('edge-glow');

    // Auto-remove after animation duration
    setTimeout(function() {
      if (edgeGlowOverlay) {
        edgeGlowOverlay.classList.remove('edge-glow');
      }
    }, EDGE_GLOW_DURATION);
  }

  /**
   * Trigger screen shake on the body or scene.
   */
  function triggerScreenShake() {
    var target = sceneEl || document.body;

    // Remove any existing shake
    target.classList.remove('screen-shake');

    // Force reflow
    void target.offsetWidth;

    // Add shake
    target.classList.add('screen-shake');

    // Auto-remove
    setTimeout(function() {
      target.classList.remove('screen-shake');
    }, SHAKE_DURATION);
  }

  /* ==========================================================================
     Score Change Detection
     ========================================================================== */

  /**
   * Parse score from the score text element.
   * Expects format: "得分: 0" or similar.
   */
  function parseScoreFromElement(el) {
    if (!el) return -1;
    var text = el.textContent || '';
    // Try to find a number in the text
    var match = text.match(/(\d+)/);
    if (match) {
      return parseInt(match[1], 10);
    }
    return -1;
  }

  /**
   * Handle a detected score change.
   */
  function onScoreChange(newScore) {
    if (newScore < 0) return;

    var isFirstScore = (lastScore < 0);
    var isIncrease = (newScore > lastScore);
    var oldMultipleOf5 = lastScore > 0 && lastScore % 5 === 0;
    var newMultipleOf5 = newScore > 0 && newScore % 5 === 0;
    var crossedMultiple = !oldMultipleOf5 && newMultipleOf5;

    // On ANY score change: trigger planet glow
    if (isIncrease || isFirstScore) {
      triggerPlanetGlow();
    }

    // On score reaching multiples of 5: edge glow + screen shake
    if (crossedMultiple) {
      triggerEdgeGlow();
      triggerScreenShake();
    }

    lastScore = newScore;
  }

  /**
   * Start observing #scoreText for changes.
   */
  function startScoreObserver() {
    scoreTextEl = document.getElementById('scoreText');

    if (!scoreTextEl) {
      // Retry in 200ms
      setTimeout(startScoreObserver, 200);
      return;
    }

    // Read initial score
    lastScore = parseScoreFromElement(scoreTextEl);

    // Create MutationObserver to watch for text changes
    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(function(mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var mutation = mutations[i];
          if (mutation.type === 'characterData' || mutation.type === 'childList') {
            var newScore = parseScoreFromElement(scoreTextEl);
            if (newScore !== lastScore) {
              onScoreChange(newScore);
            }
            break;
          }
        }
      });

      observer.observe(scoreTextEl, {
        characterData: true,
        childList: true,
        subtree: true
      });
    }

    // Also poll as a fallback (every 500ms)
    setInterval(function() {
      var currentScore = parseScoreFromElement(scoreTextEl);
      if (currentScore !== lastScore) {
        onScoreChange(currentScore);
      }
    }, 500);

    console.log('[game-glow] Score observer started. Initial score:', lastScore);
  }

  /* ==========================================================================
     PostMessage Listener (for cross-frame communication)
     ========================================================================== */

  /**
   * Listen for messages from the parent window.
   * This allows the parent to request glow effects if needed.
   */
  function setupMessageListener() {
    window.addEventListener('message', function(e) {
      if (!e.data || !e.data.type) return;
      switch (e.data.type) {
        case 'triggerEdgeGlow':
          triggerEdgeGlow();
          break;
        case 'triggerScreenShake':
          triggerScreenShake();
          break;
      }
    });
  }

  /* ==========================================================================
     Initialization
     ========================================================================== */

  function init() {
    sceneEl = document.getElementById('scene');

    // Create the edge glow overlay
    createEdgeGlowOverlay();

    // Start observing score changes
    startScoreObserver();

    // Setup message listener for parent commands
    setupMessageListener();

    console.log('[game-glow] Initialized. Overlay created, observing score.');
  }

  /* ==========================================================================
     Public API (exposed on window)
     ========================================================================== */

  window.gameGlow = {
    triggerPlanetGlow: triggerPlanetGlow,
    triggerEdgeGlow: triggerEdgeGlow,
    triggerScreenShake: triggerScreenShake,
    getLastScore: function() { return lastScore; },
    reset: function() {
      lastScore = -1;
      if (edgeGlowOverlay) {
        edgeGlowOverlay.classList.remove('edge-glow');
      }
      if (sceneEl) {
        sceneEl.classList.remove('screen-shake');
      }
      document.body.classList.remove('screen-shake');
    }
  };

  /* ==========================================================================
     Start when DOM is ready
     ========================================================================== */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // Delay slightly to let princess.html's inline script finish
    setTimeout(init, 150);
  }

})();
