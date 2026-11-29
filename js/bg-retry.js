(function () {
  if (window.__bgRetryInitialized) return;
  window.__bgRetryInitialized = true;

  var API_URL = 'https://www.loliapi.com/acg/';
  var MAX_RETRIES = 3;
  var TIMEOUT_MS = 3500;

  function loadAdaptiveBg() {
    var container = document.getElementById('web_bg');
    if (!container || container.querySelector('img[data-bg-adaptive]')) return;

    var img = document.createElement('img');
    img.setAttribute('data-bg-adaptive', '1');
    img.alt = '';
    img.decoding = 'async';
    img.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 0.4s ease;pointer-events:none;';
    container.appendChild(img);

    var attempt = 0;
    var timer = null;
    var loaded = false;

    function tryLoad() {
      if (loaded) return;
      attempt += 1;
      clearTimeout(timer);

      var url = attempt === 1 ? API_URL : API_URL + '?_r=' + Date.now() + '_' + attempt;

      timer = setTimeout(function () {
        if (!loaded && attempt < MAX_RETRIES) {
          tryLoad();
        }
      }, TIMEOUT_MS);

      img.onload = function () {
        loaded = true;
        clearTimeout(timer);
        img.style.opacity = '1';
      };

      img.onerror = function () {
        clearTimeout(timer);
        if (!loaded && attempt < MAX_RETRIES) {
          setTimeout(tryLoad, 200);
        }
      };

      img.src = url;
    }

    tryLoad();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAdaptiveBg);
  } else {
    loadAdaptiveBg();
  }
})();
