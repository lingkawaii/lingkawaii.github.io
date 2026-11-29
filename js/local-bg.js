(function () {
  if (window.__localBgInit) return;
  window.__localBgInit = true;

  var PC_LIST = ['/img/bg/pc-1.webp', '/img/bg/pc-2.webp'];
  var MOBILE_LIST = ['/img/bg/mobile-1.webp', '/img/bg/mobile-2.webp'];

  function applyLocalBg() {
    var el = document.getElementById('web_bg');
    if (!el) return;

    var isMobile = window.matchMedia('(max-width: 768px), (orientation: portrait)').matches;
    var list = isMobile ? MOBILE_LIST : PC_LIST;
    var key = isMobile ? 'local_bg_idx_m' : 'local_bg_idx_p';

    var lastIdx = -1;
    try {
      var saved = sessionStorage.getItem(key);
      if (saved !== null) lastIdx = parseInt(saved, 10);
    } catch (e) {}

    var candidates = [];
    for (var i = 0; i < list.length; i++) {
      if (i !== lastIdx) candidates.push(i);
    }
    var idx = candidates.length
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : 0;

    try {
      sessionStorage.setItem(key, String(idx));
    } catch (e) {}

    el.style.backgroundImage = 'url(' + list[idx] + ')';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyLocalBg);
  } else {
    applyLocalBg();
  }
})();
