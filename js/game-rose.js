/**
 * Little Prince Game - 24-Frame Rose Lifecycle
 * Frames 0-11: Blooming (bud → full bloom), stops at peak (frame 11)
 * Frames 12-23: Wilting (full bloom → dead)
 * Score up → advance bloom. Lose life → wilt animation over 1s then reset to 0.
 */
(function() {
  'use strict';
  var currentFrame = 0;
  var totalFrames = 24;
  var bloomFrames = 12;  // frames 0-11 are blooming, 12-23 are wilting
  var lastScore = 0;
  var roseContainer = null;
  var frameLabel = null;
  var wiltTimer = null;

  function generateRoseSVG(frame) {
    var p = frame / (totalFrames - 1); // 0 to 1

    var stage; // 0=bud, 1=opening, 2=bloom, 3=full, 4=wilting, 5=dead
    if (frame < 3) stage = 0;           // bud
    else if (frame < 6) stage = 1;      // opening
    else if (frame < 9) stage = 2;      // early bloom
    else if (frame <= 11) stage = 3;    // full bloom peak
    else if (frame < 18) stage = 4;     // wilting
    else stage = 5;                     // dead/dying

    var petalOpen, petalColor, stemCurve, leafY, glowR, glowO, petalCount;

    if (stage === 0) {
      var t = frame / 3;
      petalOpen = 0.08 + t * 0.2;
      petalColor = frame < 2 ? '#d6336c' : '#e84393';
      stemCurve = 0; leafY = 55; glowR = 6 + t * 4; glowO = 0.03 + t * 0.05;
    } else if (stage === 1) {
      var t = (frame - 3) / 3;
      petalOpen = 0.3 + t * 0.35;
      petalColor = frame < 5 ? '#f06292' : '#fd79a8';
      stemCurve = 1 + t * 2; leafY = 52 - t * 8; glowR = 12 + t * 6; glowO = 0.1 + t * 0.08;
    } else if (stage === 2) {
      var t = (frame - 6) / 3;
      petalOpen = 0.65 + t * 0.25;
      petalColor = '#ff6b9d';
      stemCurve = 3 + t; leafY = 44 - t * 4; glowR = 18 + t * 4; glowO = 0.18 + t * 0.05;
    } else if (stage === 3) {
      var t = (frame - 9) / 3;
      petalOpen = 0.9 + t * 0.1;
      petalColor = t < 0.5 ? '#ff8eb3' : '#ffb3cc';
      stemCurve = 4 + t; leafY = 40; glowR = 22 + t * 4; glowO = 0.23 + t * 0.05;
    } else if (stage === 4) {
      var t = (frame - 12) / 6;
      petalOpen = 1.0 - t * 0.4;
      petalColor = t < 0.5 ? '#d4879a' : '#b8738a';
      stemCurve = 5 - t * 2; leafY = 40 + t * 20; glowR = 26 - t * 16; glowO = 0.28 - t * 0.22;
    } else {
      var t = (frame - 18) / 6;
      petalOpen = 0.6 - t * 0.5;
      petalColor = t < 0.5 ? '#9a6b7a' : '#7a5560';
      stemCurve = 3 - t * 3; leafY = 60 + t * 15; glowR = 10 - t * 8; glowO = 0.06 - t * 0.05;
    }

    var cx = 50, cy = 38, petals = '';
    var maxR = 7 + petalOpen * 22;
    petalCount = (stage >= 3) ? 5 : 5;
    for (var i = 0; i < petalCount; i++) {
      var a = (i / petalCount) * Math.PI * 2 - Math.PI / 2;
      var px = cx + Math.cos(a) * maxR * 0.6;
      var py = cy + Math.sin(a) * maxR * 0.5;
      var pr = maxR * (0.35 + 0.12 * Math.sin(i * 1.7));
      if (stage >= 4) { py += (stage === 4 ? (frame - 12) * 0.8 : 6); pr *= 0.7; }
      petals += '<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="'+pr.toFixed(1)+'" fill="'+petalColor+'" opacity="'+(0.55+petalOpen*0.4).toFixed(2)+'"/>';
    }
    var centerR = 3 + petalOpen * 4;
    if (stage >= 4) centerR *= 0.5;
    var center = '<circle cx="'+cx+'" cy="'+cy+'" r="'+centerR.toFixed(1)+'" fill="#'+(stage>=4?'c0816e':'ffde5c')+'" opacity="0.9"/>';

    var sy1 = cy + maxR * 0.5;
    var sx2 = cx + stemCurve;
    var stem = '<path d="M'+cx+','+sy1+' Q'+(cx+stemCurve)+','+((sy1+90)/2)+' '+sx2+',90" stroke="#4CAF50" stroke-width="'+(2.2+petalOpen*0.6).toFixed(1)+'" fill="none" stroke-linecap="round"/>';

    var lo = stage >= 4 ? Math.max(0.1, 0.8 - (frame - 12) * 0.06) : 0.85;
    var leaf = '<ellipse cx="'+(sx2+8)+'" cy="'+leafY+'" rx="10" ry="4" fill="#66BB6A" opacity="'+lo.toFixed(1)+'" transform="rotate(-20,'+(sx2+8)+','+leafY+')"/>';
    leaf += '<ellipse cx="'+(sx2-6)+'" cy="'+(leafY+12)+'" rx="9" ry="3.5" fill="#81C784" opacity="'+(lo*0.7).toFixed(1)+'" transform="rotate(15,'+(sx2-6)+','+(leafY+12)+')"/>';

    var glow = '<circle cx="'+cx+'" cy="'+cy+'" r="'+glowR+'" fill="rgba(255,150,180,'+Math.max(0, glowO).toFixed(3)+')"/>';

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">'+glow+stem+leaf+petals+center+'</svg>';
  }

  function updateDisplay() {
    if (!roseContainer) return;
    var old = roseContainer.querySelector('svg');
    if (old) old.remove();
    var d = document.createElement('div'); d.innerHTML = generateRoseSVG(currentFrame);
    var svg = d.firstChild;
    svg.style.filter = 'drop-shadow(0 2px 6px rgba(255,107,157,0.3))';
    roseContainer.insertBefore(svg, frameLabel);
    if (frameLabel) frameLabel.textContent = (currentFrame+1)+'/'+totalFrames;
  }

  /* Advance bloom: move toward frame 11 (peak), stop there */
  function bloom() {
    if (currentFrame < bloomFrames - 1) {
      currentFrame++;
      updateDisplay();
      try { localStorage.setItem('little_prince_rose_frame', currentFrame); } catch(e) {}
    }
    // If already at peak (frame 11) or beyond, stay
  }

  /* Wilt: animate from current frame → frame 23 over 1 second, then reset to 0 */
  function wilt() {
    if (wiltTimer) clearInterval(wiltTimer);
    var startFrame = currentFrame;
    var endFrame = totalFrames - 1; // 23
    var steps = 15;  // 15 steps over ~1 second
    var stepMs = 67; // ~1000ms / 15

    var step = 0;
    wiltTimer = setInterval(function() {
      step++;
      var progress = step / steps;
      currentFrame = Math.round(startFrame + (endFrame - startFrame) * progress);
      if (currentFrame > endFrame) currentFrame = endFrame;
      updateDisplay();

      if (step >= steps) {
        clearInterval(wiltTimer);
        wiltTimer = null;
        // Reset to frame 0 after a brief pause
        setTimeout(function() {
          currentFrame = 0;
          updateDisplay();
          try { localStorage.setItem('little_prince_rose_frame', 0); } catch(e) {}
        }, 200);
      }
    }, stepMs);
  }

  function init() {
    roseContainer = document.createElement('div');
    roseContainer.id = 'roseContainer';
    roseContainer.style.cssText = 'position:absolute;bottom:20px;left:20px;z-index:20;pointer-events:none;display:flex;flex-direction:column;align-items:center;';
    var scene = document.querySelector('.scene');
    if (scene) scene.appendChild(roseContainer);
    frameLabel = document.createElement('div');
    frameLabel.style.cssText = 'color:rgba(255,255,255,0.3);font-size:10px;margin-top:2px;font-family:sans-serif;display:none;';
    roseContainer.appendChild(frameLabel);

    try { var s = localStorage.getItem('little_prince_rose_frame'); if (s !== null) currentFrame = parseInt(s) % totalFrames; } catch(e) {}
    // If saved frame is in wilting phase, reset to peak bloom
    if (currentFrame >= bloomFrames) currentFrame = bloomFrames - 1;
    updateDisplay();

    // Monitor score changes
    setInterval(function() {
      var el = document.getElementById('scoreText');
      if (!el) return;
      var m = (el.textContent||'').match(/(\d+)/);
      var sc = m ? parseInt(m[1]) : 0;
      if (sc > lastScore) {
        var diff = sc - lastScore;
        for (var i = 0; i < diff; i++) bloom();
        lastScore = sc;
      } else if (sc < lastScore) {
        // Score decreased = lost a life → wilt!
        lastScore = sc;
        wilt();
      }
    }, 300);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); }
  else { init(); }

  window.roseAdvance = bloom;
  window.roseWilt = wilt;
  window.roseGetFrame = function(){ return currentFrame; };
})();
