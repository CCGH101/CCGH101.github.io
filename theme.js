/* 小工具重做预览：浮动回首页按钮。回滚删注入块即可。 */
(function () {
  "use strict";
  var me = document.currentScript;
  var home = (me && me.getAttribute("data-home")) || "index.html";
  function add() {
    if (document.getElementById("tools-home-pill")) return;
    var a = document.createElement("a");
    a.id = "tools-home-pill";
    a.href = home;
    a.innerHTML = '<span class="dot"></span>← 小工具首页';
    a.setAttribute("aria-label", "返回小工具首页");
    document.body.appendChild(a);
  }
  if (document.body) add();
  else document.addEventListener("DOMContentLoaded", add);
})();
