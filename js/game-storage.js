/**
 * Little Prince Game - Unified Storage Module
 * Standardizes all localStorage keys with 'little_prince_' prefix.
 * Usage: LittlePrinceStorage.get('achievements')
 */
window.LittlePrinceStorage = (function() {
  'use strict';

  var PREFIX = 'little_prince_';

  function prefixed(key) {
    // If key already has the prefix, don't double-prefix
    if (key.indexOf(PREFIX) === 0) return key;
    return PREFIX + key;
  }

  return {
    PREFIX: PREFIX,

    /** Get a value by key (without prefix). Returns parsed JSON or null. */
    get: function(key) {
      try {
        var raw = localStorage.getItem(prefixed(key));
        return raw !== null ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    /** Set a value by key (without prefix). Automatically JSON-serializes. */
    set: function(key, value) {
      try {
        localStorage.setItem(prefixed(key), JSON.stringify(value));
        return true;
      } catch (e) {
        console.warn('LittlePrinceStorage: failed to set', key, e);
        return false;
      }
    },

    /** Remove a key (without prefix). */
    remove: function(key) {
      localStorage.removeItem(prefixed(key));
    },

    /** Clear all keys that have the little_prince_ prefix. */
    clearAll: function() {
      var keys = this.getAllKeys();
      for (var i = 0; i < keys.length; i++) {
        localStorage.removeItem(keys[i]);
      }
    },

    /** List all localStorage keys that have the little_prince_ prefix. */
    getAllKeys: function() {
      var result = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) {
          result.push(k);
        }
      }
      return result;
    },

    /**
     * Migrate old unprefixed keys to new prefixed keys.
     * Safe: won't overwrite existing new keys if already migrated.
     */
    migrate: function() {
      var migrations = {
        'littlePrinceAchievements': 'achievements',
        'moodDiary': 'mood_diary',
        'wishingStars': 'wishes'
      };

      for (var oldKey in migrations) {
        if (!migrations.hasOwnProperty(oldKey)) continue;
        var newKey = migrations[oldKey];
        // Only migrate if old key exists and new key doesn't
        try {
          var oldVal = localStorage.getItem(oldKey);
          if (oldVal !== null && !localStorage.getItem(prefixed(newKey))) {
            localStorage.setItem(prefixed(newKey), oldVal);
          }
        } catch (e) {
          // Silently skip migration errors
        }
      }
    }
  };
})();
