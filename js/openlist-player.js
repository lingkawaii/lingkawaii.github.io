(function () {
  if (window.__openlistAplayerInit) return;
  window.__openlistAplayerInit = true;

  var OPENLIST_ORIGIN = 'https://openlist.lingkawaii.top';
  var MUSIC_DIR = '/音乐';
  var DEFAULT_COVER = '/img/avatar.webp';
  var AUDIO_EXT_RE = /\.(mp3|m4a|ogg|wav|flac|aac)$/i;
  var DUP_TIMESTAMP_RE = /\(\d{14}\)(\.[^.]+)$/;

  function parseTrackMeta(filename) {
    var base = filename.replace(/\.[^.]+$/, '').trim();
    var idx = base.indexOf(' - ');
    if (idx > 0) {
      return {
        artist: base.slice(0, idx).trim(),
        name: base.slice(idx + 3).trim()
      };
    }
    return {
      artist: '未知歌手',
      name: base
    };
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

  function buildAudioList(items) {
    var files = (items || []).filter(function (item) {
      return item && !item.is_dir && AUDIO_EXT_RE.test(item.name);
    });

    var nameSet = {};
    files.forEach(function (item) {
      nameSet[item.name] = true;
    });

    var deduped = files.filter(function (item) {
      if (DUP_TIMESTAMP_RE.test(item.name)) {
        var originalName = item.name.replace(DUP_TIMESTAMP_RE, '$1');
        if (nameSet[originalName]) return false;
      }
      return true;
    });

    return Promise.all(
      deduped.map(function (item) {
        var filePath = MUSIC_DIR + '/' + item.name;
        var meta = parseTrackMeta(item.name);
        return fetchRawUrl(filePath).then(function (rawUrl) {
          if (!rawUrl) return null;
          return {
            name: meta.name,
            artist: meta.artist,
            url: rawUrl,
            cover: DEFAULT_COVER
          };
        });
      })
    ).then(function (tracks) {
      return tracks.filter(Boolean);
    });
  }

  function waitForAPlayer(cb, retries) {
    if (typeof window.APlayer === 'function') {
      cb();
      return;
    }
    if (retries <= 0) return;
    setTimeout(function () {
      waitForAPlayer(cb, retries - 1);
    }, 150);
  }

  function initPlayer() {
    if (document.getElementById('openlist-aplayer')) return;

    fetch(OPENLIST_ORIGIN + '/api/fs/list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: MUSIC_DIR,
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
        return buildAudioList(json.data.content);
      })
      .then(function (audioList) {
        if (!audioList || !audioList.length) return;

        waitForAPlayer(function () {
          if (document.getElementById('openlist-aplayer')) return;
          var container = document.createElement('div');
          container.id = 'openlist-aplayer';
          container.className = 'no-destroy';
          document.body.appendChild(container);

          new window.APlayer({
            container: container,
            fixed: true,
            autoplay: false,
            theme: '#49b1f5',
            loop: 'all',
            order: 'list',
            preload: 'none',
            volume: 0.7,
            mutex: true,
            listFolded: true,
            listMaxHeight: '340px',
            audio: audioList
          });
        }, 40);
      })
      .catch(function (err) {
        console.warn('[OpenList APlayer] Failed to load music list:', err);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPlayer);
  } else {
    initPlayer();
  }
})();
