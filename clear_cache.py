#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Little Prince Game - Cache Clearing Script
Clears all localStorage data for the game.
Usage: python clear_cache.py
"""
import sys
# Force UTF-8 output on Windows consoles
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

LITTLE_PRINCE_KEYS = [
    'little_prince_achievements',
    'little_prince_mood_diary',
    'little_prince_wishes',
    'little_prince_rose_frame',
    'little_prince_bubble_state',
    'little_prince_volume',
    'little_prince_first_visit',
    # Legacy keys (before prefix standardization)
    'littlePrinceAchievements',
    'moodDiary',
    'wishingStars',
]

def main():
    print("=" * 50)
    print("  小王子星球 - 缓存清除工具")
    print("  Clear all Little Prince game localStorage data")
    print("=" * 50)
    print()
    print("请在浏览器控制台 (F12 > Console) 中运行以下代码：")
    print()
    for key in LITTLE_PRINCE_KEYS:
        print(f'  localStorage.removeItem("{key}");')
    print()
    print('  // 或者一键清除所有：')
    print('  [' + ', '.join(f'"{k}"' for k in LITTLE_PRINCE_KEYS) + '].forEach(k => localStorage.removeItem(k));')
    print()
    print("✅ 清除完成后刷新页面即可。")
    print()
    print("=" * 50)

    # Also provide a Python-driven approach using a local HTML file
    html_content = '''<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Clear Cache</title></head>
<body>
<h2>小王子星球 - 缓存清除</h2>
<p id="status">Clearing...</p>
<script>
const keys = ''' + str(LITTLE_PRINCE_KEYS) + ''';
let cleared = 0;
keys.forEach(k => {
  if(localStorage.getItem(k) !== null) {
    localStorage.removeItem(k);
    cleared++;
  }
});
document.getElementById('status').textContent = 'Cleared ' + cleared + ' keys. You can close this page.';
</script>
</body></html>'''

    with open('clear_cache.html', 'w', encoding='utf-8') as f:
        f.write(html_content)
    print("✅ 已生成 clear_cache.html，双击打开即可清除浏览器缓存。")

if __name__ == '__main__':
    main()
