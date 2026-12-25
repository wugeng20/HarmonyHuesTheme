/* ------------------------------------
 * Harmony Hues主题
 *
 * @author  星语社长
 * @link  https://biibii.cn
 * @update  2026-10-29 14:05:00
 * --------------------------------- */
// 评论区算术锁：100 以内加减法，答对才允许提交
          (function () {
            var root = document.getElementById('hhCaptcha');
            if (!root || root.dataset.init === '1') return;
            root.dataset.init = '1';

            var form = document.getElementById('comment-form');
            var numA = root.querySelector('[data-cap="a"]');
            var numB = root.querySelector('[data-cap="b"]');
            var opEl = root.querySelector('[data-cap="op"]');
            var input = root.querySelector('.hh-cap-input');
            var hint = root.querySelector('.hh-cap-hint');
            var reload = root.querySelector('.hh-cap-reload');
            var eq = root.querySelector('.hh-cap-eq');

            // 题目区域禁止复制 / 右键 / 拖拽，减少被脚本搬运的机会
            if (eq) {
              ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'].forEach(function (type) {
                eq.addEventListener(type, function (e) {
                  e.preventDefault();
                });
              });
            }
            var answer = 0;
            var ok = false;
            var tries = 0;

            function rand(n) {
              return Math.floor(Math.random() * n);
            }

            function setState(state) {
              root.classList.remove('is-ok', 'is-err');
              if (state === 'ok') {
                root.classList.add('is-ok');
                hint.textContent = '答对了，可以发送';
              } else if (state === 'err') {
                root.classList.add('is-err');
                hint.textContent = '再算一次看看';
              } else {
                hint.textContent = '答对这一题才能发送';
              }
            }

            function make() {
              var a, b, op;
              if (Math.random() < 0.5) {
                op = '+';
                a = 10 + rand(40);
                b = 1 + rand(99 - a);
                answer = a + b;
              } else {
                op = '−';
                b = 1 + rand(40);
                a = b + 1 + rand(Math.min(99 - 2 * b, 58));
                answer = a - b;
              }
              numA.dataset.v = String(a);
              numB.dataset.v = String(b);
              opEl.textContent = op;
              root.querySelector('.hh-cap-eq').setAttribute(
                'aria-label',
                '计算：' + a + (op === '+' ? ' 加 ' : ' 减 ') + b
              );
              input.value = '';
              ok = false;
              tries = 0;
              setState('idle');
            }

            function check(strict) {
              var raw = input.value.replace(/[^0-9]/g, '').slice(0, 3);
              if (raw !== input.value) input.value = raw;
              if (raw === '') {
                ok = false;
                setState('idle');
                return;
              }
              var val = parseInt(raw, 10);
              if (val === answer) {
                ok = true;
                setState('ok');
              } else {
                ok = false;
                var done = raw.length >= String(answer).length;
                setState(strict || done ? 'err' : 'idle');
              }
            }

            input.addEventListener('input', function () {
              check(false);
            });

            input.addEventListener('blur', function () {
              check(true);
            });

            form.addEventListener('submit', function (e) {
              check(true);
              if (ok) return;
              e.preventDefault();
              e.stopImmediatePropagation();
              tries += 1;
              root.classList.remove('is-shake');
              void root.offsetWidth;
              root.classList.add('is-shake');
              input.focus();
              if (tries >= 2) make();
            }, true);

            root.addEventListener('animationend', function (e) {
              if (e.animationName === 'hh-cap-shake') root.classList.remove('is-shake');
            });

            reload.addEventListener('click', function () {
              make();
              input.focus();
            });

            make();
          })();

$(document).ready(function () {
  // 表情包数据：由 PHP 扫描 assets/emoji 目录后注入（core/function.php:getEmojiPacks）
  // 每个子目录 = 一个表情包；目录内的 info.json 可自定义标签、插入方式和中文名
  const packs = Array.isArray(window.HH_EMOJI_PACKS) ? window.HH_EMOJI_PACKS : [];

  // 获取 DOM 元素
  const emojiBox = $('.emoji-box');
  const emojiBtn = $('#emoji-btn');
  const textarea = $('#textarea')[0];

  // 没有可用表情包时直接隐藏入口，避免点了没反应
  if (!packs.length || !emojiBtn.length) {
    $('.com-emoji').hide();
    return;
  }

  // 生成表情包分类和列表
  const generateEmojis = () => {
    const emojiBar = $('<ul class="emoji-bar"></ul>');
    const emojiLists = [];

    // 遍历表情包数据
    packs.forEach((pack, index) => {
      const label = pack.label || pack.name;
      const mode = pack.mode === 'image' ? 'image' : 'emoji';

      // 创建表情包分类标题
      emojiBar.append(
        $('<li class="d-inline-block p-2"></li>')
          .attr('data-type', label)
          .attr('data-index', index)
          .text(label)
      );

      // 创建表情包列表
      const emojiList = $('<ul class="emoji-dropdown scroll-cover p-2"></ul>').attr('data-type', label);

      (pack.items || []).forEach((item) => {
        const url = (pack.path || '') + item.file;
        const title = item.title || item.key;
        const $item = $('<li class="emoji-item p-2"></li>')
          .attr('data-type', label)
          .attr('data-mode', mode)
          .attr('data-text', mode === 'image' ? '' : item.key)
          .attr('data-url', url);

        $('<img class="lazy">')
          .addClass(mode === 'image' ? 'gif-img' : '')
          .attr({
            'data-original': url,
            alt: title,
            title: title
          })
          .appendTo($item);

        emojiList.append($item);
      });

      emojiLists.push(emojiList);
    });

    // 将分类标题和列表添加到容器
    emojiBox.append(emojiLists).append(emojiBar);

    // 默认显示第一个分类的表情包列表
    emojiBox.find('.emoji-dropdown').hide().first().show();
  };

  // 插入文本到光标位置
  const insertTextAtCursor = (textarea, text) => {
    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const textBefore = textarea.value.substring(0, startPos);
    const textAfter = textarea.value.substring(endPos, textarea.value.length);
    const insertedText = text; // 插入的文本
    textarea.value = textBefore + insertedText + textAfter;
    textarea.selectionStart = textarea.selectionEnd = startPos + insertedText.length;
    $(textarea).trigger('change');
    textarea.focus();
  };

  // 监听表情按钮点击事件
  emojiBtn.on('click', function (e) {
    e.stopPropagation();
    // 检测是否存在表情包内容
    if (emojiBox.find('.emoji-bar').length === 0) {
      generateEmojis(); // 如果不存在，生成表情包内容
      emojiBox.find('.emoji-bar > li').first().addClass('emoji-active');
    }
    $(this).parent().toggleClass('active');
    $(this).next('.emoji-box').fadeToggle();

    // 重新初始化 LazyLoad
    $('.emoji-item img.lazy').lazyload({
      effect: 'fadeIn',
      threshold: 200,
      load: function () {
        // 图片加载完成后添加 loaded 类
        $(this).addClass('loaded');
      }
    });

    // 手动触发 LazyLoad 的加载逻辑
    $('.emoji-item img.lazy').trigger('appear');
  });

  // 监听表情点击事件
  emojiBox.on('click', '.emoji-item', function (e) {
    e.stopPropagation();
    const mode = $(this).attr('data-mode'); // emoji：插入行内表情代码，image：插入图片
    const emojiText = $(this).attr('data-text'); // 获取表情文本
    const emojiUrl = $(this).attr('data-url'); // 获取表情图片地址
    const emojiName = $(this).find('img').attr('alt') || ''; // 获取表情名称

    // image 模式适合动图/大表情，作为 Markdown 图片插入
    const content =
      mode === 'image'
        ? `![${emojiName}](${emojiUrl})`
        : `:(owo=${emojiText})`;

    insertTextAtCursor(textarea, content); // 插入文本
    emojiBtn.parent().removeClass('active');
    $(this).closest('.emoji-box').fadeOut();
  });

  // 监听分类标题点击事件，切换表情包列表
  emojiBox.on('click', '.emoji-bar li', function () {
    const type = $(this).data('type');
    emojiBox.find('.emoji-dropdown').hide(); // 隐藏所有表情包列表
    emojiBox.find(`.emoji-dropdown[data-type="${type}"]`).show(); // 显示当前分类的表情包列表
    $(this).addClass('emoji-active').siblings().removeClass('emoji-active'); // 高亮当前分类标题
  });

  // 监听文档点击事件，隐藏表情框
  $(document).on('click', function (e) {
    if (!$(e.target).closest('.emoji-box').length && !$(e.target).is('#emoji-btn')) {
      $('.emoji-box').fadeOut();
      emojiBtn.parent().removeClass('active');
    }
  });
});

// 评论区：记住访客的昵称 / 邮箱 / 网址（localStorage，清缓存或换浏览器即失效）
$(document).ready(function () {
  var form = document.getElementById('comment-form');
  if (!form) return;

  var store;
  try {
    localStorage.setItem('__hh_probe', '1');
    localStorage.removeItem('__hh_probe');
    store = localStorage;
  } catch (e) {
    return;
  }

  var KEY = 'hh_comment_identity';
  var fields = [
    { el: document.getElementById('author'), key: 'author' },
    { el: document.getElementById('mail'), key: 'mail' },
    { el: document.getElementById('url'), key: 'url' }
  ].filter(function (f) {
    return !!f.el;
  });
  if (fields.length < 2) return;

  var chip = document.getElementById('hhMemo');
  var clearBtn = document.getElementById('hhMemoClear');

  function trim(v) {
    return (v || '').replace(/^\s+|\s+$/g, '');
  }

  function read() {
    try {
      var data = JSON.parse(store.getItem(KEY) || 'null');
      return data && typeof data === 'object' ? data : null;
    } catch (e) {
      return null;
    }
  }

  function toggleChip(show) {
    if (chip) chip.hidden = !show;
  }

  // 1) 回填：PHP 的 remember() 已经填过值时保持原样
  var saved = read();
  if (saved) {
    fields.forEach(function (f) {
      var v = trim(saved[f.key]);
      if (v && !trim(f.el.value)) f.el.value = v;
    });
    toggleChip(true);
  }

  // 2) 提交时保存：验证码拦截会 stopImmediatePropagation，这里天然只在放行时执行
  form.addEventListener('submit', function () {
    var data = {};
    var ok = true;
    fields.forEach(function (f) {
      data[f.key] = trim(f.el.value);
      if (f.key !== 'url' && !data[f.key]) ok = false;
    });
    if (!ok) return;
    if (data.mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.mail)) return;
    try {
      store.setItem(KEY, JSON.stringify(data));
      toggleChip(true);
    } catch (e) {}
  });

  // 3) 清除
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      try {
        store.removeItem(KEY);
      } catch (e) {}
      toggleChip(false);
      fields.forEach(function (f) {
        f.el.value = '';
      });
      var author = document.getElementById('author');
      if (author) author.focus();
    });
  }
});
