/* ============================================================
   主题切换 —— 四个页面共用
   用法：<html data-theme="dark|light|auto">
   改了会存进 localStorage，所有页面都跟着变
   ============================================================ */
(function () {
  var KEY = 'dsh-theme';
  var root = document.documentElement;

  /** 读当前设定的主题（缺省 auto） */
  function current() {
    try {
      return localStorage.getItem(KEY) || 'auto';
    } catch (e) {
      return 'auto';
    }
  }

  /** 系统真实主题：优先问原生，浏览器里退回 matchMedia */
  function systemIsDark() {
    if (window.Native && Native.systemDark) {
      try { return !!Native.systemDark(); } catch (e) {}
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  /** 应用到 <html> */
  function apply(theme) {
    // auto 时不写 'auto'，而是解析成真实的 light/dark：
    // 这样绕开 WebView 里不靠谱的 prefers-color-scheme 媒体查询
    var resolved = theme;
    if (theme === 'auto') resolved = systemIsDark() ? 'dark' : 'light';
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-theme-setting', theme);   // 保留用户设定供设置页显示
    // 同步 meta theme-color（手机浏览器地址栏颜色）
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    var light = (resolved !== 'dark');
    meta.setAttribute('content', light ? '#FAFAF8' : '#0E0E10');
  }

  /** 设置并保存 */
  function set(theme) {
    try {
      localStorage.setItem(KEY, theme);
    } catch (e) { /* 隐私模式忽略 */ }
    apply(theme);
    // 通知页面上的分段控件
    document.querySelectorAll('[data-theme-set]').forEach(function (el) {
      el.classList.toggle('on', el.getAttribute('data-theme-set') === theme);
    });
  }

  // 启动时立刻应用，避免闪一下
  apply(current());

  // 系统主题变了，auto 模式要跟上（网页退回 matchMedia）
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var onChange = function () {
    if (current() === 'auto') apply('auto');
  };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange);

  // 原生环境下：Activity 重建/回到前台时也重新应用一次，确保跟随系统
  window.addEventListener('pageshow', function () {
    if (current() === 'auto') apply('auto');
  });

  // 绑定分段控件的点击
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-theme-set]');
    if (!el) return;
    e.preventDefault();
    set(el.getAttribute('data-theme-set'));
  });

  // 页面加载完再同步一次按钮状态
  document.addEventListener('DOMContentLoaded', function () {
    var t = current();
    document.querySelectorAll('[data-theme-set]').forEach(function (el) {
      el.classList.toggle('on', el.getAttribute('data-theme-set') === t);
    });
  });

  // 给外部用（以后接原生时，可从这里读）
  window.DSHTheme = { get: current, set: set, apply: apply };
})();
