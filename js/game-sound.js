(function() {
  'use strict';

  /* ===== Sound Engine - HTML5 Audio with WAV files ===== */

  if (typeof window.soundOn === 'undefined') { window.soundOn = true; }
  var volume = 0.8;

  // Pre-load audio elements
  var sounds = {};
  var soundFiles = {
    starAppear: 'sounds/starAppear.wav',
    starCatch: 'sounds/starCatch.wav',
    score: 'sounds/score.wav',
    scoreHigh: 'sounds/scoreHigh.wav',
    bubble: 'sounds/bubble.wav',
    keyboard: 'sounds/keyboard.wav'
  };

  function loadVolume() {
    try {
      var v = localStorage.getItem('little_prince_volume');
      if (v !== null) {
        volume = parseFloat(v);
        if (isNaN(volume) || volume < 0 || volume > 1) volume = 0.8;
      }
    } catch (e) { /* ignore */ }
  }

  function saveVolume() {
    try {
      localStorage.setItem('little_prince_volume', String(volume));
    } catch (e) { /* ignore */ }
  }

  window.setSoundVolume = function (v) {
    volume = Math.max(0, Math.min(1, v));
    saveVolume();
    Object.keys(sounds).forEach(function (key) {
      if (sounds[key]) sounds[key].volume = volume;
    });
  };

  window.isSoundMuted = function () {
    return !window.soundOn;
  };

  /* ===== Public API ===== */

  window.playSound = function (name) {
    if (!window.soundOn) { console.log('[sound] playSound(' + name + ') blocked: muted'); return; }
    if (!sounds[name]) {
      var file = soundFiles[name];
      if (!file) { console.log('[sound] playSound(' + name + ') no file'); return; }
      var audio = new Audio(file);
      audio.volume = volume;
      sounds[name] = audio;
      console.log('[sound] Lazy-loaded audio: ' + name + ' (' + file + ')');
    }
    var a = sounds[name];
    if (!a) return;
    try {
      a.currentTime = 0;
      a.play().then(function() {
        console.log('[sound] Playing: ' + name);
      }).catch(function (e) {
        console.log('[sound] Play blocked: ' + name + ' (' + e.message + ')');
      });
    } catch (e) { console.log('[sound] Error: ' + name + ' ' + e); }
  };

  /* ===== Init ===== */

  function init() {
    console.log('[sound] init() called, soundOn=' + window.soundOn);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }
    loadVolume();
  }

  init();
})();
