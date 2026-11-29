(function () {
  if (window.__bgRetryInitialized) return;
  window.__bgRetryInitialized = true;

  var OPENLIST_ORIGIN = 'https://openlist.lingkawaii.top';
  var IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif|gif)$/i;
  var MAX_RETRIES = 3;
  var TIMEOUT_MS = 15000;

  function isPortraitDevice() {
    return window.matchMedia('(max-width: 768px), (orientation: portrait)').matches;
  }

  function listDir(dirPath) {
    return fetch(OPENLIST_ORIGIN + '/api/fs/list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: dirPath,
        password: '',
        page: 1,
        per_page: 200,
        refresh: false
      })
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (json) {
        if (!json || json.code !== 200 || !json.data || !Array.isArray(json.data.content)) {
          return [];
        }
        return json.data.content.filter(function (item) {
          return item && !item.is_dir && IMAGE_EXT_RE.test(item.name);
        });
      })
      .catch(function () {
        return [];
      });
  }

  function fetchRawUrl(filePath) {
    return fetch(OPENLIST_ORIGIN + '/api/fs/get', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: filePath, password: '' })
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (json) {
        if (json && json.code === 200 && json.data && json.data.raw_url) {
          return json.data.raw_url;
        }
        return null;
      })
      .catch(function () {
        return null;
      });
  }

  function pickRandom(files, dirPath) {
    if (!files.length) return null;
    if (files.length === 1) return files[0];
    var storageKey = 'openlist_last_bg_' + dirPath;
    var last = '';
    try {
      last = sessionStorage.getItem(storageKey) || '';
    } catch (e) {}
    var pool = files.filter(function (f) {
      return f.name !== last;
    });
    if (!pool.length) pool = files;
    var chosen = pool[Math.floor(Math.random() * pool.length)];
    try {
      sessionStorage.setItem(storageKey, chosen.name);
    } catch (e) {}
    return chosen;
  }

  function loadOpenListBg() {
    var container = document.getElementById('web_bg');
    if (!container || container.querySelector('img[data-bg-adaptive]')) return;

    var primaryDir = isPortraitDevice() ? '/壁纸/Mobile' : '/壁纸/PC';
    var fallbackDir = isPortraitDevice() ? '/壁纸/PC' : '/壁纸/Mobile';

    listDir(primaryDir)
      .then(function (files) {
        if (files.length) return { dir: primaryDir, files: files };
        return listDir(fallbackDir).then(function (fbFiles) {
          return { dir: fallbackDir, files: fbFiles };
        });
      })
      .then(function (result) {
        if (!result.files || !result.files.length) return;

        var img = document.createElement('img');
        img.setAttribute('data-bg-adaptive', '1');
        img.alt = '';
        img.decoding = 'async';
        img.style.cssText =
          'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 0.4s ease;pointer-events:none;';
        container.appendChild(img);

        var remaining = result.files.slice();
        var attempt = 0;
        var timer = null;
        var loaded = false;

        function tryNext() {
          if (loaded || attempt >= MAX_RETRIES || !remaining.length) return;
          attempt += 1;
          clearTimeout(timer);

          var chosen = pickRandom(remaining, result.dir);
          remaining = remaining.filter(function (f) {
            return f.name !== chosen.name;
          });

          fetchRawUrl(result.dir + '/' + chosen.name).then(function (rawUrl) {
            if (loaded) return;
            if (!rawUrl) {
              tryNext();
              return;
            }

            timer = setTimeout(function () {
              if (!loaded) tryNext();
            }, TIMEOUT_MS);

            img.onload = function () {
              loaded = true;
              clearTimeout(timer);
              img.style.opacity = '1';
            };

            img.onerror = function () {
              clearTimeout(timer);
              if (!loaded) tryNext();
            };

            img.src = rawUrl;
          });
        }

        tryNext();
      })
      .catch(function (err) {
        console.warn('[OpenList BG] Failed to load wallpaper:', err);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadOpenListBg);
  } else {
    loadOpenListBg();
  }
})();
