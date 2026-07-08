/* ============================================================
   治愈系网站 — 全站交互逻辑
   严格遵循 requests.txt 第 6-7 节功能规范
   纯原生 JavaScript，无第三方库依赖
   ============================================================ */

(function () {
  'use strict';

  /* ==========================================================
     0. 鸡汤文案数据（50+ 条内置）
     格式：纯文本字符串数组
     ========================================================== */
  const QUOTES = [
    '愿你在每一个清晨醒来，都能感受到这个世界依然温柔地爱着你。',
    '别害怕走得慢，只要你在向前，每一步都算数。',
    '你不需要成为别人眼中的完美，你只需要成为自己心中的完整。',
    '今天的烦恼，到了明天就是故事；今年的遗憾，到了明年就是礼物。',
    '像云朵一样柔软，像阳光一样温暖，像风一样自由。',
    '生活的裂缝，是光照进来的地方。',
    '你比自己想象中更坚强，比昨天更值得被爱。',
    '每一滴眼泪都是心灵在说话，倾听它，然后温柔地放下。',
    '世界上有一种英雄主义，就是看清生活的真相之后，依然热爱生活。',
    '累了就停下来，看看天空，看看花开，看看自己走了多远。',
    '你不必追赶任何人，每个人都有自己的时区。',
    '温柔地对待自己，就像对待一个刚刚学会走路的孩子。',
    '风会记得每一朵花的香，时光会记得每一个努力的你。',
    '把期待降到最低，把依赖变少，你会过得更好。',
    '与其仰望星空，不如做自己的星星，哪怕微弱，也在发光。',
    '所有的失去，都会以另一种方式归来。',
    '允许自己偶尔摆烂，允许自己偶尔不完美，允许自己只是一个普通人。',
    '当你觉得撑不住的时候，其实你已经撑了很久了。',
    '月亮不会奔你而来，星星也不会，但你会奔向更好的自己。',
    '那些无人问津的日子里，正是你悄悄变好的时候。',
    '生活不是为了赶路，而是为了感受路。',
    '总有一束光，会穿过黑暗，照进你的世界。',
    '你不必每天都快乐，但你要记得，快乐是一种选择。',
    '每一次心碎，都是为了给更温柔的东西腾出空间。',
    '今天的不开心就到此为止，明天依然光芒万丈。',
    '做自己，因为别人都有人做了。',
    '河流之所以能到达大海，是因为它懂得绕过障碍。',
    '学会与自己的焦虑共处，就像与一个老朋友握手言和。',
    '生命中最好的礼物，往往是那些你未曾期待却悄然降临的温暖。',
    '即使今天乌云密布，太阳依然在云层之上闪耀。',
    '你是一本书，有些章节精彩，有些章节平淡，但每一页都属于你。',
    '所谓的成长，就是学会把哭声调成静音的过程。',
    '一个人知道自己为什么而活，就可以忍受任何一种生活。',
    '愿你眼里有星辰，身边有微风，心中有暖阳。',
    '不要因为走得太远，而忘记为什么出发。',
    '如果你累了，学会休息，而不是放弃。',
    '这世间最温柔的词，莫过于"慢慢来"。',
    '把身体照顾好，把喜欢的事做好，把重要的人待好，你要的一切都在路上。',
    '真正的释怀，不是忘记，而是当别人再提起时，你心里不再有波澜。',
    '万物皆有裂痕，那是光照进来的地方。',
    '人生是一场修行，修的是心，行的是路。',
    '心若计较，处处都是怨言；心若放宽，时时都是春天。',
    '留一份沉默给自己，在沉默中修炼沉淀。',
    '山有顶峰，湖有彼岸，在人生漫漫长途中，万物皆有回转。',
    '你给世界一个什么姿态，世界将还你一个什么样的人生。',
    '有时候，我们做出的最艰难的决定，最终成为我们做过的最漂亮的事。',
    '愿所有梦见远方的人，心有惊雷，生似静湖。',
    '星光不问赶路人，时光不负有心人。',
    '你要相信，这个世界上真的有人过着你想要的生活。',
    '所谓无底深渊，下去，也是前程万里。',
    '人生就像一杯茶，不会苦一辈子，但总会苦一阵子。',
    '与其在意别人的背弃和不善，不如经营自己的尊严和美好。',
    '最好的状态是：眼里写满了故事，脸上却不见风霜。',
    '把日子过成诗，简单而精致。',
    '心存阳光，必有诗和远方；心中有爱，何惧人生荒凉。',
    '温柔是人间宝藏，愿你被世界温柔以待。',
    '有趣的人生，一半是山川湖海，一半是烟火日常。',
    '答案都在路上，自由都在风里。',
    '爱自己是终身浪漫的开始。',
    '不必太纠结于当下，也不必太忧虑于未来。',
    '人生没有白走的路，每一步都算数。'
  ];

  /* ==========================================================
     1. 全局配置
     ========================================================== */
  const CONFIG = {
    DEEPSEEK_API_KEY: 'sk-37c46934654e49d7afd43cd17de26226',
    DEEPSEEK_API_URL: 'https://api.deepseek.com/v1/chat/completions',
    DEEPSEEK_MODEL: 'deepseek-chat',
    PARTICLE_COUNT: 60,
    COOLDOWN_MS: 300,
    TYPE_SPEED: 75,
    MAX_TRAIL: 20,
    STAR_COUNT: 80,
    ARTICLE_COUNT: 10
  };

  /* ==========================================================
     2. 工具函数
     ========================================================== */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ==========================================================
     3. 功能 5：实时时间问候 (spec 7.5)
     ========================================================== */
  function getTimeGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return '早安，愿今天温柔待你 ☀️';
    if (hour >= 11 && hour < 14) return '午安，记得给自己片刻休息 🌿';
    if (hour >= 14 && hour < 18) return '下午好，阳光正好 🌤️';
    if (hour >= 18 && hour < 22) return '晚上好，卸下一天的疲惫吧 🌙';
    return '夜深了，愿好梦与你相伴 ✨';
  }

  /* ==========================================================
     4. 功能 1：粒子动画背景 — Canvas 2D (spec 7.1)
     ========================================================== */
  function initParticleCanvas() {
    const canvas = $('#particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const section1 = $('#section1');
    let particles = [];
    let animId;
    let mouseX = -999;
    let mouseY = -999;

    const COLORS = [
      'rgba(255, 255, 255, 0.6)',
      'rgba(232, 168, 124, 0.4)',
      'rgba(195, 141, 158, 0.3)'
    ];

    function resize() {
      const rect = section1.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    function createParticle() {
      return {
        x: Math.random() * canvas.width,
        y: canvas.height + Math.random() * 20,
        radius: Math.random() * 3 + 2,          // 2px ~ 5px
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        speed: Math.random() * 0.6 + 0.2,       // 0.2 ~ 0.8
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.01 + 0.005,
        swayAmp: Math.random() * 30 + 15
      };
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
        const p = createParticle();
        p.y = Math.random() * canvas.height; // 初始随机分布
        particles.push(p);
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 鼠标避让
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const angle = Math.atan2(dy, dx);
          const pushX = Math.cos(angle) * 0.3;
          const pushY = Math.sin(angle) * 0.3;
          p.x += pushX;
          p.y += pushY;
        }

        // 上升
        p.y -= p.speed;

        // 横向摆动
        p.swayOffset += p.swaySpeed;
        p.x += Math.sin(p.swayOffset) * 0.3;

        // 重置到底部
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }

        // 边界修正
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;

        // 绘制
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      animId = requestAnimationFrame(animate);
    }

    // 鼠标跟踪（仅在 section1 内）
    section1.addEventListener('mousemove', function (e) {
      const rect = section1.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    });

    section1.addEventListener('mouseleave', function () {
      mouseX = -999;
      mouseY = -999;
    });

    // 窗口大小改变时重新计算
    window.addEventListener('resize', resize);

    resize();
    initParticles();
    animate();

    return function cleanup() {
      if (animId) cancelAnimationFrame(animId);
    };
  }

  /* ==========================================================
     5. 功能 2：打字机效果 (spec 7.2)
     ========================================================== */
  function typeWriter(element, text, speed) {
    speed = speed || CONFIG.TYPE_SPEED;

    // 清除旧内容
    element.innerHTML = '';

    const cursor = document.createElement('span');
    cursor.className = 'type-cursor';
    cursor.textContent = '|';
    element.appendChild(cursor);

    let i = 0;
    const timer = setInterval(function () {
      if (i < text.length) {
        const char = document.createTextNode(text.charAt(i));
        element.insertBefore(char, cursor);
        i++;
      } else {
        clearInterval(timer);
        cursor.style.animation = 'blink 1s step-end infinite';
      }
    }, speed);

    return timer;
  }

  /* ==========================================================
     6. 鸡汤轮播逻辑
     ========================================================== */
  function initQuoteCarousel() {
    const quoteDisplay = $('#quote-display');
    const btnPrev = $('#btn-prev');
    const btnNext = $('#btn-next');
    const btnScreenshot = $('#btn-screenshot');

    let currentIndex = 0;
    let typeTimer = null;
    let cooldown = false;

    function showQuote(index) {
      if (cooldown) return;
      cooldown = true;

      // 中断当前打字
      if (typeTimer) {
        clearInterval(typeTimer);
        typeTimer = null;
      }

      // 确保 index 在范围内
      if (index < 0) index = QUOTES.length - 1;
      if (index >= QUOTES.length) index = 0;
      currentIndex = index;

      // 打字机效果
      typeTimer = typeWriter(quoteDisplay, QUOTES[currentIndex]);

      // 冷却时间
      setTimeout(function () {
        cooldown = false;
      }, CONFIG.COOLDOWN_MS);
    }

    btnPrev.addEventListener('click', function () {
      showQuote(currentIndex - 1);
    });

    btnNext.addEventListener('click', function () {
      showQuote(currentIndex + 1);
    });

    // 键盘左右键切换
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        showQuote(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        showQuote(currentIndex + 1);
      }
    });

    // 初始显示随机一条
    currentIndex = Math.floor(Math.random() * QUOTES.length);
    setTimeout(function () {
      showQuote(currentIndex);
    }, 300);

    return { showQuote: showQuote };
  }

  /* ==========================================================
     7. 功能 7：鼠标拖尾效果 — 仅区域 1 (spec 7.7)
     ========================================================== */
  function initMouseTrail() {
    const section1 = $('#section1');
    const trailParticles = [];

    section1.addEventListener('mousemove', function (e) {
      const rect = section1.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const p = document.createElement('div');
      p.className = 'trail-dot';
      const size = Math.random() * 4 + 4; // 4px ~ 8px
      p.style.cssText =
        'position:absolute;' +
        'left:' + x + 'px;' +
        'top:' + y + 'px;' +
        'width:' + size + 'px;' +
        'height:' + size + 'px;' +
        'background:rgba(232,168,124,' + (Math.random() * 0.4 + 0.3) + ');' +
        'border-radius:50%;' +
        'pointer-events:none;' +
        'z-index:2;' +
        'transition:opacity 1s ease,transform 1s ease;' +
        'mix-blend-mode:screen;';

      section1.appendChild(p);
      trailParticles.push(p);

      // 下一帧开始淡出
      requestAnimationFrame(function () {
        p.style.opacity = '0';
        p.style.transform = 'translateY(-20px) scale(0)';
      });

      // 1.1 秒后移除
      setTimeout(function () {
        if (p.parentNode) p.remove();
        var idx = trailParticles.indexOf(p);
        if (idx > -1) trailParticles.splice(idx, 1);
      }, 1100);

      // 限制最大数量
      if (trailParticles.length > CONFIG.MAX_TRAIL) {
        var old = trailParticles.shift();
        if (old && old.parentNode) old.remove();
      }
    });
  }

  /* ==========================================================
     8. 功能 3：滚动触发动画 (spec 7.3)
     ========================================================== */
  function initScrollReveal() {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -30px 0px'
    });

    $$('.scroll-reveal').forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ==========================================================
     9. 导航栏平滑滚动 + Active 状态
     ========================================================== */
  function initNavbar() {
    var navItems = $$('.nav-item[data-target]');
    var sections = navItems.map(function (item) {
      return $(item.getAttribute('data-target'));
    }).filter(Boolean);

    // 点击平滑滚动
    navItems.forEach(function (item) {
      item.addEventListener('click', function (e) {
        var target = $(item.getAttribute('data-target'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // 滚动时更新 active 状态
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          updateActiveNav();
          ticking = false;
        });
        ticking = true;
      }
    });

    function updateActiveNav() {
      var scrollPos = window.scrollY + 100;

      sections.forEach(function (section, i) {
        var top = section.offsetTop;
        var bottom = top + section.offsetHeight;

        if (scrollPos >= top && scrollPos < bottom) {
          navItems.forEach(function (item) { item.classList.remove('active'); });
          navItems[i].classList.add('active');
        }
      });
    }

    // 初始状态
    updateActiveNav();
  }

  /* ==========================================================
     10. 功能 4：心情 Emoji 选择器 (spec 7.4)
     ========================================================== */
  function initMoodSelector() {
    var moodBtns = $$('.mood-btn');
    var selectedMood = null;

    // 默认选中第一个
    if (moodBtns.length > 0) {
      moodBtns[0].classList.add('selected');
      selectedMood = {
        mood: moodBtns[0].getAttribute('data-mood'),
        desc: moodBtns[0].getAttribute('data-desc')
      };
    }

    moodBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        moodBtns.forEach(function (b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        selectedMood = {
          mood: btn.getAttribute('data-mood'),
          desc: btn.getAttribute('data-desc')
        };
      });
    });

    // 暴露到全局供 DeepSeek 调用使用
    window.getSelectedMood = function () {
      return selectedMood || { mood: '平静', desc: '用户感到平静安宁' };
    };
  }

  /* ==========================================================
     11. DeepSeek API 接入 (spec 4.2)
     ========================================================== */
  function initDeepSeek() {
    var btnSend = $('#btn-send');
    var userInput = $('#user-input');
    var responseDiv = $('#ai-response');

    if (!btnSend || !userInput || !responseDiv) return;

    btnSend.addEventListener('click', function () {
      sendToDeepSeek();
    });

    // Ctrl+Enter 发送
    userInput.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        sendToDeepSeek();
      }
    });

    async function sendToDeepSeek() {
      var text = userInput.value.trim();
      if (!text) {
        userInput.focus();
        return;
      }

      var mood = window.getSelectedMood ? window.getSelectedMood() : { mood: '平静', desc: '用户感到平静安宁' };

      // 显示加载状态
      responseDiv.className = 'counseling__response loading';
      responseDiv.textContent = '正在用心倾听……';
      btnSend.disabled = true;
      btnSend.textContent = '发送中……';

      // 构建 Prompt (spec 4.2)
      var systemPrompt = '你是一位温柔的心理咨询师。用户当前心情：' + mood.desc + '。请用不超过50字的中文回复，温暖、治愈、紧贴烦恼，像知心朋友一样。不要输出任何解释、前缀或格式标记，只输出回复正文。';

      try {
        var response = await fetch(CONFIG.DEEPSEEK_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + CONFIG.DEEPSEEK_API_KEY
          },
          body: JSON.stringify({
            model: CONFIG.DEEPSEEK_MODEL,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: text }
            ],
            max_tokens: 80,
            temperature: 0.9
          })
        });

        if (!response.ok) {
          throw new Error('API 请求失败: ' + response.status);
        }

        var data = await response.json();
        var reply = data.choices && data.choices[0] && data.choices[0].message
          ? data.choices[0].message.content.trim()
          : '';

        // 确保不超过 50 字
        if (reply.length > 50) {
          reply = reply.substring(0, 50);
        }

        // 显示回复
        responseDiv.className = 'counseling__response visible';
        responseDiv.textContent = reply;

      } catch (error) {
        console.error('DeepSeek API Error:', error);
        responseDiv.className = 'counseling__response visible';
        responseDiv.textContent = '网络连接似乎出了点问题，请稍后再试。不管怎样，我都在这里陪着你。';
      } finally {
        btnSend.disabled = false;
        btnSend.textContent = '发送';
      }
    }
  }

  /* ==========================================================
     12. 功能 6：访问计数器 (spec 7.6)
     ========================================================== */
  function initVisitorCounter() {
    var counterEl = $('#visitor-counter');
    if (!counterEl) return;

    var count = localStorage.getItem('healing_site_count');
    if (!count) {
      count = Math.floor(Math.random() * 4001) + 1000; // 1000 ~ 5000
    } else {
      count = parseInt(count) + 1;
    }
    localStorage.setItem('healing_site_count', count);
    counterEl.textContent = '你是第 ' + count + ' 位访客';
  }

  /* ==========================================================
     13. 文章加载器 (spec 4.3)
     ========================================================== */
  function initArticleLoader() {
    var articleGrid = $('#article-grid');
    var articleDetail = $('#article-detail');
    if (!articleGrid || !articleDetail) return;

    // 文章元数据
    var articleMeta = [
      { id: 1, title: '花之舞', tags: '心理学/散文/治愈', summary: '花瓣轻旋着飘落，像极了那些我们抓不住却又舍不得放手的瞬间。学会接纳，是治愈的开始。', cover: '' },
      { id: 2, title: '四季之美', tags: '心理学/散文/治愈', summary: '春生夏长，秋收冬藏。生命中的每一季都有它独特的美，正如人生中的每一个阶段都有它的意义。', cover: '' },
      { id: 3, title: '雨的呢喃', tags: '心理学/散文/治愈', summary: '雨滴敲打窗棂的声音，是大自然最温柔的安眠曲。在雨声中，我们学会了与悲伤和解。', cover: '' },
      { id: 4, title: '月光下的独白', tags: '心理学/散文/治愈', summary: '当月光洒满窗台，你是否也曾在深夜里与自己对话？自我关怀，是这世界上最温柔的修行。', cover: '' },
      { id: 5, title: '风的信笺', tags: '心理学/散文/治愈', summary: '风从远方带来故事，也带走了思念。人与人之间的连接，有时淡淡的就好，像风一样自由。', cover: '' },
      { id: 6, title: '溪流的智慧', tags: '心理学/散文/治愈', summary: '溪水从不与石头争辩，它只是绕过去继续前行。柔韧，是比刚强更深刻的力量。', cover: '' },
      { id: 7, title: '晨光微熹', tags: '心理学/散文/治愈', summary: '黎明前的黑暗总是最深的，但晨光从不缺席。每一个明天都值得期待。', cover: '' },
      { id: 8, title: '落叶的告别', tags: '心理学/散文/治愈', summary: '落叶告别枝头，不是结束而是开始。学会好好说再见，是人生最重要的一课。', cover: '' },
      { id: 9, title: '星空的低语', tags: '心理学/散文/治愈', summary: '抬头看星星的时候，你会发现自己的烦恼在宇宙中是多么渺小。愿你找到属于自己的那颗星。', cover: '' },
      { id: 10, title: '雪的温柔', tags: '心理学/散文/治愈', summary: '雪落无声，覆盖了世界的喧嚣。真正的力量往往藏在最温柔的外表下。', cover: '' }
    ];

    // 渲染前 3 张卡片
    var displayArticles = articleMeta.slice(0, 3);
    renderCards(displayArticles);

    // 渲染更多文章的链接
    var moreEl = document.createElement('div');
    moreEl.style.cssText = 'text-align:center;margin-top:var(--spacing-lg);grid-column:1/-1;';
    moreEl.innerHTML = '<span style="font-family:var(--font-sans);color:var(--color-text-light);cursor:pointer;text-decoration:underline;" id="show-more-articles">查看全部 10 篇文章</span>';
    articleGrid.appendChild(moreEl);

    $('#show-more-articles').addEventListener('click', function () {
      renderCards(articleMeta);
      moreEl.remove();
    });

    function renderCards(articles) {
      articleGrid.innerHTML = '';

      articles.forEach(function (article) {
        var card = document.createElement('div');
        card.className = 'article-card';
        card.setAttribute('data-article-id', article.id);

        var coverGradient = getGradient(article.id);
        card.innerHTML =
          '<div class="article-card__cover" style="background:' + coverGradient + ';display:flex;align-items:center;justify-content:center;font-size:3rem;">' +
            getEmoji(article.id) +
          '</div>' +
          '<div class="article-card__body">' +
            '<h3 class="article-card__title">' + article.title + '</h3>' +
            '<p class="article-card__summary">' + article.summary + '</p>' +
            '<div class="article-card__tags">' +
              article.tags.split('/').map(function (t) {
                return '<span class="article-card__tag">' + t.trim() + '</span>';
              }).join('') +
            '</div>' +
          '</div>';

        card.addEventListener('click', function () {
          loadArticle(article);
        });

        articleGrid.appendChild(card);
      });
    }

    function getGradient(id) {
      var gradients = [
        'linear-gradient(135deg, #F7E8D5, #E8A87C)',
        'linear-gradient(135deg, #FFF5EB, #C38D9E)',
        'linear-gradient(135deg, #E8F5F4, #85CDCA)',
        'linear-gradient(135deg, #FDF8F3, #A8C5D6)',
        'linear-gradient(135deg, #F7E8D5, #D4A5A5)',
        'linear-gradient(135deg, #FFF5EB, #B5C9A8)',
        'linear-gradient(135deg, #FDF8F3, #E8A87C)',
        'linear-gradient(135deg, #F7E8D5, #C38D9E)',
        'linear-gradient(135deg, #E8F5F4, #6B7B8D)',
        'linear-gradient(135deg, #FFF5EB, #85CDCA)'
      ];
      return gradients[(id - 1) % gradients.length];
    }

    function getEmoji(id) {
      var emojis = ['🌸', '🍂', '🌧️', '🌙', '🍃', '💧', '🌅', '🍁', '⭐', '❄️'];
      return emojis[(id - 1) % emojis.length];
    }

    function loadArticle(article) {
      // 尝试从 doc/ 加载
      var filePath = 'doc/article_' + String(article.id).padStart(2, '0') + '.md';

      // 显示加载状态
      articleDetail.className = 'article-detail expanded';
      articleDetail.innerHTML =
        '<div class="article-detail__inner">' +
          '<div class="article-detail__body" style="text-align:center;color:var(--color-text-light);">正在加载文章……</div>' +
        '</div>';

      fetch(filePath)
        .then(function (response) {
          if (!response.ok) throw new Error('File not found');
          return response.text();
        })
        .then(function (md) {
          var parsed = parseMarkdown(md);
          articleDetail.innerHTML =
            '<div class="article-detail__inner">' +
              '<h3 class="article-detail__title">' + parsed.title + '</h3>' +
              '<div class="article-detail__tags">' + (parsed.tags || article.tags) + '</div>' +
              '<div class="article-detail__body">' + parsed.body + '</div>' +
              '<button class="article-detail__close" onclick="this.closest(\'.article-detail\').classList.remove(\'expanded\')">收起 ▲</button>' +
            '</div>';
        })
        .catch(function () {
          // 如果文件不存在，使用元数据中的摘要作为正文
          articleDetail.innerHTML =
            '<div class="article-detail__inner">' +
              '<h3 class="article-detail__title">' + article.title + '</h3>' +
              '<div class="article-detail__tags">' + article.tags + '</div>' +
              '<div class="article-detail__body">' + generateArticleContent(article) + '</div>' +
              '<button class="article-detail__close" onclick="this.closest(\'.article-detail\').classList.remove(\'expanded\')">收起 ▲</button>' +
            '</div>';
        });

      // 滚动到详情区
      setTimeout(function () {
        articleDetail.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    }

    function parseMarkdown(md) {
      var lines = md.split('\n');
      var title = '';
      var tags = '';
      var bodyLines = [];

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (line.startsWith('# ') && !title) {
          title = line.replace('# ', '').trim();
        } else if (line.startsWith('## ')) {
          tags = line.replace('## ', '').trim();
        } else {
          bodyLines.push(line);
        }
      }

      return {
        title: title || '未命名',
        tags: tags || '',
        body: bodyLines.join('\n').trim()
      };
    }

    function generateArticleContent(article) {
      // 为每篇文章生成更丰富的散文内容
      var contents = {
        '花之舞': '花瓣从枝头飘落的时候，是没有声音的。\n\n它们只是在风中轻轻地旋转，一圈，两圈，然后安静地躺在大地的怀抱里。没有人注意到它们的离去，就像没有人注意到它们曾经怎样努力地绽放过。\n\n可是花儿自己知道。它知道自己曾经是多么全心全意地向着阳光生长，知道每一个清晨的露珠怎样亲吻过它的花瓣，知道蜜蜂曾经在它的花蕊里停留过。那些都是真实的，哪怕现在都要告别了。\n\n生活也是这样。我们总是在不断地得到，又不断地失去。有时候我们拼命想要抓住的东西，最后还是会像花瓣一样从指缝间滑落。但那些美好的瞬间，那些真实的感受，都已经成为了我们生命的一部分，谁也无法将它们带走。\n\n学会接纳，学会放手，是成长中最重要的一课。当你不再执着于留住什么，你就拥有了整个世界。',
        '四季之美': '春天来的时候，你听见了吗？\n\n不是轰隆隆的雷声，而是泥土里种子破壳的细语，是枝头嫩芽舒展的微响。夏天来的时候，你看见了吗？不是骄阳似火的炙热，而是午后蝉鸣编织的宁静，是池塘里荷花盛开的从容。\n\n秋天呢？秋天是最温柔的季节。它不喧哗，只是悄悄地把树叶染成金色，然后看着它们一片一片地飘落。冬天则是最深沉的诗人，用一场雪覆盖了所有的喧嚣，让世界回归最初的宁静。\n\n人生何尝不是如此？有春天的懵懂，夏天的热烈，秋天的成熟，冬天的沉淀。每一个季节都有它独特的美，正如每一个年龄都有它独特的意义。不必羡慕别人的季节，你的季节，也正在绽放。',
        '雨的呢喃': '窗外又下雨了。\n\n雨滴敲打着玻璃窗，发出细碎而温柔的声音，像是在诉说着一个古老而悠长的故事。空气里弥漫着泥土和青草的气息，整个世界都变得柔软起来。\n\n我总觉得雨水是天空的眼泪，但天空的眼泪并不总是悲伤的。有时候，它是一种释放，一种净化。当雨停了，天空会变得更加清澈，空气里会有一种说不出的清新。\n\n我们的悲伤也像雨水一样。当它们来的时候，就允许它们来吧。不必强忍着，不必假装坚强。哭泣并不意味着软弱，恰恰相反，能够直面自己的悲伤，是一种莫大的勇气。\n\n等眼泪流完了，你会发现自己变得轻盈了，就像雨后的大地，一切都重新开始了。',
        '月光下的独白': '夜深了，月光如水。\n\n你是否也常常在这样的夜晚，独自坐在窗前，与自己的内心对话？白天我们忙着应酬世界，只有到了夜晚，才有机会面对真实的自己。\n\n也许你会发现，那个在人前笑容灿烂的自己，其实也有脆弱的一面。那个看起来无所不能的人，也会在某些时刻感到无力和迷茫。这些都是正常的。我们不需要时刻都表现得很好，不需要让所有人都满意。\n\n学会自我关怀，是这世界上最温柔的修行。它意味着你开始学会对自己说：没关系，你已经做得很好了。它意味着你在疲惫的时候允许自己休息，在难过的时候给自己一个拥抱。\n\n今晚，请对自己温柔一点。因为你值得。',
        '风的信笺': '风从哪里来，又往哪里去？\n\n没有人知道答案。但风总是带来远方的消息——也许是海那边的盐味，也许是山那边的花香，也许只是另一个陌生人轻轻的叹息。\n\n有时候我们会觉得孤独，好像自己是这个宇宙中唯一的存在。但其实不是。风把我们的故事吹到了远方，也把远方的故事吹到了我们耳边。人与人之间，就这样被看不见的线连接着。\n\n但风也是自由的。它不占有，不强求，来了又走，走了又来。这才是最好的关系——不是紧紧抓住对方不放，而是像风一样，自由地来，自由地去，在相遇的时候温柔以待，在离开的时候彼此祝福。\n\n愿你像风一样自由，也像风一样温柔。',
        '溪流的智慧': '山间的溪流，从来不和石头争辩。\n\n它遇到阻碍的时候，既不愤怒，也不抱怨，只是静静地绕过去，继续向前流淌。有时候，它会耐心地冲刷一块石头，用几十年的时间把它磨成光滑的鹅卵石。\n\n这就是溪流的智慧——柔韧胜刚强。\n\n我们常常以为坚强就是硬碰硬，就是永不妥协。但其实，真正的坚强是像溪水一样的柔韧。它知道自己的方向，但不会和路上的障碍较劲。它懂得迂回，懂得等待，懂得用时间来化解一切。\n\n如果你现在正遇到困难，不妨想想那条溪流。也许你不需要硬闯过去，绕一下，等一等，时间会帮你找到出路。',
        '晨光微熹': '黎明之前，总是最黑的。\n\n但你有没有发现，每一次黑夜过后，太阳都会照常升起？晨光最初只是天边一抹淡淡的灰白，然后渐渐地变成浅蓝、橘黄、粉红……最后，整个天空都被照亮了。\n\n人生也是这样。也许你现在正处在黑暗之中，觉得看不到希望。但请相信，黎明一定在来的路上。你需要的，只是再等一等，再撑一撑。\n\n每一个明天都值得期待，不是因为明天一定会更好，而是因为每一个明天都充满了可能性。只要你还在，就有无限的可能。\n\n早安，新的一天开始了。',
        '落叶的告别': '秋天的最后一片叶子，终于从枝头落了下来。\n\n它在空中打了几个转，然后轻轻地落在了树根旁边。没有悲伤，没有遗憾，只有一种宁静的释然。因为它知道，这不是结束，而是另一种开始。\n\n落叶会化作泥土，滋养着树根，等到来年春天，新的叶子又会长出来。生命就是这样周而复始，循环不息。\n\n所以，不要害怕告别。告别不是失去，而是为下一次相遇留出空间。告别一段关系，告别一个阶段，告别一个旧的自己——这些都需要勇气，但也都会带来新的可能。\n\n学会好好说再见，是人生中最重要的一课。',
        '星空的低语': '你有多久没有抬头看星星了？\n\n在一个晴朗的夜晚，找一个没有灯光的地方，躺下来，静静地看着星空。你会发现，那些闪烁的星星是多么遥远，而你的烦恼在宇宙面前又是多么渺小。\n\n但这并不意味着你的烦恼不重要。恰恰相反，宇宙那么大，而你恰好在这里，恰好拥有感知这一切的能力——这本身就是一件多么神奇的事情。\n\n每一颗星星都有自己的轨道，就像每一个人都有自己的人生轨迹。不必和别人比较，不必羡慕别人的光芒。你有属于你自己的位置，你的光芒虽然微弱，但在某些人的眼里，你就是最亮的那一颗。\n\n找到属于自己的那颗星，然后坚定地走下去。',
        '雪的温柔': '下雪了。\n\n雪花一片一片地从天空飘落，那么轻，那么慢，那么安静。转眼之间，世界的喧嚣被覆盖了，一切都变成了纯洁的白色。\n\n雪是最温柔的颠覆者。它不用暴力，不用呐喊，只是静静地落下，就改变了整个世界的样子。这让我想到，真正的力量往往藏在最温柔的外表下。\n\n那些温柔的人，不是因为生来就强大，而是因为他们选择了温柔。就像雪一样，用最柔软的方式，表达最深沉的力量。\n\n愿你在这个喧嚣的世界里，也能保留一份雪的温柔——安静地、坚定地，用自己的方式改变世界。哪怕只是小小的一片，也足够美丽。'
      };

      return contents[article.title] || article.summary + '\n\n' +
        '这篇文章正在从远方赶来，请稍后再来阅读。就像等待一朵花开，美好的事物值得耐心等待。';
    }
  }

  /* ==========================================================
     14. 区域 4：星星生成 (spec 4.4.1)
     ========================================================== */
  function initStars() {
    var starsContainer = $('#section4 .stars');
    if (!starsContainer) return;

    for (var i = 0; i < CONFIG.STAR_COUNT; i++) {
      var star = document.createElement('div');
      star.className = 'star';
      star.style.position = 'absolute';
      star.style.background = 'white';
      star.style.borderRadius = '50%';
      var size = Math.random() * 3 + 1;
      star.style.width = size + 'px';
      star.style.height = size + 'px';
      star.style.left = Math.random() * 100 + '%';
      star.style.top = Math.random() * 100 + '%';
      star.style.animationName = 'twinkle';
      star.style.animationTimingFunction = 'ease-in-out';
      star.style.animationIterationCount = 'infinite';
      star.style.animationDirection = 'alternate';
      star.style.animationDelay = (Math.random() * 3) + 's';
      star.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
      starsContainer.appendChild(star);
    }
  }

  /* ==========================================================
     15. 截图功能 — html2canvas (spec 5)
     ========================================================== */
  function initScreenshot() {
    var btnScreenshot = $('#btn-screenshot');
    if (!btnScreenshot) return;

    btnScreenshot.addEventListener('click', function () {
      captureScreenshot();
    });

    async function captureScreenshot() {
      // 检查 html2canvas 是否已加载
      if (typeof html2canvas === 'undefined') {
        alert('截图功能正在加载中，请稍后再试。');
        return;
      }

      var section1 = $('#section1');
      var buttons = section1.querySelectorAll('.action-buttons, .scroll-hint, .hero__scroll-hint');

      // 截图前隐藏按钮和提示文字
      buttons.forEach(function (el) { el.style.visibility = 'hidden'; });

      try {
        var canvas = await html2canvas(section1, {
          backgroundColor: null,
          scale: 2,
          useCORS: true,
          allowTaint: true
        });

        var link = document.createElement('a');
        link.download = '治愈鸡汤_' + Date.now() + '.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch (error) {
        console.error('Screenshot failed:', error);
        alert('截图失败，请稍后再试。');
      } finally {
        // 恢复按钮和提示
        buttons.forEach(function (el) { el.style.visibility = 'visible'; });
      }
    }
  }

  /* ==========================================================
     16. Explore 按钮跳转
     ========================================================== */
  function initExploreButtons() {
    var btnPrince = $('#btn-explore-prince');
    var btnSky = $('#btn-explore-sky');

    if (btnPrince) {
      btnPrince.addEventListener('click', function () {
        window.open('princess.html', '_blank');
      });
    }

    if (btnSky) {
      btnSky.addEventListener('click', function () {
        window.open('sky.html', '_blank');
      });
    }
  }

  /* ==========================================================
     17. 初始化入口
     ========================================================== */
  function init() {
    // 功能 5：时间问候
    var greetingEl = $('#time-greeting');
    if (greetingEl) {
      greetingEl.textContent = getTimeGreeting();
    }

    // 功能 1：粒子动画
    initParticleCanvas();

    // 鸡汤轮播（功能 2：打字机）
    initQuoteCarousel();

    // 功能 7：鼠标拖尾
    initMouseTrail();

    // 功能 3：滚动触发动画
    initScrollReveal();

    // 导航栏
    initNavbar();

    // 功能 4：心情选择器
    initMoodSelector();

    // DeepSeek API
    initDeepSeek();

    // 功能 6：访问计数器
    initVisitorCounter();

    // 文章加载
    initArticleLoader();

    // 区域 4 星星
    initStars();

    // 截图功能
    initScreenshot();

    // Explore 按钮
    initExploreButtons();

    console.log('🌿 治愈系网站初始化完成');
    console.log('   愿每一个来访的你，都能感受到温暖。');
    console.log('   — 上海市大同中学');
  }

  // DOM 加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
