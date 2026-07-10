# 修复清单 & 需求核对

生成日期：2026-07-09 | 更新：2026-07-10 | 状态：P0/P1 已修复

---

## 一、requests.txt 逐条核对

### 需求 1：星星出现逻辑优化
- [ ] **单次显示 7-10s**：`js/game-stars.js` 已写，未实测
- [ ] **入场淡入 0.5-1s**：CSS `.fading-in` 已写
- [ ] **出场淡出 0.5-1s**：CSS `.fading-out` 已写
- [ ] **轻微闪烁 85%-100%**：JS 已写 flicker 逻辑
- [ ] **冷却 2-5 分钟**：JS 已写 cooldown
- [ ] **最多 8 颗**：JS 常量 `MAX_STARS = 8`
- [ ] **30 个预设愿望**：JS 已写，存 `little_prince_wishes`
- [ ] **新愿望优先展示**：排序逻辑已写
- [ ] **观景模式悬停显示愿望**：JS 已写 tooltip
- [ ] **其他模式有星星不显示愿望**：JS 已写判断
- [x] **避开 UI 控件区域**：位置限制在上 55%

### 需求 2：天体质感优化
- [ ] **星星 4 角星 + blur 2-4px + 光晕**：`css/game-visuals.css` 已写
- [ ] **太阳径向渐变 + 多层光晕**：CSS 已写
- [ ] **月亮渐变 + 淡蓝光晕**：CSS 已写
- [ ] **白天偏暖黄 / 夜晚偏冷蓝**：`.sky-phase-day` / `.sky-phase-night` CSS
- [ ] **CSS 已写但未验证生效**：需要检查 princess.html 是否正确引入 sky-phase class

### 需求 3：太阳月亮问候气泡 + 心情树洞
- [ ] **第 8+15k 秒触发**：`js/game-bubbles.js` 定时器已写
- [ ] **3 秒后消失**：auto-remove 已写
- [ ] **随机问候语+鸡汤**：内容池已写，避免重复最近 3 条
- [ ] **气泡样式圆角+三角尾巴**：CSS 已写
- [x] **点击弹出输入框**：modal 已写
- [x] **AI 对接 DeepSeek**：API 调用已写
- [x] **ESC/点击外关闭**：事件已写
- [x] **无尽模式不实现**：JS 判断 gameMode
- [x] **🔴 气泡不跟随日月移动**：✅ 已修复 — 添加 RAF 实时跟踪 `updateBubblePosition()`

### 需求 4：得分反馈优化
- [ ] **任意得分星球暖光晕**：`js/game-glow.js` + `planetGlow` postMessage
- [ ] **高分 5-10 网页边缘光晕**：`#edgeGlowOverlay` CSS 已写
- [ ] **屏幕震动**：`.screen-shake` CSS keyframe 已写
- [ ] **动画时长 0.3s on / 0.5s hold / 0.3s off**：CSS 已写
- [ ] **未验证生效**：需测 score 触发

### 需求 5：双控制器同步
- [ ] **小圆钟在左侧 20-30px**：`js/game-controller.js` 已写
- [ ] **360° 旋转 + 12 刻度**：已写
- [ ] **拖拽/点击交互**：pointer 事件已写
- [ ] **双向同步**：MutationObserver + RAF fallback
- [x] **🔴 小圆钟挤歪主表盘**：✅ 已修复 — 改为 `position:absolute; left:-115px`，不再用 flex

### 需求 6：24 帧玫瑰花
- [ ] **左下角 80-120px**：`js/game-rose.js` 已写 SVG
- [ ] **花苞→盛开→半谢→枯萎 24 帧**：4 阶段 SVG 参数生成
- [ ] **每摘 1 星推进 1 帧**：score polling 已写
- [ ] **24 帧后循环**：`currentFrame = (currentFrame + 1) % totalFrames`
- [ ] **存 localStorage**：`little_prince_rose_frame`
- [ ] **未验证动画效果**：需实测 SVG 渐变是否自然

### 需求 7：音效系统
- [ ] **星星出现叮铃**：`game-sound.js` `starAppear` 已写
- [ ] **摘星成功叮**：`starCatch` 已写
- [ ] **得分短音/高分长音+和弦**：`score` / `scoreHigh` 已写
- [ ] **气泡噗声**：`bubble` 已写
- [ ] **键盘声音**：`keyboard` 已写
- [ ] **静音开关**：读取 `window.soundOn`
- [ ] **🔴 音效未实际触发**：各模块未调用 `window.playSound()`，需在对应事件处加调用
- [ ] **🔴 音量按钮重复**：原 `#soundBtn` 需删除，只保留 game-sound.js 管理

### 需求 8：心情图表动态展示
- [ ] **自动填充前 6 天**：`index.html` `getDiaryData()` 已写
- [ ] **随机但合理**：不连续 3 天相同
- [ ] **动态入场动画**：stagger 延迟已写
- [ ] **悬停显示详情**：chart-tooltip 已写
- [ ] **🔴 第一个日期与 Y 轴重叠**：需调 chart padding
- [ ] **🔴 全量重绘不美观**：需改为单点增量更新
- [ ] **🔴 出现浏览器滚动条**：`.mood-diary-card` 需 `overflow:hidden` + 自定义滚动
- [ ] **显示 6 天一页，可左右滑无滚动条**：需实现 touch/swipe 或箭头翻页

### 需求 9：浏览器缓存 + Python 清除脚本
- [x] **localStorage 统一前缀 `little_prince_`**：`js/game-storage.js` 已完成
- [x] **实时写入、加载恢复**：已完成
- [x] **Python 清除脚本**：`clear_cache.py` + `clear_cache.html` 已完成
- [x] **迁移旧 key**：`migrate()` 已写

### 需求 10：天空快速滚动
- [x] **60 秒按钮**：`sky.html` 已加
- [x] **暂停/恢复/重置**：状态机已写
- [ ] **🔴 按钮位置在右下角**：需改到屏幕右侧中间

---

## 二、用户反馈的额外 bug

| # | 问题 | 状态 | 修复说明 |
|:--:|------|:--:|----------|
| 1 | **音量按钮显示两个** | ✅ | game-sound.js 移除 #soundBtn 重复监听，统一由内联脚本管理 |
| 2 | **许愿星按钮被删/功能缺失** | ✅ | 确认 `#wishBtn` 存在且功能正常 |
| 3 | **小圆钟把主表盘挤右移** | ✅ | 改为 `position:absolute; left:-115px` |
| 4 | **气泡不跟日月实时移动** | ✅ | 添加 RAF 循环 `updateBubblePosition()` |
| 5 | **心情图表 Y 轴重叠** | ✅ | `pad.left` 从 22 → 35 |
| 6 | **新心情后全量重绘** | ✅ | 保存时 `drawMoodChart(true)` 无动画增量更新 |
| 7 | **心情日记出现滚动条** | ✅ | `overflow:hidden` + ◂▸ 翻页（6天/页） |
| 8 | **小王子 UI 显示错误** | ⚠️ | 需用户截图确认 |
| 9 | **音效未实际发声** | ✅ | 摘星→starCatch，每10分→scoreHigh，键盘→keyboard，气泡→bubble |
| 10 | **天空按钮位置** | ✅ | 改为 `top:50%;right:20px;transform:translateY(-50%)` |

---

## 三、修复状态（2026-07-10 更新）

### P0（阻塞性 bug）— 全部完成 ✅
1. ✅ 心情图表（重叠+滚动条+重绘） — `index.html`
2. ✅ 小圆钟布局 — `game-controller.js`
3. ✅ 音量按钮去重 + 许愿星验证 — `princess.html` + `game-sound.js`
4. ✅ 气泡实时跟踪日月 — `game-bubbles.js`

### P1（功能缺失）— 全部完成 ✅
5. ✅ 音效接入游戏事件 — `princess.html` 内联 + `game-bubbles.js`
6. ✅ 天空按钮移到右中 — `sky.html`

### P2（验证调优）— 待浏览器实测
7. 验证星星逻辑（30预设+渐变+冷却）
8. 验证玫瑰花 SVG 动画
9. 验证得分光晕
10. 验证天体质感 CSS

---

## 四、关键文件速查

| 文件 | 行数 | 修改内容 |
|------|:----:|----------|
| `princess.html` | ~1350 | 音效去重、playSound 调用、恢复 #soundBtn 单例 |
| `index.html` | ~1150 | mood chart: pad.left=35, 6天翻页, overflow:hidden, 增量更新 |
| `js/game-controller.js` | ~350 | mini clock: position:absolute, left:-115px |
| `js/game-bubbles.js` | ~530 | RAF 气泡跟踪 + playSound('bubble') |
| `js/game-sound.js` | ~290 | 移除 #soundBtn 依赖，纯被动引擎 |
| `sky.html` | ~1300 | 按钮移至右中 (top:50%;right:20px) |
| `sky.html` | ~1300 | 改按钮位置 |
| `css/game-visuals.css` | ~280 | 验证 sky-phase class 生效 |
