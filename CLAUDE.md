# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

"小王子星球"——以《小王子》为主题的治愈系心理健康单页网站，面向中文用户。上海大同中学项目。

## 运行方式

纯静态 HTML 网站，无需构建。直接用浏览器打开 `index.html`，或用任意静态服务器：

```bash
python -m http.server 8080
```

JS 语法验证：
```bash
for f in js/game-*.js; do node --check "$f" && echo "$f: OK"; done
```

## 架构

### 关键约定

- **CSS 变量**定义在 `index.html` `:root` 中（`--color-accent-1: #E8A87C` 等），暖色调体系
- **`$` 快捷函数**：`const $ = s => document.querySelector(s);` 在 index.html 和 princess.html 内联脚本中均有定义
- **indent**：2 空格，无分号结尾的压缩风格 CSS
- **编辑注意**：Edit 工具对缩进敏感，大段修改建议用 Python 脚本或 Bash sed

### 主页 (`index.html`)：4 层 SPA

纯原生 JS，4 个 layer 淡入淡出/缩放切换（0.8s cubic-bezier）：

| Layer | ID | 内容 |
|-------|-----|------|
| 1 入口 | `#layer-entrance` | 星空 + 旋转星球 + 心情日记弹窗 + Explore |
| 2 语录 | `#layer-quotes` | 粒子画布 + 61条语录打字机效果 + 呼吸冥想遮罩 |
| 3 游戏 | `#layer-game` | iframe 加载 `princess.html`，叠加 AI 树洞聊天 |
| 4 天空 | `#layer-sky` | iframe 加载 `sky.html`，太空探索 |

全局：背景音乐 (`audio.mp3`)、首次点击全屏、html2canvas 截图。

**重要：`index.html` 内联 JS（~1000 行），不在 `js/` 目录中。** Layer 1 的心情日记按钮和 Layer 2 的呼吸冥想按钮都在内联脚本中处理。

### 游戏 (`princess.html`)：模块化架构

游戏主页 (~1350 行)，内联 JS 处理核心循环。**三模式**：观景（自由）→ 禅模式（自动吸球）→ 无尽模式（计分+5条命）。**新功能模块已抽取到独立文件：**

```
princess.html
├── 内联 <style> + 内联 <script>（核心循环，不可拆分）
├── <link> css/game-visuals.css     ← 天体质感 + 得分光晕
├── <script> js/game-storage.js     ← 统一 localStorage 层
├── <script> js/game-sound.js       ← Web Audio 音效引擎
├── <script> js/game-stars.js       ← 许愿星系统
├── <script> js/game-glow.js        ← 得分光晕反馈
├── <script> js/game-rose.js        ← 24帧玫瑰花动画
├── <script> js/game-bubbles.js     ← 日月问候气泡 + AI树洞
└── <script> js/game-controller.js  ← 小圆钟控制器
```

**模块加载顺序重要**：storage 必须最先加载，sound 需在 stars/glow/bubbles 之前。

**内联脚本暴露的全局 API**：`window.__setTime(t)` — 外部模块通过它设置游戏时间。

**模块暴露的全局 API**：
- `window.LittlePrinceStorage` — 统一缓存读写（前缀 `little_prince_`）
- `window.soundOn` — 全局静音开关（boolean），由 princess.html 内联 #soundBtn 控制
- `window.playSound('starAppear'|'starCatch'|'score'|'scoreHigh'|'bubble'|'keyboard')`
- `window.setSoundVolume(v)` / `window.isSoundMuted()` — 音量控制
- `window.wishStarManager` — 许愿星管理（`addWish()`, `getWishes()`, `refresh()`）
- `window.gameGlow` — 触发光晕（`triggerPlanetGlow()`, `triggerEdgeGlow()`）
- `window.roseAdvance()` / `window.roseGetFrame()` — 玫瑰花帧控制
- `window.updateMiniClock(time)` — 小圆钟同步

### 音效系统架构

- `game-sound.js` 是**纯被动引擎**，不操作 DOM，不创建按钮
- `window.soundOn` 由 `princess.html` 内联 `#soundBtn` 点击切换
- `game-sound.js` 不再监听 `#soundBtn`（避免重复绑定）
- `princess.html` 内联的 `playClickSound`/`playKeySound` 已替换为 `window.playSound('keyboard')`
- 摘星得分 → `playSound('starCatch')`，每10分 → `playSound('scoreHigh')`，气泡 → `playSound('bubble')`

### 小圆钟布局

- `#miniClock` 使用 `position: absolute; left: -115px; bottom: 10px` 定位在 `.clock-shell` 左侧
- 响应式：`@media (max-width: 720px)` 下 `left: -80px`
- **不再使用 flex 布局**，避免挤歪主表盘

### localStorage 标准化

所有新功能使用 `little_prince_` 前缀。迁移映射：
- `littlePrinceAchievements` → `little_prince_achievements`
- `moodDiary` → `little_prince_mood_diary`
- `wishingStars` → `little_prince_wishes`

缓存清除：运行 `python clear_cache.py` 或双击 `clear_cache.html`。

### 跨页面通信

`index.html` ↔ `princess.html` (iframe) 通过 `window.postMessage`：
- `gameStarted`、`openChat`、`hideSkyBtn`、`showSkyBtn`、`score`、`skyPhase`
- 新增：`planetGlow` — 触发入口页星球暖光晕

### 两套并行代码

`js/main.js` + `css/style.css` 是独立传统多段落版，与 `index.html` 四层 SPA **不互通**。修改前先确认版本。

## AI 集成

- API：DeepSeek Chat (`deepseek-chat`)，endpoint `https://api.deepseek.com/v1/chat/completions`
- 两处调用：
  1. **心事树洞**（index.html 内联）：用户选心情 + 输入 → AI 心理咨询师回复（限50字）
  2. **星星树洞**（js/game-bubbles.js）：气泡点击 → 输入心情 → AI 以星星口吻回复（限60字）
- **安全警告：API Key 明文硬编码在 `index.html` 和 `js/main.js`，长期应迁移至后端代理。**

## 新增功能清单（答辩版）

| 功能 | 位置 | 文件 |
|------|------|------|
| 🧘 4-7-8 呼吸冥想 | Layer 2 语录页 | `index.html` 内联 |
| 📔 心情日记+情绪曲线 | Layer 1 入口页 | `index.html` 内联（6天/页，◂▸翻页） |
| ⭐ 许愿星（30预设+用户） | 游戏夜空 | `js/game-stars.js` |
| 🎨 天体质感优化 | 游戏日月星 | `css/game-visuals.css` |
| 💬 日月问候气泡+AI | 游戏太阳/月亮旁 | `js/game-bubbles.js` |
| ✨ 得分光晕反馈 | 游戏得分时 | `js/game-glow.js` |
| 🕐 小圆钟双控制器 | 游戏底部时钟 | `js/game-controller.js` |
| 🌹 24帧玫瑰花 | 游戏左下角 | `js/game-rose.js` |
| 🔊 Web Audio 音效 | 游戏全局 | `js/game-sound.js` |
| 🚀 45秒太空快滚 | 天空页 | `sky.html` |
| 💾 统一缓存+清除工具 | 全局 | `js/game-storage.js` + `clear_cache.py` |

## 内容文件

- 61 条治愈语录：`index.html` 内联和 `js/main.js`（两份独立副本）
- 10 篇心理学散文：`doc/article_01.md` ~ `doc/article_10.md`
- 图片：`images/bg/`（太空背景）、`images/elements/`（游戏精灵）、根目录 SVG/PNG

## 最近修复 (2026-07-10)

| 修复 | 文件 | 说明 |
|------|------|------|
| 小圆钟布局 | `js/game-controller.js` | 从 flex 子元素改为 `position:absolute`，不再挤歪主表盘 |
| 音效按钮去重 | `princess.html` + `js/game-sound.js` | 移除 game-sound.js 对 #soundBtn 的重复监听，统一由内联脚本管理 |
| 气泡实时跟踪 | `js/game-bubbles.js` | 添加 RAF 循环实时更新气泡位置，跟随日月移动 |
| 心情图表翻页 | `index.html` | 6天/页带 ◂▸ 翻页，`overflow:hidden` 禁止滚动条，保存后增量更新 |
| 音效接入事件 | `princess.html` | 摘星→starCatch，每10分→scoreHigh，键盘→keyboard，气泡→bubble |
| 天空按钮重定位 | `sky.html` | 从右下角移至屏幕右侧中间 (`top:50%;right:20px;transform:translateY(-50%)`) |
