/* 工具站访问密码门：纯前端拦截，密码只以加盐 SHA-256 哈希形式存在。
   注意：静态站点的页面源码本身仍可被直接查看，此门只挡住正常浏览路径。 */
(function () {
  var SALT = "bea27-tool-site-gate-v1";
  var HASH = "36dd55b9c0da9fdedc1a7c9671ac68dc086a42cb2f04d6d4f8c1e94eb506adfb";
  var KEY = "tool-site-unlock-v1";
  var REMEMBER_DAYS = 30;

  function readUnlock() {
    try {
      var raw = localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
      if (!raw) return false;
      var d = JSON.parse(raw);
      return d && d.t === HASH && d.exp > Date.now();
    } catch (e) { return false; }
  }
  if (readUnlock()) {
    document.addEventListener("DOMContentLoaded", function () {
      var b = document.createElement("button");
      b.textContent = "锁定";
      b.title = "退出并重新上锁";
      b.style.cssText = "position:fixed;right:10px;bottom:10px;z-index:99998;font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid rgba(128,128,128,.4);background:rgba(128,128,128,.12);color:inherit;cursor:pointer;opacity:.55";
      b.onclick = function () {
        try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
        location.reload();
      };
      document.body.appendChild(b);
    });
    return;
  }

  document.documentElement.style.visibility = "hidden";

  function sha256Hex(text) {
    var enc = new TextEncoder().encode(text);
    return crypto.subtle.digest("SHA-256", enc).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (x) {
        return ("0" + x.toString(16)).slice(-2);
      }).join("");
    });
  }

  var attempts = 0;
  function showGate() {
    document.documentElement.style.visibility = "";
    var wrap = document.createElement("div");
    wrap.id = "tool-site-gate";
    wrap.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#101418;color:#e8edf2;font-family:system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;padding:16px;box-sizing:border-box";
    wrap.innerHTML =
      '<div style="width:100%;max-width:340px;background:#171d24;border:1px solid #2a333f;border-radius:14px;padding:26px 22px;box-sizing:border-box">' +
      '<h2 style="margin:0 0 6px;font-size:19px">工具站访问密码</h2>' +
      '<p style="margin:0 0 16px;font-size:13px;color:#9fb0c0">输入密码后即可使用全部工具。</p>' +
      '<input id="gate-pw" type="password" placeholder="访问密码" autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:11px 12px;border-radius:9px;border:1px solid #33404f;background:#0d1117;color:#e8edf2;font-size:15px;outline:none">' +
      '<p id="gate-err" style="display:none;margin:10px 0 0;font-size:13px;color:#ff8a8a">密码不正确，请重新输入。</p>' +
      '<label style="display:flex;align-items:center;gap:7px;margin:14px 0 0;font-size:13px;color:#9fb0c0;cursor:pointer"><input id="gate-remember" type="checkbox" checked>记住此设备 30 天</label>' +
      '<button id="gate-go" style="width:100%;margin-top:16px;padding:11px;border:none;border-radius:9px;background:#3b82f6;color:#fff;font-size:15px;cursor:pointer">进入</button>' +
      '</div>';
    document.body.appendChild(wrap);
    var input = document.getElementById("gate-pw");
    var err = document.getElementById("gate-err");
    var go = document.getElementById("gate-go");
    input.focus();
    function submit() {
      var pw = input.value;
      if (!pw) return;
      go.disabled = true;
      sha256Hex(SALT + pw).then(function (h) {
        if (h === HASH) {
          var remember = document.getElementById("gate-remember").checked;
          var rec = JSON.stringify({ t: h, exp: Date.now() + (remember ? REMEMBER_DAYS * 864e5 : 12 * 36e5) });
          try { (remember ? localStorage : sessionStorage).setItem(KEY, rec); } catch (e) {}
          wrap.remove();
          location.reload();
        } else {
          attempts++;
          err.style.display = "block";
          input.value = "";
          input.focus();
          var delay = Math.min(1000 * attempts, 8000);
          setTimeout(function () { go.disabled = false; }, delay);
        }
      }).catch(function () {
        err.textContent = "当前浏览器不支持加密校验，请换用新版浏览器。";
        err.style.display = "block";
        go.disabled = false;
      });
    }
    go.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showGate);
  } else {
    showGate();
  }
})();
