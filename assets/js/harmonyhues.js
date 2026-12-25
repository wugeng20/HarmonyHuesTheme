/* ------------------------------------
 * Harmony Hues主题
 *
 * @author  星语社长
 * @link  https://biibii.cn
 * @update  2024-7-6 18:00:04
 * --------------------------------- */
$(document).ready(function () {
  // 使用防抖技术优化事件
  const debounce = (func, wait) => {
    var timeout;
    return function () {
      var context = this, args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function () {
        func.apply(context, args);
      }, wait);
    };
  }
  // 节流函数，减少滚动事件触发频率
  const throttle = (func, wait) => {
    let timeout = null;
    return function () {
      if (!timeout) {
        timeout = setTimeout(() => {
          func.apply(this, arguments);
          timeout = null;
        }, wait);
      }
    };
  };
  /*---------------------点击“回到顶部”按钮时平滑滚动到顶部st---------------------*/
  $('#nav-backtop').click(function () {
    $('html, body').animate({ scrollTop: 0 }, 200);
    return false;
  });
  /*---------------------点击“回到顶部”按钮时平滑滚动到顶部end---------------------*/

  /*---------------------主题模式切换事件st---------------------*/
  const THEMES = {
    LIGHT: 'light',
    DARK: 'dark',
    SYSTEM: 'system'
  };

  // 设置主题
  function setTheme(theme = THEMES.LIGHT) {
    let effectiveTheme = theme;

    if (theme === THEMES.SYSTEM) {
      effectiveTheme = getSystemTheme(); // 获取系统主题
    }

    $('html').attr('data-theme', effectiveTheme);
    setCookie('theme', theme, 7); // 过期时间为 7 天
    setCookie('system_theme', effectiveTheme, 1); // 过期时间为 1 天

    // 切换主题LOGO
    $('img.logo-light').each(function () {
      var _this = $(this);
      var _src = _this.attr('src');
      var _dark_src = _this.attr('dark-src') || "";
      var _white_src = _this.attr('white-src') || "";

      if (effectiveTheme === "light" && _white_src) {
        _this.attr('src', _white_src).attr('dark-src', _src).removeAttr('white-src');
      } else if (effectiveTheme === "dark" && _dark_src) {
        _this.attr('src', _dark_src).attr('white-src', _src).removeAttr('dark-src');
      }

    });
  }

  // 获取系统主题
  function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? THEMES.DARK : THEMES.LIGHT;
  }

  // 设置 Cookie
  function setCookie(name, value, days) {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/`;
  }

  // 获取 Cookie
  function getCookie(name) {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const [cookieName, cookieValue] = cookie.trim().split('=');
      if (cookieName === name) {
        return cookieValue;
      }
    }
    return null;
  }

  // 读取当前用户选择的主题模式（无效值回退为日间）
  function getStoredThemeMode() {
    const stored = getCookie('theme');
    return (stored === THEMES.DARK || stored === THEMES.SYSTEM) ? stored : THEMES.LIGHT;
  }

  // 统一识别页脚与移动端菜单内的主题按钮
  function getButtonTheme(button) {
    const byTitle = {
      '浅色模式': THEMES.LIGHT,
      '深色模式': THEMES.DARK,
      '跟随系统': THEMES.SYSTEM
    };
    return byTitle[button.getAttribute('title')] || button.getAttribute('data-theme-mode');
  }

  // 同步所有位置的主题按钮，移动端菜单会在打开时动态生成
  function syncThemeControls(theme) {
    $('.theme-toggle button, .hh-menu-theme button').each(function () {
      const active = getButtonTheme(this) === theme;
      $(this).toggleClass('active', active).attr('aria-pressed', active ? 'true' : 'false');
    });
  }

  // 以点击位置为圆心扩散切换主题（View Transitions，渐进增强）
  function switchTheme(theme, originEl) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || reduceMotion) {
      setTheme(theme);
      return;
    }

    // 扩散半径 = 点击位置到视口最远角的距离
    const rect = originEl.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(function () {
      setTheme(theme);
    });

    transition.ready.then(function () {
      document.documentElement.animate(
        {
          clipPath: [
            'circle(0 at ' + x + 'px ' + y + 'px)',
            'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'
          ]
        },
        {
          duration: 560,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(function () { });
  }

  // 按钮点击事件（委托，移动端菜单按钮动态生成）
  $(document).on('click', '.theme-toggle button, .hh-menu-theme button', function () {
    const theme = getButtonTheme(this);
    if (!theme) return;
    switchTheme(theme, this);
    syncThemeControls(theme);
  });

  // 初始化时设置激活按钮
  syncThemeControls(getStoredThemeMode());

  // 仅“跟随系统”模式响应系统配色变化，手动模式不被覆盖
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getStoredThemeMode() === THEMES.SYSTEM) setTheme(THEMES.SYSTEM);
  });
  /*---------------------主题模式切换事件end---------------------*/

  /*---------------------滚动事件st---------------------*/
  // 滚动进度条
  const updateScrollProgress = () => {
    const scrollTop = $(window).scrollTop();
    const docHeight = $(document).height();
    const winHeight = $(window).height();
    const scrollPercent = Math.round((scrollTop / (docHeight - winHeight)) * 100);
    if (scrollPercent > 0) {
      $('#nav-backtop').toggleClass('top-to-active', scrollPercent >= 90);
      $('.back-to-top').show();
      $('#nav-backtop>.top-to-text').text(scrollPercent >= 90 ? "回到顶部" : scrollPercent);
    } else {
      $('.back-to-top').hide();
    }
  }
  // 滚动Nav背景
  /*--------------------- 导航栏滚动状态（统一控制器）---------------------*/
  // 一个 rAF 里同时处理：阅读进度线、紧凑态、方向感知的隐藏/现身
  let hhNavLastY = window.scrollY || window.pageYOffset || 0;
  let hhNavTicking = false;

  function hhNavUpdate() {
    hhNavTicking = false;
    const nav = document.getElementById('navbar');
    if (!nav) return;

    const y = window.scrollY || window.pageYOffset || 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;

    // 1. 导航底边的阅读进度线
    nav.style.setProperty('--hh-nav-progress', percent.toFixed(2) + '%');

    // 2. 超过 100px 进入紧凑态（logo 与菜单间隙收一点）
    nav.classList.toggle('is-compact', y > 100);

    // 3. 弹层打开或焦点在导航内时保持可见，避免操作途中导航消失
    const busy = document.querySelector('#nav-components.open, .main-search.open, .pop-tool-overlay-bg.open') ||
      nav.contains(document.activeElement);

    if (y < 120 || busy) {
      nav.classList.remove('nav-hidden');
    } else if (y > hhNavLastY + 6) {
      nav.classList.add('nav-hidden');      // 向下滚动：收起
    } else if (y < hhNavLastY - 6) {
      nav.classList.remove('nav-hidden');   // 向上回滚：立即现身
    }

    // 导航收起时，把右侧粘性栏顶上来补位
    const sticky = document.querySelector('.sidebar-sticky');
    if (sticky) {
      sticky.classList.toggle('visible-top', nav.classList.contains('nav-hidden'));
    }

    hhNavLastY = y;
  }

  function hhNavRequest() {
    if (hhNavTicking) return;
    hhNavTicking = true;
    requestAnimationFrame(hhNavUpdate);
  }

  window.addEventListener('scroll', hhNavRequest, { passive: true });
  window.addEventListener('resize', hhNavRequest);
  hhNavUpdate();
  // 进度数字（回到顶部按钮）沿用原来的节流
  $(window).scroll(throttle(updateScrollProgress, 120));
  /*--------------------- 导航栏滚动状态 end ---------------------*/


  /*---------------------手机端导航栏 st---------------------*/
  (() => {
    const menuId = 'nav-components';
    const overlayId = 'mobile-nav-bg';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopMedia = window.matchMedia('(min-width: 768px)');
    const menuDataElement = document.getElementById('hh-mobile-menu-data');
    let lastFocusedElement = null;
    let closing = false;
    let menuData = {};

    if (menuDataElement) {
      try {
        menuData = JSON.parse(menuDataElement.textContent || '{}') || {};
      } catch (error) {
        menuData = {};
      }
    }

    const createElement = (tag, className, text) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text !== undefined) element.textContent = text;
      return element;
    };

    const copyLink = (source, target) => {
      const href = source.getAttribute('href');
      if (!href) return;
      target.setAttribute('href', href);
      ['title', 'target', 'rel'].forEach((attribute) => {
        const value = source.getAttribute(attribute);
        if (value) target.setAttribute(attribute, value);
      });
      if (target.getAttribute('target') === '_blank' && !target.getAttribute('rel')) {
        target.setAttribute('rel', 'noopener noreferrer');
      }
    };

    const isNavigableLink = (link) => {
      const href = link ? (link.getAttribute('href') || '').trim() : '';
      return Boolean(href) && href !== '#' && !/^javascript:/i.test(href);
    };

    const unlockPage = () => {
      document.documentElement.classList.remove('hh-menu-locked');
      document.body.classList.remove('hh-menu-locked');
    };

    const closeMobileMenu = (afterClose) => {
      const sheet = document.getElementById(menuId);
      if (!sheet || closing) return;
      closing = true;
      const overlay = document.getElementById(overlayId);
      const menuButton = document.getElementById('menu-line');

      sheet.classList.remove('open');
      sheet.classList.remove('is-dragging');
      sheet.style.removeProperty('--hh-menu-drag');
      if (overlay) overlay.classList.remove('open');
      unlockPage();
      if (menuButton) menuButton.setAttribute('aria-expanded', 'false');

      const finish = () => {
        if (document.getElementById(menuId) === sheet) sheet.remove();
        if (overlay && overlay.parentNode) overlay.remove();
        closing = false;
        if (lastFocusedElement && document.contains(lastFocusedElement)) {
          lastFocusedElement.focus({ preventScroll: true });
        }
        lastFocusedElement = null;
        if (typeof afterClose === 'function') afterClose();
      };

      if (prefersReducedMotion.matches) {
        finish();
        return;
      }
      window.setTimeout(finish, 430);
    };

    const buildMobileMenu = () => {
      const sourceMenu = document.querySelector('.nav-inner > ul.nav-menu');
      if (!sourceMenu) return null;

      const items = Array.from(sourceMenu.children).filter((item) => item.classList.contains('nav-item'));
      if (!items.length) return null;

      // 首页入口不在移动端菜单中重复展示
      if (items.length && items[0].querySelector('.nav-a')) items.shift();
      const flatItems = [];
      const groupItems = [];

      items.forEach((item) => {
        const subMenu = item.querySelector('.sub-menu');
        const childLinks = subMenu ? Array.from(subMenu.querySelectorAll('a')).filter(isNavigableLink) : [];
        if (subMenu && childLinks.length) {
          groupItems.push({ item, childLinks });
        } else {
          flatItems.push(item);
        }
      });

      const groupsData = groupItems.map(({ item, childLinks }) => {
        const sourceLink = item.querySelector('.nav-a');
        if (!sourceLink) return null;
        const sourceIsActive = sourceLink.classList.contains('active') || item.classList.contains('active');
        const hasCurrent = sourceIsActive || childLinks.some((childLink) => {
          const childItem = childLink.closest('li');
          return Boolean(childItem && childItem.classList.contains('active')) || childLink.classList.contains('active');
        });
        return {
          item,
          childLinks,
          sourceLink,
          sourceIsActive,
          hasCurrent,
          name: (sourceLink.textContent || '').trim() || '内容分类'
        };
      }).filter(Boolean);

      const overlay = createElement('div', 'hh-menu-backdrop');
      overlay.id = overlayId;
      overlay.setAttribute('aria-hidden', 'true');

      const sheet = createElement('div', 'hh-mobile-menu');
      sheet.id = menuId;
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-labelledby', 'hh-mobile-menu-title');
      sheet.setAttribute('tabindex', '-1');

      let revealOrder = 0;
      const reveal = (element) => {
        element.classList.add('hh-menu-reveal');
        element.style.setProperty('--hh-menu-order', String(revealOrder));
        revealOrder += 1;
        return element;
      };
      const createSectionHead = (title, hint) => {
        const head = reveal(createElement('div', 'hh-menu-section-head'));
        head.append(
          createElement('span', 'hh-menu-section-title', title),
          createElement('span', 'hh-menu-section-meta', hint)
        );
        return head;
      };

      const header = createElement('div', 'hh-menu-head');
      const grip = createElement('span', 'hh-menu-grip');
      grip.setAttribute('aria-hidden', 'true');
      header.appendChild(grip);

      const headRow = createElement('div', 'hh-menu-head-row');
      const heading = createElement('div', 'hh-menu-heading');
      const eyebrow = createElement('span', 'hh-menu-eyebrow', 'HARMONY HUES');
      const title = createElement('h2', 'hh-menu-title', '导航');
      title.id = 'hh-mobile-menu-title';
      const lead = createElement('p', 'hh-menu-lead', '轻触，去你想去的地方。');
      heading.append(eyebrow, title, lead);

      const closeButton = createElement('button', 'hh-menu-close');
      closeButton.id = 'mobile-close-btn';
      closeButton.type = 'button';
      closeButton.title = '关闭菜单';
      closeButton.setAttribute('aria-label', '关闭导航菜单');
      const closeIcon = createElement('i', 'iconfont icon-guanbi');
      closeIcon.setAttribute('aria-hidden', 'true');
      closeButton.appendChild(closeIcon);
      headRow.append(heading, closeButton);
      header.appendChild(headRow);
      reveal(header);
      sheet.appendChild(header);

      const scroll = createElement('div', 'hh-menu-scroll');
      const nav = createElement('nav');
      nav.setAttribute('aria-label', '移动端站点导航');
      scroll.appendChild(nav);
      sheet.appendChild(scroll);

      const statValues = menuData.stats && typeof menuData.stats === 'object' ? menuData.stats : null;
      if (statValues) {
        const statsList = createElement('ul', 'hh-menu-stats');
        statsList.setAttribute('aria-label', '站点统计');
        [
          ['posts', '文章'],
          ['tags', '标签'],
          ['categories', '分类'],
          ['comments', '评论']
        ].forEach(([key, label]) => {
          const value = Number(statValues[key]);
          const statItem = createElement('li', 'hh-menu-stat');
          statItem.append(
            createElement('strong', 'hh-menu-stat-value', Number.isFinite(value) ? String(value) : '0'),
            createElement('span', 'hh-menu-stat-label', label)
          );
          statsList.appendChild(statItem);
        });
        reveal(statsList);
        nav.appendChild(statsList);
      }

      if (flatItems.length) {
        nav.appendChild(createSectionHead('快捷入口', flatItems.length + ' 个入口'));
        const tiles = createElement('div', 'hh-menu-tiles');
        flatItems.forEach((item) => {
          const sourceLink = item.querySelector('.nav-a');
          if (!sourceLink || !isNavigableLink(sourceLink)) return;

          const tile = createElement('a', 'hh-menu-tile');
          copyLink(sourceLink, tile);
          if (sourceLink.classList.contains('active')) {
            tile.classList.add('is-active');
            tile.setAttribute('aria-current', 'page');
          }

          const iconBox = createElement('span', 'hh-menu-tile-icon');
          iconBox.setAttribute('aria-hidden', 'true');
          iconBox.appendChild(createElement(
            'i',
            'iconfont ' + (item.classList.contains('links-box') ? 'icon-lianjie1' : 'icon-biaoqian')
          ));
          const label = createElement('span', 'hh-menu-tile-title', (sourceLink.textContent || '').trim() || '菜单');
          const arrow = createElement('i', 'iconfont icon-qianwang hh-menu-tile-go');
          arrow.setAttribute('aria-hidden', 'true');
          tile.append(iconBox, label, arrow);
          reveal(tile);
          tiles.appendChild(tile);
        });
        nav.appendChild(tiles);
      }

      if (groupsData.length) {
        nav.appendChild(createSectionHead('内容分类', groupsData.length + ' 个分类'));

        const tabs = createElement('div', 'hh-menu-tabs');
        tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', '内容分类');
        const well = createElement('div', 'hh-menu-well');
        const tabElements = [];
        const panelElements = [];

        let selectedIndex = groupsData.findIndex((group) => group.hasCurrent);
        if (selectedIndex < 0) selectedIndex = 0;

        const selectTab = (index, moveFocus) => {
          groupsData.forEach((group, groupIndex) => {
            const active = groupIndex === index;
            const tab = tabElements[groupIndex];
            const panel = panelElements[groupIndex];
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
            panel.hidden = !active;
          });
          if (moveFocus && tabElements[index]) tabElements[index].focus({ preventScroll: true });
        };

        groupsData.forEach((group, groupIndex) => {
          const suffix = String(groupIndex + 1).padStart(2, '0');
          const tabId = 'hh-menu-tab-' + suffix;
          const panelId = 'hh-menu-panel-' + suffix;
          const tab = createElement('button', 'hh-menu-tab');
          tab.type = 'button';
          tab.id = tabId;
          tab.setAttribute('role', 'tab');
          tab.setAttribute('aria-controls', panelId);
          tab.setAttribute('aria-selected', 'false');
          tab.tabIndex = -1;
          if (group.hasCurrent) tab.classList.add('is-current');
          tab.append(
            createElement('span', 'hh-menu-tab-name', group.name),
            createElement('span', 'hh-menu-tab-count', String(group.childLinks.length))
          );

          tab.addEventListener('click', () => selectTab(groupIndex));
          tab.addEventListener('keydown', (event) => {
            let nextIndex = null;
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              nextIndex = (groupIndex + 1) % groupsData.length;
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              nextIndex = (groupIndex - 1 + groupsData.length) % groupsData.length;
            } else if (event.key === 'Home') {
              nextIndex = 0;
            } else if (event.key === 'End') {
              nextIndex = groupsData.length - 1;
            }
            if (nextIndex !== null) {
              event.preventDefault();
              selectTab(nextIndex, true);
            }
          });
          reveal(tab);
          tabs.appendChild(tab);
          tabElements.push(tab);

          const panel = createElement('div', 'hh-menu-panel');
          panel.id = panelId;
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', tabId);
          panel.hidden = true;

          const panelHead = createElement('div', 'hh-menu-panel-head');
          panelHead.appendChild(createElement('span', 'hh-menu-panel-meta', '共 ' + group.childLinks.length + ' 项'));
          if (isNavigableLink(group.sourceLink)) {
            const allLink = createElement('a', 'hh-menu-panel-all');
            copyLink(group.sourceLink, allLink);
            if (group.sourceIsActive) allLink.setAttribute('aria-current', 'page');
            allLink.append(document.createTextNode('查看分类'));
            const allIcon = createElement('i', 'iconfont icon-qianwang');
            allIcon.setAttribute('aria-hidden', 'true');
            allLink.appendChild(allIcon);
            panelHead.appendChild(allLink);
          }

          const chips = createElement('ul', 'hh-menu-chips');
          group.childLinks.forEach((childLink) => {
            const childItem = childLink.closest('li');
            const active = Boolean(childItem && childItem.classList.contains('active')) || childLink.classList.contains('active');
            const chip = createElement('a', 'hh-menu-chip');
            copyLink(childLink, chip);
            chip.textContent = (childLink.textContent || '').trim();
            if (active) {
              chip.classList.add('is-active');
              chip.setAttribute('aria-current', 'page');
            }
            const chipItem = createElement('li');
            chipItem.appendChild(chip);
            chips.appendChild(chipItem);
          });
          panel.append(panelHead, chips);
          well.appendChild(panel);
          panelElements.push(panel);
        });

        nav.append(tabs, well);
        selectTab(selectedIndex);
      }

      const tagItems = Array.isArray(menuData.tags) ? menuData.tags.slice(0, 10) : [];
      if (tagItems.length) {
        nav.appendChild(createSectionHead('标签', tagItems.length + ' 个标签'));
        const tagsCloud = createElement('div', 'hh-menu-tags');
        tagsCloud.setAttribute('aria-label', '站点标签');
        tagItems.forEach((tag) => {
          if (!tag || !tag.name || !tag.url) return;
          const tagCount = Number(tag.count);
          const tagName = String(tag.name).trim();
          if (!tagName) return;
          const tagLink = createElement('a', 'hh-menu-tag');
          tagLink.setAttribute('href', String(tag.url));
          tagLink.setAttribute('rel', 'tag');
          tagLink.setAttribute('title', tagName + '（' + (Number.isFinite(tagCount) ? tagCount : 0) + ' 篇文章）');
          const hash = createElement('span', 'hh-menu-tag-hash', '#');
          hash.setAttribute('aria-hidden', 'true');
          tagLink.append(
            hash,
            createElement('span', 'hh-menu-tag-name', tagName),
            createElement('span', 'hh-menu-tag-count', Number.isFinite(tagCount) ? String(tagCount) : '0')
          );
          reveal(tagLink);
          tagsCloud.appendChild(tagLink);
        });
        if (tagsCloud.childElementCount) nav.appendChild(tagsCloud);
      }

      const themeModes = [
        [THEMES.LIGHT, '日间', 'icon-qiansemoshi', '浅色模式'],
        [THEMES.DARK, '夜间', 'icon-shensemoshi', '深色模式'],
        [THEMES.SYSTEM, '跟随系统', 'icon-gensuixitong', '跟随系统']
      ];
      const themeSection = createElement('section', 'hh-menu-theme-wrap');
      const themeHead = createElement('div', 'hh-menu-theme-head');
      themeHead.append(
        createElement('span', 'hh-menu-section-title', '阅读氛围'),
        createElement('span', 'hh-menu-section-meta', '切换你的阅读光线')
      );
      const themeControl = createElement('div', 'hh-menu-theme');
      themeControl.setAttribute('role', 'group');
      themeControl.setAttribute('aria-label', '阅读主题');
      themeModes.forEach(([mode, label, icon, title]) => {
        const themeButton = createElement('button', 'hh-menu-theme-btn');
        themeButton.type = 'button';
        themeButton.setAttribute('data-theme-mode', mode);
        themeButton.setAttribute('title', title);
        themeButton.setAttribute('aria-pressed', 'false');
        const themeIcon = createElement('i', 'iconfont ' + icon);
        themeIcon.setAttribute('aria-hidden', 'true');
        themeButton.append(themeIcon, createElement('span', 'hh-menu-theme-label', label));
        themeControl.appendChild(themeButton);
      });
      themeSection.append(themeHead, themeControl);
      reveal(themeSection);
      nav.appendChild(themeSection);

      const footer = createElement('div', 'hh-menu-foot');
      footer.setAttribute('role', 'group');
      footer.setAttribute('aria-label', '快捷工具');

      const searchButton = createElement('button', 'hh-menu-tool');
      searchButton.type = 'button';
      searchButton.setAttribute('aria-label', '打开站内搜索');
      const searchIcon = createElement('i', 'iconfont icon-search');
      searchIcon.setAttribute('aria-hidden', 'true');
      searchButton.append(searchIcon, createElement('span', '', '搜索'));
      searchButton.addEventListener('click', () => {
        closeMobileMenu(() => {
          const searchTrigger = document.getElementById('search-btn');
          if (searchTrigger) searchTrigger.click();
          const searchInput = document.getElementById('s');
          if (searchInput) searchInput.focus({ preventScroll: true });
        });
      });
      footer.appendChild(searchButton);

      const randomSource = document.querySelector('#navbar .navbar-icon a[href*="random=true"]');
      if (randomSource) {
        const randomTool = createElement('a', 'hh-menu-tool');
        copyLink(randomSource, randomTool);
        randomTool.setAttribute('aria-label', '随机进入一篇文章');
        const randomIcon = createElement('i', 'iconfont icon-random');
        randomIcon.setAttribute('aria-hidden', 'true');
        randomTool.append(randomIcon, createElement('span', '', '随机漫步'));
        footer.appendChild(randomTool);
      }

      const topButton = createElement('button', 'hh-menu-tool');
      topButton.type = 'button';
      topButton.setAttribute('aria-label', '回到页面顶部');
      const topIcon = createElement('i', 'iconfont icon-huidaodingbu');
      topIcon.setAttribute('aria-hidden', 'true');
      topButton.append(topIcon, createElement('span', '', '回顶部'));
      topButton.addEventListener('click', () => {
        closeMobileMenu(() => $('#nav-backtop').trigger('click'));
      });
      footer.appendChild(topButton);
      sheet.appendChild(footer);

      overlay.addEventListener('click', () => closeMobileMenu());
      closeButton.addEventListener('click', () => closeMobileMenu());

      let touchStartY = 0;
      let dragDistance = 0;
      let isDragging = false;
      grip.addEventListener('touchstart', (event) => {
        if (event.touches.length !== 1) return;
        isDragging = true;
        dragDistance = 0;
        touchStartY = event.touches[0].clientY;
      }, { passive: true });
      grip.addEventListener('touchmove', (event) => {
        if (!isDragging) return;
        dragDistance = Math.max(0, event.touches[0].clientY - touchStartY);
        if (event.cancelable) event.preventDefault();
        sheet.classList.add('is-dragging');
        sheet.style.setProperty('--hh-menu-drag', Math.min(dragDistance, 160) + 'px');
      }, { passive: false });
      const finishDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        sheet.classList.remove('is-dragging');
        sheet.style.removeProperty('--hh-menu-drag');
        if (dragDistance > 72) closeMobileMenu();
      };
      grip.addEventListener('touchend', finishDrag);
      grip.addEventListener('touchcancel', finishDrag);

      return { sheet, overlay };
    };

    const openMobileMenu = () => {
      if (closing || document.getElementById(menuId)) return;
      const mount = document.getElementById('mobile-nav');
      if (!mount) return;

      lastFocusedElement = document.getElementById('menu-line') || document.activeElement;
      const menu = buildMobileMenu();
      if (!menu) return;

      mount.append(menu.overlay, menu.sheet);
      syncThemeControls(getStoredThemeMode());
      document.documentElement.classList.add('hh-menu-locked');
      document.body.classList.add('hh-menu-locked');
      const menuButton = document.getElementById('menu-line');
      if (menuButton) menuButton.setAttribute('aria-expanded', 'true');

      // 先让浏览器记录初始状态，再打开浮层，确保首帧过渡生效。
      menu.overlay.getBoundingClientRect();
      menu.overlay.classList.add('open');
      menu.sheet.classList.add('open');
      // 等浮层由 visibility:hidden 变为可见后再聚焦，避免 focus 被忽略。
      window.setTimeout(() => {
        if (document.contains(menu.sheet)) menu.sheet.focus({ preventScroll: true });
      }, 50);
    };

    const menuButton = document.getElementById('menu-line');
    if (menuButton) {
      menuButton.addEventListener('click', (event) => {
        event.preventDefault();
        if (document.getElementById(menuId)) {
          closeMobileMenu();
        } else {
          openMobileMenu();
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      const sheet = document.getElementById(menuId);
      if (!sheet || !sheet.classList.contains('open')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileMenu();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = Array.from(
        sheet.querySelectorAll('a[href], button:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])')
      ).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        sheet.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeInside = sheet.contains(document.activeElement);
      if (!activeInside) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    const closeOnDesktop = () => {
      if (window.innerWidth >= 768 && document.getElementById(menuId)) closeMobileMenu();
    };
    const handleDesktopChange = (event) => {
      if (event.matches) closeOnDesktop();
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleDesktopChange);
    } else if (typeof desktopMedia.addListener === 'function') {
      desktopMedia.addListener(handleDesktopChange);
    }
    window.addEventListener('resize', closeOnDesktop, { passive: true });
  })();
  /*---------------------手机端导航栏 end---------------------*/


  /*---------------------搜索框按钮开始---------------------*/
  let hhSearchLastFocus = null;

  function closeSearch(restoreFocus) {
    $('.main-search').removeClass('open');
    $('body').css('overflow', '');
    if (restoreFocus && hhSearchLastFocus && document.contains(hhSearchLastFocus) && typeof hhSearchLastFocus.focus === 'function') {
      hhSearchLastFocus.focus({ preventScroll: true });
    }
  }

  // 点击搜索按钮时，显示搜索面板并聚焦输入框
  $('#search-btn').click(function () {
    hhSearchLastFocus = document.activeElement;
    $('.main-search').addClass('open');
    $('body').css('overflow', 'hidden');
    window.setTimeout(function () {
      const searchInput = document.getElementById('s');
      if (searchInput && $('.main-search').hasClass('open')) {
        searchInput.focus({ preventScroll: true });
      }
    }, 50);
  });

  // 点击搜索关闭按钮时，隐藏搜索面板并归还焦点
  $('.search-box').on('click', '#search-close-btn', function () {
    closeSearch(true);
  });

  // 按 Escape 可关闭搜索面板
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && $('.main-search').hasClass('open')) {
      event.preventDefault();
      closeSearch(true);
    }
  });
  /*---------------------搜索框按钮结束---------------------*/

  /*---------------------通用面板函数开始---------------------*/
  // 生成二维码
  const generateQRCodeBase64 = (text, size = 200) => {
    // 创建临时容器
    const container = document.createElement('div');

    // 生成二维码
    $(container).qrcode({
      text: text,
      width: size,
      height: size
    });

    // 获取canvas元素
    const canvas = container.querySelector('canvas');
    if (!canvas) {
      console.error("二维码生成失败：未创建canvas元素");
      return null;
    }

    try {
      // 转换为Base64
      return canvas.toDataURL('image/png');
    } catch (error) {
      console.error("Base64转换失败：", error);
      return null;
    }
  };

  // 创建不同类型的面板
  const createPanel = (type, content, closeBtnId) => {
    return $('<div class="main-' + type + '">' +
      '<div class="pop-tool-overlay-bg"></div>' +
      '<div class="card p-2 p-md-4 pop-tool-box ' + type + '-box no-animation">' +
      content + (type == 'poster' ? '' : '<div id="' + closeBtnId + '" class="close-btn"><i class="iconfont icon-guanbi"></i></div>') +
      '</div>' +
      '</div>');
  };

  // 显示面板
  const showPanel = (panelSelector, createFunc) => {
    if ($(panelSelector).length === 0) {
      $('body').append(createFunc());
    }
    requestAnimationFrame(() => {
      $(panelSelector).addClass('open');
      $('body').css('overflow', 'hidden');
    });
  };

  // 隐藏并移除面板
  const hidePanel = (panel) => {
    panel.removeClass('open');
    $('body').css('overflow', '');
    setTimeout(function () {
      panel.remove();
    }, 500);
  };

  // 点击关闭按钮时，隐藏对应的面板
  $(document).on('click', '.close-btn,.pop-close-btn', function () {
    const panel = $(this).closest('.main-poster, .main-reward, .main-share');
    hidePanel(panel);
  });

  // 搜索框+赞赏面板+分享面板,点击文档其他地方时，隐藏赞赏面板
  $(document).click(function (event) {
    const $target = $(event.target);
    // 隐藏搜索框
    if (!$target.closest('.search-box, #search-btn').length && $('.search-box').is(':visible')) {
      closeSearch(false);
    }
    // 隐藏海报面板
    if (!$target.closest('.poster-box, #poster-btn, .down-btn-box').length && $('.poster-box').is(':visible')) {
      hidePanel($('.main-poster'));
    }
    // 隐藏赞赏面板
    if (!$target.closest('.reward-box, #reward-btn').length && $('.reward-box').is(':visible')) {
      hidePanel($('.main-reward'));
    }
    // 隐藏分享面板
    if (!$target.closest('.share-box, #share-btn').length && $('.share-box').is(':visible')) {
      hidePanel($('.main-share'));
    }
  });

  // 防止事件冒泡
  $(document).click(function (event) {
    event.stopPropagation();
  });
  /*---------------------通用面板函数结束---------------------*/
  /*---------------------海报按钮开始---------------------*/
  // 创建海报面板
  const createPosterBox = () => {
    // 获取当前日期
    var weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    var currentDate = new Date();
    var day = currentDate.getDate();
    const formattedDay = (day < 10) ? '0' + day : day;
    const dayOfWeek = currentDate.getDay();

    // 获取文章一些信息
    const _ARTICLE_LOGO_URL = $('#logo>img').attr('src');
    const _ARTICLE_AUTHOR = $('.author-left>name>a').first().text();
    const _ARTICLE_CATEGORY = $('.post-category > a').first().text();

    return createPanel('poster',
      `<div id="posterCapture" class="poster-post-box p-3">
        <div class="poster-cover"><img src="${decodeURIComponent(_ARTICLE_COVER_URL)}" /></div>
        <div class="poster-content d-flex flex-row align-items-start mt-4">
          <div class="poster-date text-center px-2 py-1 flex-shrink-0">
            <div style="font-size: 1rem;color:red;">${weekdays[dayOfWeek]}</div>
            <div class="font-weight-bold" style="font-size:1.5rem;">${formattedDay}</div>
          </div>
          <div class="poster-post-content flex-grow-1">
            <h5 class="poster-post-title font-weight-bold">${decodeURIComponent(_ARTICLE_NAME)}</h5>
            <p class="poster-post-text m-0">作者：${_ARTICLE_AUTHOR}&nbsp;|&nbsp;分类：${_ARTICLE_CATEGORY}</p>
          </div>
        </div>
        <div class="poster-footer d-flex flex-row justify-content-between align-items-center p-2 mt-4" style="color:var(--poster-text-color);">
          <div class="poster-footer-left">
            <div><img style="width:auto;height:25px;" src="${_ARTICLE_LOGO_URL}">&nbsp;|&nbsp;文章海报</div>
            <div style="font-size:0.9rem;">扫码识别前往查看更多内容👉</div>
          </div>
          <div class="poster-footer-right flex-shrink-0">
            <img style="height:50px;" src="${generateQRCodeBase64(decodeURIComponent(_ARTICLE_URL))}">
          </div>
        </div>
      </div>
      <div class="down-btn-box">
        <div class="post-tools d-flex justify-content-center">
          <div class="post-tools-item"><button class="btn" id="poster-download-btn" title="保存海报"><i class="iconfont icon-baocun"></i></button></div>
          <div class="post-tools-item"><button class="btn pop-close-btn" id="poster-close-btn" title="关闭海报"><i class="iconfont icon-guanbi"></i></button></div>
        </div>
      </div>
      `,
      'poster-close-btn'
    );
  };

  // 点击海报按钮时，显示海报面板
  $('#poster-btn').click(function () {
    showPanel('.main-poster', createPosterBox);
  });

  // 保存海报
  $(document).on('click', '#poster-download-btn', function () {
    htmlToImage.toPng(document.querySelector("#posterCapture")).then(function (dataUrl) {
      var link = document.createElement('a');
      link.download = decodeURIComponent(_ARTICLE_NAME) + '-海报图片.png';
      link.href = dataUrl;
      link.click();
    });
  });
  /*---------------------海报按钮结束---------------------*/

  /*---------------------赞赏按钮开始---------------------*/
  // 创建赞赏面板
  const createRewardBox = () => {
    return createPanel('reward',
      '<div class="reward-content d-flex justify-content-center">' +
      '<div class="reward-qr d-flex flex-column align-items-center"><img src="' + decodeURIComponent(_WXQR) + '" atl="微信支付" /><span>微信</span></div>' +
      '<div class="reward-qr d-flex flex-column align-items-center"><img src="' + decodeURIComponent(_ZFBQR) + '" atl="支付宝支付" /><span>支付宝</span></div>' +
      '</div>',
      'reward-close-btn'
    );
  };

  // 点击赞赏按钮时，显示赞赏面板
  $('#reward-btn').click(function () {
    showPanel('.main-reward', createRewardBox);
  });
  /*---------------------赞赏按钮结束---------------------*/

  /*---------------------分享按钮开始---------------------*/
  const baseUrls = {
    qq: "http://connect.qq.com/widget/shareqq/index.html?url=",
    weibo: "http://service.weibo.com/share/share.php?url=",
    twitter: "https://twitter.com/intent/tweet?url=",
    wechat: "javascript:void(0);"
  };

  // 创建分享面板
  const createShareBox = () => {
    return createPanel('share',
      '<p class="p-2">' + decodeURIComponent(_ARTICLE_URL) + '</p>' +
      '<div class="share-a d-flex flex-row justify-content-center">' +
      '<a class="share-item d-flex align-items-center justify-content-center" href="' + baseUrls.qq + decodeURIComponent(_ARTICLE_URL) + '&title=' + decodeURIComponent(_ARTICLE_NAME) + '" title="QQ分享"><i class="iconfont icon-qq"></i></a>' +
      '<a class="share-item d-flex align-items-center justify-content-center" href="' + baseUrls.weibo + decodeURIComponent(_ARTICLE_URL) + '&title=' + decodeURIComponent(_ARTICLE_NAME) + '" title="微博分享"><i class="iconfont icon-weibo"></i></a>' +
      '<a class="share-item d-flex align-items-center justify-content-center" href="' + baseUrls.twitter + decodeURIComponent(_ARTICLE_URL) + '&text=' + decodeURIComponent(_ARTICLE_NAME) + '" title="推特分享"><i class="iconfont icon-tuite"></i></a>' +
      '<a id="share-wechat" class="share-item d-flex align-items-center justify-content-center" href="' + baseUrls.wechat + '" title="朋友圈分享"><i class="iconfont icon-pengyouquan"></i></a>' +
      '<a id="share-zdyqr" class="share-item d-flex align-items-center justify-content-center" href="' + baseUrls.wechat + '" title="生成二维码"><i class="iconfont icon-erweima"></i></a>' +
      '</div>',
      'share-close-btn'
    );
  };

  // 点击分享按钮时，显示分享面板
  $('#share-btn').click(function () {
    showPanel('.main-share', createShareBox);
  });

  // 通用二维码切换函数
  function toggleQRCode(buttonId, qrClass, titleText) {
    const otherClass = qrClass === 'wechat-qrcode' ? 'zdyqr-qrcode' : 'wechat-qrcode';

    $(document).on('click', buttonId, function () {
      const $qrElement = $(`.${qrClass}`);
      const $otherElement = $(`.${otherClass}`);
      const $shareBox = $('.share-box');

      if ($qrElement.length) {
        $qrElement.remove();
      } else {
        // 移除另一种二维码
        $otherElement.remove();

        // 生成二维码HTML
        const articleUrl = decodeURIComponent(_ARTICLE_URL);
        const qrHTML = `
        <div class="${qrClass} text-center my-4">
          <img src="${generateQRCodeBase64(articleUrl)}" 
               alt="分享二维码"
               title="${encodeURIComponent(_ARTICLE_NAME)}">
          <div class="mt-2">${titleText}</div>
        </div>
      `;

        $shareBox.append(qrHTML);
      }
    });
  }

  // 初始化两种二维码切换
  toggleQRCode('#share-wechat', 'wechat-qrcode', '微信扫码分享');
  toggleQRCode('#share-zdyqr', 'zdyqr-qrcode', '扫码分享');
  /*---------------------分享按钮结束---------------------*/

  /*---------------------动态计时器开始---------------------*/
  /**
         * 数字跳动动画函数（jQuery版）
         * @param {Object} options 配置选项
         * @param {number} options.start - 起始值
         * @param {number} options.end - 结束值
         * @param {string} options.selector - jQuery选择器
         * @param {number} [options.duration=1500] - 动画时长(ms)
         * @param {function} [options.easing] - 缓动函数
         * @param {function} [options.format] - 数字格式化函数
         */
  const animateNumber = (options) => {
    const config = $.extend({
      duration: 1500,
      easing: t => t * (2 - t), // easeOutQuad
      format: n => n.toLocaleString()
    }, options);

    const $element = $(config.selector);
    if (!$element.length) {
      console.error('元素未找到:', config.selector);
      return;
    }

    let startTime = null;
    const range = config.end - config.start;
    const isLargeNumber = Math.abs(range) > 10000;

    const animate = timestamp => {
      startTime = startTime || timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / config.duration, 1);
      const eased = config.easing(progress);

      let current = config.start + range * eased;

      // 大数字优化处理
      if (isLargeNumber) {
        const remaining = config.end - current;
        current = Math.abs(remaining) > 1000
          ? config.end - remaining * (1 + Math.random() / 3)
          : current;
      }

      $element.text(config.format(Math.floor(current)));

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        $element.text(config.format(config.end));
      }
    };

    requestAnimationFrame(animate);
  }
  /*---------------------动态计时器结束---------------------*/
  /*---------------------懒加载开始---------------------*/
  // 初始化懒加载
  $("img.lazy,.hh-widget img.widget-lazy").lazyload({
    effect: "fadeIn",
    threshold: 200,
    container: window,
    failure_limit: 30
  });
  /*---------------------懒加载结束---------------------*/
  /*---------------------顶部导航栏滚动隐藏与显示开始---------------------*/
  /*--------------------- 导航显示/隐藏已并入上方统一控制器 ---------------------*/
  /*---------------------一些插件集合str---------------------*/
  // 动画延迟函数（封顶，避免元素越多等待越久）
  function applyAnimationDelay(selector, delayFactor, maxDelay = 0.32) {
    $(selector).each(function (index) {
      var delay = Math.min(index * delayFactor, maxDelay) + 's';
      $(this).css('animation-delay', delay);
    });
  }

  // 导航栏菜单动画
  applyAnimationDelay('.nav-menu>.nav-item', 0.06);

  // 侧边栏添加动画，但不包括具有 .no-animation 类的元素
  applyAnimationDelay('.hh-widget:not(.no-animation)', 0.08);

  // 选择所有.card元素，但不包括具有 .no-animation 类的元素
  applyAnimationDelay('.card:not(.no-animation)', 0.08);

  // 上一篇 / 下一篇：与卡片同款的加载上浮动画
  applyAnimationDelay('.post-flow:not(.no-animation)', 0.08);

  // 文章列表逐张入场：卡片滚动进入视口时淡入上浮（IntersectionObserver 驱动）
  function initListReveal() {
    var lists = document.querySelectorAll('.post-list');
    if (!lists.length || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    Array.prototype.forEach.call(lists, function (list) {
      var items = Array.prototype.filter.call(list.children, function (el) {
        return el.nodeType === 1 && !el.classList.contains('no-animation');
      });
      if (!items.length) return;

      list.classList.add('hh-reveal-ready');

      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          // 同一行的卡片错峰 60ms，最多 240ms，长列表不会无限等待
          var index = parseInt(el.getAttribute('data-hh-index'), 10) || 0;
          var delay = Math.min(index * 60, 240);
          el.style.transitionDelay = delay + 'ms';
          el.classList.add('is-revealed');
          // 入场结束后清掉延迟，避免悬停等交互被错峰延迟拖慢
          setTimeout(function () {
            el.style.transitionDelay = '';
          }, delay + 700);
          io.unobserve(el);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

      items.forEach(function (el, i) {
        el.setAttribute('data-hh-index', String(i % 6));
        io.observe(el);
      });
    });
  }
  initListReveal();

  // 轮播图
  if (typeof Swiper !== 'undefined') {
    var indexSwiper = new Swiper('.swiper-container', {
      direction: 'horizontal', // 水平切换
      loop: true, // 循环模式
      autoplay: 5000, // 自动轮播间隔时间
      speed: 1000, // 切换速度
      autoplayDisableOnInteraction: false, // 用户操作swiper之后，是否禁止autoplay。默认为true：停止。
      pagination: '.swiper-pagination', // 分页器
      paginationClickable: true, // 分页器可点击
      prevButton: '.swiper-button-prev', // 上一页
      nextButton: '.swiper-button-next', // 下一页
      roundLengths: true, // 将slide的宽和高取整，以防止某些分辨率的屏幕上出现模糊
      parallax: true, // 开启视差效果
      lazyLoading: true, // 懒加载
    });

    $('.swiper-container').mouseenter(function () {
      indexSwiper.stopAutoplay();
    }).mouseleave(function () {
      indexSwiper.startAutoplay();
    });

    $('.swiper-container').hover(function () {
      indexSwiper.stopAutoplay();
    }, function () {
      indexSwiper.startAutoplay();
    });
  }

  // 灯箱
  if (typeof ViewImage !== 'undefined') {
    window.ViewImage && ViewImage.init('.post-content img[show-img],.comment-list img,.post-cover img');
  }

  // SVG图标（svg-icon.min.js 仅在需要 data-svg 的页面加载，未加载时 footer 会补空实现）
  if (typeof showSvg === 'function') {
    showSvg();
  }

  // 首页底部时间之旅
  if ($('.timejourney-progress').length > 0) {
    // 元素存在，获取 data-percentage 属性值
    var percentage = $('.timejourney-progress').data('percentage');
    const percentageNum = percentage ? percentage : 0;

    // 设置进度条的宽度
    $('.timejourney-progress').css({
      'width': percentageNum + '%',
      'transition': 'width ' + (percentageNum / 10 + 1) + 's ease-in-out'
    });

    // 动态计时器
    animateNumber({
      start: 0,
      end: percentageNum,
      duration: (percentageNum / 10 * 1000 + 1500),
      selector: '#timejourney-progress',
      format: n => `${n}%`
    });
  }
  /*---------------------一些插件集合end---------------------*/
});

/* Markdown 增强：表格横向滚动容器 */
jQuery(function ($) {
  var $body = $('.markdown-body');
  if (!$body.length) {
    return;
  }

  $body.find('table').each(function () {
    var $table = $(this);
    if ($table.parent().hasClass('md-table-wrap')) {
      return;
    }
    $table.wrap('<div class="md-table-wrap"></div>');
  });
});

/* 首页底部「友情链接」：跑马灯 + 换一批 */
jQuery(function ($) {
  var $widget = $('[data-links-widget]');
  if (!$widget.length) {
    return;
  }

  var $track = $widget.find('.links-widget-track');
  var $groups = $widget.find('[data-links-group]');
  var $button = $widget.find('[data-links-shuffle]');

  if (!$track.length || $groups.length < 2) {
    return;
  }

  // 第二组始终是第一组的克隆，保证 -50% 位移无缝衔接
  var cloneGroup = function () {
    var $clone = $groups.eq(0).clone(true);
    $clone.attr('aria-hidden', 'true');
    $clone.find('a').attr('tabindex', '-1');
    $groups.eq(1).replaceWith($clone);
    $groups = $widget.find('[data-links-group]');
  };

  // 速度恒定：约 85px/s，卡片多时长自然变长
  var setDuration = function () {
    var width = $groups.eq(0)[0].getBoundingClientRect().width;
    var seconds = Math.max(26, width / 85);
    $track.get(0).style.setProperty('--lw-duration', seconds.toFixed(1) + 's');
  };

  cloneGroup();
  setDuration();
  $(window).on('resize', setDuration);

  $button.on('click', function () {
    var items = $groups.eq(0).children('.links-widget-card').get();
    if (items.length < 2) {
      return;
    }

    $widget.addClass('is-shuffling');

    for (var i = items.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = items[i];
      items[i] = items[j];
      items[j] = tmp;
    }

    window.setTimeout(function () {
      $groups.eq(0).empty().append(items);
      cloneGroup();
      setDuration();
      $widget.removeClass('is-shuffling');
    }, 180);
  });
});
