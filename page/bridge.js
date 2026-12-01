/* ============================================================
   网页 ↔ 原生 桥接层
   网页侧统一入口：
     window.Bridge.parse(link)
     window.Bridge.start(iso, lead, auto)
     window.onNative(event, json)  ← 原生推过来的状态
   在浏览器里直接打开（没有原生）时，全部降级成演示数据，方便设计
   ============================================================ */
(function () {
  var hasNative = typeof window.Native !== 'undefined';
  var listeners = {};

  /** 安全解析 JSON */
  function J(s, dflt) {
    if (s == null) return dflt;
    if (typeof s === 'object') return s;
    try { return JSON.parse(s); } catch (e) { return dflt; }
  }

  var Bridge = {
    hasNative: hasNative,

    // ---------- 状态 ----------
    ready: function () {
      if (hasNative) { try { window.Native.ready(); } catch (e) {} }
    },
    getState: function () {
      if (!hasNative) return null;
      try { return J(window.Native.getState(), null); } catch (e) { return null; }
    },
    getSettings: function () {
      if (!hasNative) return null;
      try { return J(window.Native.getSettings(), null); } catch (e) { return null; }
    },
    saveSetting: function (k, v) {
      if (hasNative) { try { window.Native.saveSetting(k, String(v)); } catch (e) {} }
      try { localStorage.setItem('s_' + k, String(v)); } catch (e) {}
    },

    // ---------- 主流程 ----------
    parse: function (link) {
      if (hasNative) { try { window.Native.parse(link); } catch (e) {} }
    },
    start: function (targetIso, leadMs, autoLead) {
      if (hasNative) { try { window.Native.start(targetIso, leadMs | 0, !!autoLead); } catch (e) {} }
    },
    stop: function () {
      if (hasNative) { try { window.Native.stop(); } catch (e) {} }
    },
    pickTime: function () {
      if (hasNative) { try { window.Native.pickTime(); } catch (e) {} }
    },
    openLogin: function (platform) {
      if (hasNative) { try { window.Native.openLogin(platform || 'wps'); } catch (e) {} }
    },
    clearLog: function () {
      if (hasNative) { try { window.Native.clearLog(); } catch (e) {} }
    },
    setTheme: function (t) {
      if (hasNative) { try { window.Native.setTheme(t); } catch (e) {} }
    },
    dumpLog: function () {
      if (!hasNative) return [];
      try { return J(window.Native.dumpLog(), []); } catch (e) { return []; }
    },
    accountInfo: function (platform) {
      if (!hasNative) return null;
      try { return J(window.Native.accountInfo(platform), null); } catch (e) { return null; }
    },
    logout: function (platform) {
      if (hasNative) { try { window.Native.logout(platform); } catch (e) {} }
    },
    recheck: function (platform) {
      if (hasNative) { try { window.Native.recheck(platform); } catch (e) {} }
    },
    editNumber: function (key, label, unit, current) {
      if (hasNative) {
        try { window.Native.editNumber(key || '', label || '', unit || '', current || ''); } catch (e) {}
      }
    },
    setSwitch: function (key, on) {
      if (hasNative) {
        try { window.Native.setSwitch(key || '', !!on); } catch (e) {}
      }
    },
    editCommon: function (key, label, current) {
      if (hasNative) {
        try { window.Native.editCommon(key || '', label || '', current || ''); } catch (e) {}
      }
    },
    saveField: function (qid, title, value) {
      if (hasNative) {
        try { window.Native.saveField(qid || '', title || '', value || ''); } catch (e) {}
      }
    },
    navigate: function (page) {
      if (hasNative) { try { window.Native.navigate(page); } catch (e) {} }
      else location.href = page;
    },

    // ---------- 订阅 ----------
    on: function (event, fn) {
      (listeners[event] = listeners[event] || []).push(fn);
    },
    off: function (event, fn) {
      var a = listeners[event];
      if (!a) return;
      var i = a.indexOf(fn);
      if (i >= 0) a.splice(i, 1);
    }
  };

  /** 原生调这里推事件 */
  window.onNative = function (event, json) {
    var data = J(json, {});
    (listeners[event] || []).forEach(function (fn) {
      try { fn(data); } catch (e) { console.warn('onNative handler error', e); }
    });
    // 通配监听
    (listeners['*'] || []).forEach(function (fn) {
      try { fn(event, data); } catch (e) {}
    });
  };

  /** 给网页用的日志通道（会进原生日志 + 完整日志页） */
  window.DLOG = function (text) {
    if (hasNative) {
      try { window.Native.dlog(String(text)); return; } catch (e) {}
    }
    console.log('[DLOG]', text);
  };

  /** 网页 JS 异常也报给原生 */
  window.addEventListener('error', function (e) {
    if (hasNative) {
      try { window.Native.derr((e.message || '') + ' @ ' + (e.filename || '')); } catch (x) {}
    }
  });

  window.Bridge = Bridge;

  // 在原生 App 里：隐藏设计稿的假状态栏（系统有真的）
  if (hasNative) {
    document.documentElement.setAttribute('data-native', '1');
  }

  // 页面就绪后告诉原生
  document.addEventListener('DOMContentLoaded', function () {
    Bridge.ready();
  });
})();
