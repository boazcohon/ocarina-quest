/* Screens, progress and settings. */
(function () {
  'use strict';
  var OQ = window.OQ;
  var F = OQ.fingering, S = OQ.songs, L = OQ.lessons, A = OQ.audio, P = OQ.pitch, ST = OQ.staff, ART = OQ.art;
  var KEY = 'ocarina-quest-v1';
  var view = document.getElementById('view');
  var leaving = [];          // things to tidy up when a screen closes
  var stepIndex = 0;         // current step inside a lesson
  var openLesson = null;
  var justDone = null;       // lesson finished a moment ago, so the map can show it
  var landSel = null;        // where the next screen should scroll to

  // ------------------------------------------------------------ progress
  function blank() {
    return {
      v: 1, done: {}, stars: {}, tune: [],
      at: {},     // step reached inside each unfinished lesson
      speed: {},  // speed chosen for each song
      seen: {},   // songs that have been opened
      pics: {},   // which picture is chosen for each song
      opts: { letters: true, tabs: true, layout: 'both', openAll: false, listen: false }
    };
  }
  function merge(saved) {
    var s = blank();
    if (!saved || typeof saved !== 'object') return s;
    ['done', 'stars', 'at', 'speed', 'seen', 'pics'].forEach(function (k) { if (saved[k]) s[k] = saved[k]; });
    if (Array.isArray(saved.tune)) s.tune = saved.tune.slice(0, 8);
    if (saved.opts) Object.keys(s.opts).forEach(function (k) { if (k in saved.opts) s.opts[k] = saved.opts[k]; });
    return s;
  }
  var hadSaved = false;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { hadSaved = true; return merge(JSON.parse(raw)); }
    } catch (e) { /* storage blocked: progress lasts for this visit only */ }
    return blank();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  var state = load();

  function lessonOpen(l) {
    var i = L.ALL.indexOf(l);
    return state.opts.openAll || i === 0 || !!state.done[L.ALL[i - 1].id];
  }
  function unlocked(thing) {
    var l = L.unlockerOf(thing);
    return state.opts.openAll || !l || !!state.done[l.id];
  }
  function nextLesson() {
    for (var i = 0; i < L.ALL.length; i++) if (!state.done[L.ALL[i].id]) return L.ALL[i];
    return null;
  }
  function count(obj) { return Object.keys(obj).filter(function (k) { return obj[k]; }).length; }

  // ------------------------------------------------------------ helpers
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function paras(list) { return (list || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
  function $(sel, rootEl) { return (rootEl || view).querySelector(sel); }
  function $$(sel, rootEl) { return Array.prototype.slice.call((rootEl || view).querySelectorAll(sel)); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function noteName(id) { return F.NOTES[id].name; }

  var ICON = {
    leaf: '<path d="M5 19C5 9 12 4 20 4c0 8-5 15-15 15Z"/><path d="M5 19l9-9"/>',
    horseshoe: '<path d="M7 20v-9a5 5 0 0 1 10 0v9h-3v-9a2 2 0 0 0-4 0v9Z"/>',
    crown: '<path d="M4 18 3 8l5 4 4-7 4 7 5-4-1 10Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    hourglass: '<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/>',
    cloud: '<path d="M7 16a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1A4.5 4.5 0 0 1 17 16Z"/><path d="M9 19l-1 2M13 19l-1 2M17 19l-1 2"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8Z"/>',
    play: '<path d="M8 5l11 7-11 7Z"/>',
    quill: '<path d="M20 4C11 5 6 10 5 19l3-3c5 0 9-4 12-12Z"/><path d="M5 19l6-6"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    // one emblem for each place on the quest map
    workshop: '<path d="M14.5 4.5l5 5-2.5 2.5-5-5Z"/><path d="M13 8.5 4.5 17l2.5 2.5L15.5 11"/>',
    forest: '<path d="M12 3l6 8h-3l4 6H5l4-6H6Z"/><path d="M12 17v4"/>',
    hilltop: '<path d="M3 20c3-7 6-10 9-10s6 3 9 10Z"/><path d="M12 10V3l5 2-5 2"/>',
    stones: '<ellipse cx="6.5" cy="17" rx="3.5" ry="2"/><ellipse cx="13" cy="12" rx="3.5" ry="2"/><ellipse cx="18.5" cy="7" rx="3" ry="1.8"/>',
    cave: '<path d="M3 20v-8a9 9 0 0 1 18 0v8Z"/><path d="M9 20v-5a3 3 0 0 1 6 0v5"/>',
    library: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Z"/><path d="M12 6v14"/>',
    hall: '<path d="M3 9l9-5 9 5Z"/><path d="M6 9v9M12 9v9M18 9v9M3 20h18"/>',
    summit: '<path d="M3 20l6-11 3 4 3-6 6 13Z"/><path d="M15 7V3l3 1.2L15 5.5"/>'
  };
  function icon(name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>';
  }

  // Play a demo sound without the microphone hearing it as the player.
  function quiet(ms) {
    P.pause(true);
    setTimeout(function () { if (!A.isPlaying()) P.pause(false); }, ms);
  }
  function hear(id, secs) {
    quiet(((secs || 0.9) * 1000) + 250);
    A.playNote(id, secs || 0.9);
  }
  // A short rising figure for the good moments. Quick notes, then one held.
  function chime(ids) {
    var start = 0;
    var play = ids.map(function (id, i) {
      var p = { pitch: id, beats: i === ids.length - 1 ? 2 : 0.5, start: start, covers: [] };
      start += p.beats;
      return p;
    });
    quiet(start * 400 + 300);
    A.playSeq(play, { bpm: 150, totalBeats: start });
  }
  function pips(level) {
    var s = '<span class="pips" aria-hidden="true">';
    for (var i = 1; i <= 3; i++) s += '<i' + (i <= level ? ' class="on"' : '') + '></i>';
    return s + '</span>' + ['', 'Easy', 'Medium', 'Tricky'][level];
  }
  function stageOf(lesson) {
    return L.STAGES.filter(function (st) { return st.id === lesson.stage; })[0];
  }
  // A song's seal: 0 not earned, 1 pressed (one version learned), 2 gold (both).
  function sealTier(tune) {
    return S.SONGS.filter(function (s) { return s.tune === tune && state.stars[s.id]; }).length;
  }
  // The picture chosen for a song (the first one until another is picked).
  function pic(tune) { return ART.song(tune, state.pics[tune] || 0); }
  function sealOf(song, tier) {
    return ART.seal(ICON[song.icon], tier === undefined ? sealTier(song.tune) : tier);
  }
  // Locked things say what opens them when they are tapped.
  function tellNeeds(rootEl) {
    function onClick(e) {
      var b = e.target.closest('[data-need]');
      if (!b) return;
      var slot = b.querySelector('.need');
      if (slot) slot.textContent = 'Finish \u201c' + b.getAttribute('data-need') + '\u201d first';
      b.classList.add('is-told');
    }
    rootEl.addEventListener('click', onClick);
    leaving.push(function () { rootEl.removeEventListener('click', onClick); });
  }
  function isTyping(e) {
    var tag = e.target && e.target.tagName;
    return e.altKey || e.ctrlKey || e.metaKey || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }
  function onControl(e) {
    var t = e.target, tag = t && t.tagName;
    return tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY' || (t.getAttribute && t.getAttribute('role') === 'button');
  }

  function applyOpts() {
    document.body.classList.toggle('no-letters', !state.opts.letters);
    document.body.classList.toggle('no-tabs', !state.opts.tabs);
  }

  // ------------------------------------------------------------ routing
  function route() { return (location.hash || '#quest').slice(1) || 'quest'; }
  function go(name) {
    if (route() === name) { render(); if (!land()) window.scrollTo(0, 0); } else location.hash = name;
  }
  function land() {
    var sel = landSel;
    landSel = null;
    var el = sel && document.querySelector(sel);
    if (!el) return false;
    el.scrollIntoView({ block: 'center' });
    return true;
  }
  function leave() {
    leaving.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
    leaving = [];
    A.stop();
    P.pause(false);
  }

  function render() {
    leave();
    var r = route();
    var top = r.indexOf('l-') === 0 ? 'quest' : (r.indexOf('s-') === 0 || r === 'pictures') ? 'songbook' : r;
    document.body.classList.toggle('is-focus', r.indexOf('l-') === 0 || r.indexOf('s-') === 0);
    $$('a[href]', document.querySelector('.top')).forEach(function (a) {
      if (a.classList.contains('brand')) return;
      if (a.getAttribute('href') === '#' + top) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    applyOpts();
    if (r.indexOf('l-') === 0) {
      var lesson = L.byId(r.slice(2));
      if (lesson && lessonOpen(lesson)) {
        if (openLesson !== lesson.id) { stepIndex = state.at[lesson.id] || 0; openLesson = lesson.id; }
        return lessonView(lesson);
      }
      return questView();
    }
    openLesson = null;
    if (r.indexOf('s-') === 0) {
      var song = S.byId(r.slice(2));
      if (song && unlocked(song.id)) return songView(song);
      return songbookView();
    }
    if (r === 'songbook') return songbookView();
    if (r === 'pictures') return picturesView();
    if (r === 'chart') return chartView();
    if (r === 'compose') return composeView();
    if (r === 'setup') return setupView();
    questView();
  }

  // ------------------------------------------------------------ live ocarina
  /* An ocarina whose holes can be tapped. onChange(closed, holeId) runs
     after every tap. With keep, a covered hole stays covered.
     Returns { set(closed), get() }. */
  function liveOcarina(host, start, onChange, keep) {
    var closed = start.slice();
    function draw() {
      host.innerHTML = F.diagram(closed, { interactive: true, layout: state.opts.layout });
    }
    function toggle(id) {
      var i = closed.indexOf(id);
      if (i < 0) closed.push(id); else if (!keep) closed.splice(i, 1);
      draw();
      var el = host.querySelector('[data-hole="' + id + '"]');
      if (el) el.focus({ preventScroll: true });
      onChange(closed.slice(), id);
    }
    host.addEventListener('click', function (e) {
      var id = e.target.getAttribute && e.target.getAttribute('data-hole');
      if (id) toggle(id);
    });
    host.addEventListener('keydown', function (e) {
      var id = e.target.getAttribute && e.target.getAttribute('data-hole');
      if (id && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(id); }
    });
    draw();
    return {
      set: function (c) { closed = c.slice(); draw(); },
      get: function () { return closed.slice(); }
    };
  }

  // ------------------------------------------------------------ quest (home)
  function questView() {
    var next = nextLesson();
    var lessonsDone = count(state.done);
    var songsDone = count(state.stars);
    var fresh = justDone;
    justDone = null;
    document.title = 'Ocarina Quest';

    var head, lede, cta;
    if (!lessonsDone) {
      head = 'Learn the ocarina, one song at a time';
      lede = 'Thirteen short lessons take you from your first note to six songs from Ocarina of Time, each in a short and a full version. Every lesson you finish gives you something new to play.';
      cta = '<a class="btn primary" href="#l-' + next.id + '">Start: ' + esc(next.title) + '</a>';
    } else if (next) {
      head = 'Next up: ' + next.title;
      lede = stageOf(next).title + '. ' + next.blurb;
      cta = '<a class="btn primary" href="#l-' + next.id + '">Continue the quest</a>';
    } else if (songsDone < S.SONGS.length) {
      head = 'Quest complete';
      lede = 'You know every note on your ocarina. Now learn all twelve song scrolls.';
      cta = '<a class="btn primary" href="#songbook">Open the songbook</a>';
    } else {
      head = 'Every song learned';
      lede = 'All twelve scrolls are yours. Time to write a tune of your own.';
      cta = '<a class="btn primary" href="#compose">Write your own song</a>';
    }

    // songs that are open but not learned yet, newest first
    var toLearn = state.opts.openAll ? [] : S.SONGS.filter(function (s) {
      return L.unlockerOf(s.id) && state.done[L.unlockerOf(s.id).id] && !state.stars[s.id];
    }).reverse().slice(0, 4);

    var html = '<section class="hero' + (lessonsDone ? ' is-back' : '') + '">' +
      '<div class="hero-text">' +
      '<h1>' + esc(head) + '</h1>' +
      '<p class="lede">' + esc(lede) + '</p>' + cta +
      (toLearn.length ? '<div class="fresh"><p class="fresh-label">Songs you can play now</p><div class="rewards flat">' +
        toLearn.map(function (s) { return rewardChip(s.id, true); }).join('') + '</div></div>' : '') +
      (lessonsDone ? '<p class="tally"><b>' + lessonsDone + '</b> of ' + L.ALL.length + ' lessons done<span class="sep"></span><b>' +
        songsDone + '</b> of ' + S.SONGS.length + ' song scrolls learned</p>' : '') +
      '</div>' +
      '<div class="hero-oc">' +
      '<div class="oc-stage" id="heroOc"></div>' +
      '<p class="readout" id="heroRead" aria-live="polite"></p>' +
      '<div class="chips" id="heroChips"></div>' +
      '<p class="hint">Try it: tap the holes to cover them, or pick a note.</p>' +
      '</div></section>';

    // ---- song seals: one for each song, filled in as songs are learned
    var SEAL_HELP = 'Learn a song to press its seal. Learn the full song too and the seal turns gold.';
    html += '<section class="shelf" aria-label="Song seals"><div class="shelf-text"><p class="shelf-title">Song seals</p>' +
      '<p class="shelf-note" id="shelfNote" aria-live="polite">' + SEAL_HELP + '</p></div><ul class="seals">';
    S.SONGS.filter(function (x) { return x.kind === 'short'; }).forEach(function (sh) {
      var both = S.SONGS.filter(function (x) { return x.tune === sh.tune; });
      var tier = sealTier(sh.tune);
      var name = ART.sealName(sh.tune);
      var goTo = both.filter(function (x) { return unlocked(x.id) && !state.stars[x.id]; })[0] || (unlocked(sh.id) ? sh : null);
      var inner = sealOf(sh, tier) + '<span>' + name + '</span>';
      var says = name + ' seal, ' + ['not earned yet', 'earned', 'gold'][tier] + '. ' + sh.title + '.';
      html += '<li>' + (goTo
        ? '<a class="seal-slot" href="#s-' + goTo.id + '" aria-label="' + esc(says) + '">' + inner + '</a>'
        : '<button type="button" class="seal-slot is-locked" data-seal="' + sh.id + '" aria-label="' + esc(says) + '">' + inner + '</button>') + '</li>';
    });
    html += '</ul></section>';

    // ---- the map, and under it the lessons of the place that is picked
    var here = next ? stageOf(next) : L.STAGES[L.STAGES.length - 1];
    var sel = here.id;
    function stageState(st) {
      if (st.lessons.every(function (l) { return state.done[l.id]; })) return 'done';
      return st.lessons.some(lessonOpen) ? 'open' : 'locked';
    }
    function panel(st) {
      var kind = stageState(st);
      var h = '<div class="pp-head"><div class="medal" aria-hidden="true">' + icon(kind === 'done' ? 'check' : st.id) + '</div>' +
        '<div><h2>' + esc(st.title) + '</h2><p class="stage-line">' + esc(st.line) + '</p></div></div>';
      if (kind === 'locked') {
        // A place still ahead: one line, with what waits there.
        var prizes = [];
        st.lessons.forEach(function (l) {
          (l.unlocks || []).forEach(function (u) {
            prizes.push(u === 'compose' ? 'Your own song' : S.byId(u).title + (S.byId(u).kind === 'long' ? ' (full)' : ''));
          });
        });
        var before = L.ALL[L.ALL.indexOf(st.lessons[0]) - 1];
        return h + '<p class="stage-sum">' + icon('lock') + ' ' + st.lessons.length + (st.lessons.length === 1 ? ' lesson' : ' lessons') +
          (prizes.length ? '<span class="sep"></span>Unlocks ' + esc(prizes.join(', ')) : '') +
          '<span class="sep"></span>Finish \u201c' + esc(before.title) + '\u201d to get here</p>';
      }
      h += '<ol class="lessons">';
      st.lessons.forEach(function (l) {
        var open = lessonOpen(l), done = !!state.done[l.id];
        var isNext = next && next.id === l.id;
        var i = L.ALL.indexOf(l);
        var inner = '<span class="lc-state">' + (done ? icon('check') : open ? (i + 1) : icon('lock')) + '</span>' +
          '<span class="lc-text"><span class="lc-title">' + esc(l.title) + '</span>' +
          '<span class="lc-blurb need">' + esc(l.blurb) + '</span></span>' +
          (isNext ? '<span class="lc-go">' + (lessonsDone ? 'Next up' : 'Start here') + '</span>' : '');
        h += '<li>' + (open
          ? '<a class="lesson-card' + (done ? ' is-done' : '') + (isNext ? ' is-next' : '') + (fresh === l.id ? ' is-fresh' : '') +
            '" href="#l-' + l.id + '">' + inner + '</a>'
          : '<button type="button" class="lesson-card is-locked" data-need="' + esc(L.ALL[i - 1].title) + '">' + inner + '</button>');
        if (l.unlocks) {
          h += '<div class="rewards">';
          l.unlocks.forEach(function (u) { h += rewardChip(u); });
          h += '</div>';
        }
        h += '</li>';
      });
      return h + '</ol>';
    }
    function stageById(id) { return L.STAGES.filter(function (st) { return st.id === id; })[0]; }
    html += '<section class="atlas" aria-label="Quest map"><div class="map-card" id="map"></div>' +
      '<section class="place-panel" id="place"></section></section>';
    view.innerHTML = html;
    tellNeeds(view);

    var phone = window.matchMedia('(max-width: 760px)');
    function drawMap() {
      $('#map').innerHTML = ART.map(L.STAGES.map(function (st) {
        return { id: st.id, title: st.title, state: stageState(st), here: !!next && st.id === here.id, sel: st.id === sel };
      }), phone.matches);
    }
    function drawPanel() {
      var st = stageById(sel);
      var box = $('#place');
      box.className = 'place-panel is-' + stageState(st);
      box.innerHTML = panel(st);
    }
    function pick(e) {
      var g = e.target.closest && e.target.closest('[data-stage]');
      if (!g) return;
      if (e.type === 'keydown') {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
      }
      sel = g.getAttribute('data-stage');
      $$('.place').forEach(function (x) { x.setAttribute('aria-pressed', String(x === g)); });
      drawPanel();
    }
    $('#map').addEventListener('click', pick);
    $('#map').addEventListener('keydown', pick);
    if (phone.addEventListener) {
      phone.addEventListener('change', drawMap);
      leaving.push(function () { phone.removeEventListener('change', drawMap); });
    }
    drawMap();
    drawPanel();

    // a seal that is still locked says which song it belongs to and how to open it
    $$('[data-seal]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sg = S.byId(b.getAttribute('data-seal'));
        $('#shelfNote').textContent = 'The ' + ART.sealName(sg.tune) + ' seal belongs to ' + sg.title +
          '. Finish \u201c' + L.unlockerOf(sg.id).title + '\u201d to open that song.';
        $('#shelfNote').classList.add('is-told');
      });
    });

    // the playable ocarina
    var read = $('#heroRead');
    function say(closed) {
      var id = F.matchNote(closed);
      if (id) {
        read.innerHTML = 'That is <b>' + esc(noteName(id)) + '</b>';
        hear(id, 0.8);
      } else {
        read.textContent = 'Not a note yet. Keep going, or pick one below.';
      }
      $$('#heroChips button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-note') === id));
      });
    }
    var oc = liveOcarina($('#heroOc'), F.NOTES.A4.closed, say);
    $('#heroChips').innerHTML = ['D4', 'F4', 'A4', 'B4', 'D5', 'F5'].map(function (id) {
      return '<button type="button" class="chip" data-note="' + id + '" aria-pressed="' + (id === 'A4') + '">' +
        esc(cap(noteName(id))) + '</button>';
    }).join('');
    read.innerHTML = 'That is <b>A</b>';
    $('#heroChips').addEventListener('click', function (e) {
      var id = e.target.getAttribute('data-note');
      if (!id) return;
      oc.set(F.NOTES[id].closed);
      say(F.NOTES[id].closed);
    });
  }

  function rewardChip(u, big) {
    var open = unlocked(u);
    var need = L.unlockerOf(u);
    var cls = 'scroll-chip' + (big ? ' is-big' : '');
    if (u === 'compose') {
      return open
        ? '<a class="' + cls + '" href="#compose">' + icon('quill') + '<span>Your own song</span></a>'
        : '<button type="button" class="' + cls + ' is-locked" data-need="' + esc(need.title) + '">' + icon('lock') +
          '<span class="need">Your own song</span></button>';
    }
    var s = S.byId(u);
    var label = esc(s.title) + ' <small>' + (s.kind === 'short' ? 'short' : 'full') + '</small>';
    if (!open) {
      return '<button type="button" class="' + cls + ' is-locked" data-need="' + esc(need.title) + '">' + icon('lock') +
        '<span class="need">' + label + '</span></button>';
    }
    return '<a class="' + cls + (state.stars[u] ? ' is-starred' : '') + '" href="#s-' + u + '">' +
      icon(state.stars[u] ? 'star' : s.icon) + '<span>' + label + '</span>' +
      (!state.seen[u] && !state.stars[u] && !state.opts.openAll ? '<span class="new">New</span>' : '') + '</a>';
  }

  // ------------------------------------------------------------ the player
  /* Sheet music on a scroll, with a dock under it that always shows the note
     to play now (name, big fingering, the note after it) and the controls.
     On a song page the dock stays pinned to the bottom of the screen while
     the music scrolls behind it.
     o: from, to, mode ('lesson' | 'song'), onComplete(), onAdvance() */
  function mountPlayer(host, song, o) {
    o = o || {};
    var isSong = o.mode === 'song';
    var speed = isSong ? (state.speed[song.id] || (state.stars[song.id] ? 1 : 0.6)) : 1;
    var ctl = null, cur = 0, hold = 0, armed = true, wrong = 0, level = 0, stuck = 0, finished = false;
    var canListen = P.available();
    function sp(v, label) {
      return '<button type="button" data-speed="' + v + '" aria-pressed="' + (speed === v) + '">' + label + '</button>';
    }

    host.innerHTML =
      '<div class="scroll-card"><div class="staff-host" data-follow="' + (isSong ? '1' : '0') + '"></div>' +
      '<p class="key" aria-hidden="true"><span><i class="up"></i>high</span><span><i class="down"></i>low</span></p></div>' +
      '<div class="dock' + (isSong ? '' : ' is-static') + '">' +
      '<div class="dock-oc now-oc"></div>' +
      '<div class="dock-text"><p class="now-name"></p><p class="now-tip"></p><p class="heard" aria-live="polite"></p></div>' +
      '<button type="button" class="dock-next" data-a="next"><span>Next</span><span class="dn-oc"></span><span class="dn-name"></span></button>' +
      '<div class="dock-ctl">' +
      (isSong ? '<button type="button" class="btn primary" data-a="along">' + icon('play') + '<span>Play along</span></button>' : '') +
      '<button type="button" class="btn" data-a="listen">' + (isSong ? '' : icon('play')) + '<span>Hear it</span></button>' +
      '<button type="button" class="btn ghost icon-only" data-a="prev" aria-label="Previous note">' + icon('prev') + '</button>' +
      '<button type="button" class="btn ghost icon-only" data-a="next" aria-label="Next note">' + icon('next') + '</button>' +
      (isSong ? '<div class="seg" role="group" aria-label="Speed">' + sp(0.6, 'Slow') + sp(0.8, 'Medium') + sp(1, 'Full') + '</div>' : '') +
      (canListen ? '<button type="button" class="toggle mic" data-a="mic" aria-pressed="' + P.isOn() + '"><span>Listen<span class="wide-only"> to me</span></span></button>' : '') +
      '<details class="opts"><summary class="btn ghost">Options</summary><div class="opts-body">' +
      '<button type="button" class="toggle" data-a="letters" aria-pressed="' + state.opts.letters + '">Note names</button>' +
      '<button type="button" class="toggle" data-a="tabs" aria-pressed="' + state.opts.tabs + '">Fingering pictures</button>' +
      '<a class="linkish" href="#chart">See every note</a>' +
      (canListen ? '' : '<p class="hint">Play-along mode: listen, then play it yourself. On the website version the page can listen to your ocarina instead.</p>') +
      '<p class="hint keys">Keyboard: the space bar plays and stops. The arrow keys step from note to note.</p>' +
      '</div></details>' +
      (isSong ? '' : '<button type="button" class="btn primary push" data-a="played">I played it</button>') +
      '</div></div>';

    var staffHost = $('.staff-host', host);
    var dock = $('.dock', host);
    var heardEl = $('.heard', host);
    var listenBtn = $('.dock-ctl [data-a="listen"]', host);
    var alongBtn = $('[data-a="along"]', host);
    var nextCard = $('.dock-next', host);
    var playedBtn = $('[data-a="played"]', host);

    function heard(msg, cls) {
      heardEl.textContent = msg;
      heardEl.className = 'heard' + (cls ? ' ' + cls : '');
    }
    function show(i) {
      var p = ctl.play[i];
      if (!p) return;
      ctl.setCurrent(i);
      $('.now-oc', host).innerHTML = F.noteDiagram(p.pitch, { layout: state.opts.layout, thumbLabels: false });
      $('.now-name', host).textContent = cap(noteName(p.pitch));
      $('.now-tip', host).textContent = F.tip(p.pitch, state.opts.layout);
      var nx = ctl.play[i + 1];
      $('.dn-oc', host).innerHTML = nx ? F.noteDiagram(nx.pitch, { mini: true, layout: state.opts.layout }) : '';
      $('.dn-name', host).textContent = nx ? cap(noteName(nx.pitch)) : 'the end';
      nextCard.disabled = !nx;
    }
    function select(i, silent) {
      cur = Math.max(0, Math.min(ctl.play.length - 1, i));
      hold = 0; armed = true; wrong = 0; stuck = 0;
      show(cur);
      if (!silent) hear(ctl.play[cur].pitch, 0.7);
    }
    function fit() { host.style.setProperty('--dock-h', (isSong ? dock.offsetHeight : 0) + 'px'); }
    function draw() {
      ctl = ST.render(staffHost, song, {
        from: o.from, to: o.to, zoom: isSong ? 1.15 : 1.4, center: !isSong,
        onPick: function (i) { stopPlay(); select(i); }
      });
      $('.key', host).hidden = !staffHost.querySelector('.letter[data-reg]');
      select(cur, true);
      fit();
    }
    function reset() {
      finished = false;
      ctl.reset();
      select(0, true);
      heard(P.isOn() ? 'Listening. Play the red note.' : '');
    }
    function setBtn(b, playing, label) {
      if (!b) return;
      var ico = $('.ico', b);
      if (ico) ico.outerHTML = icon(playing ? 'stop' : 'play');
      $('span', b).textContent = playing ? 'Stop' : label;
    }
    function labels() {
      setBtn(listenBtn, false, 'Hear it');
      setBtn(alongBtn, false, 'Play along');
    }
    function stopPlay() {
      if (A.isPlaying()) { A.stop(); P.pause(false); labels(); heard(''); }
    }
    function start(along) {
      if (A.isPlaying()) { stopPlay(); select(0, true); return; }
      P.pause(true);
      setBtn(along ? alongBtn : listenBtn, true);
      A.playSeq(ctl.play, {
        bpm: song.bpm * speed,
        countIn: along ? song.time[0] : 0,
        clicks: along,
        totalBeats: ctl.totalBeats,
        onBeat: function (n) { heard('Get ready\u2026 ' + (song.time[0] + n + 1), 'count'); },
        onNote: function (i) { if (i === 0) heard(along ? 'Play!' : ''); show(i); },
        onEnd: function () {
          labels();
          heard('');
          setTimeout(function () { P.pause(false); }, 250);
          cur = 0; show(0);
        }
      });
    }
    function hit() {
      var was = ctl.play[cur].pitch;
      ctl.mark(cur, 'is-ok');
      dock.classList.remove('is-hit');
      void dock.offsetWidth;
      dock.classList.add('is-hit');
      hold = 0; wrong = 0; stuck = 0;
      if (cur === ctl.play.length - 1) {
        finished = true;
        heard('You played it!', 'good');
        if (o.onComplete) o.onComplete();
        return;
      }
      cur += 1;
      armed = ctl.play[cur].pitch !== was;
      show(cur);
      heard('Yes! Now ' + noteName(ctl.play[cur].pitch) + '.', 'good');
    }

    var off = P.onPitch(function (f) {
      if (!P.isOn() || A.isPlaying() || finished || !ctl) return;
      var target = ctl.play[cur];
      if (!target) return;
      if (!f) { hold = 0; wrong = 0; stuck = 0; armed = true; level = 0; return; }
      if (f.rms < level * 0.5) armed = true;
      level = Math.max(level * 0.97, f.rms);
      // how far the sound is from the note we want, in hundredths of a semitone
      var offBy = (f.midi - F.NOTES[target.pitch].midi) * 100;
      if (Math.abs(offBy) <= 45) {
        wrong = 0;
        if (armed) { if (++hold >= 4) hit(); }
        // same note again, but the sound never stopped: ask for a fresh start
        else if (++stuck === 40) heard('Stop the sound, then \u201ctu\u201d again for the next ' + noteName(target.pitch) + '.', 'warn');
        return;
      }
      hold = 0;
      if (Math.abs(offBy) > 110) armed = true;
      if (++wrong < 6) return;
      if (Math.abs(offBy) <= 110) {
        heard(offBy > 0 ? 'Nearly ' + noteName(target.pitch) + ', but a little too high. Blow more gently.'
          : 'Nearly ' + noteName(target.pitch) + ', but a little too low. Blow a bit faster.', 'warn');
      } else {
        heard('That sounds like ' + noteName(f.id) + '. Check your fingers for ' + noteName(target.pitch) + '.', 'warn');
      }
    });

    host.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !host.contains(b)) return;
      var a = b.getAttribute('data-a');
      if (b.hasAttribute('data-speed')) {
        speed = +b.getAttribute('data-speed');
        state.speed[song.id] = speed;
        save();
        $$('[data-speed]', host).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        stopPlay();
        return;
      }
      if (a === 'listen') start(false);
      else if (a === 'along') start(true);
      else if (a === 'prev') { stopPlay(); select(cur - 1); }
      else if (a === 'next') { stopPlay(); select(cur + 1); }
      else if (a === 'played') {
        stopPlay();
        if (o.onComplete) o.onComplete();
        if (o.onAdvance) o.onAdvance();
      } else if (a === 'letters' || a === 'tabs') {
        state.opts[a] = !state.opts[a];
        b.setAttribute('aria-pressed', String(state.opts[a]));
        save(); applyOpts(); fit();
      } else if (a === 'mic') {
        if (P.isOn()) {
          P.stop(); state.opts.listen = false; save();
          b.setAttribute('aria-pressed', 'false'); heard('');
        } else {
          heard('Asking for the microphone\u2026');
          P.start().then(function (ok) {
            state.opts.listen = ok; save();
            b.setAttribute('aria-pressed', String(ok));
            if (ok) reset();
            else heard('The microphone is blocked. Allow it in your browser, then try again.', 'warn');
          });
        }
      }
    });
    $('.opts', host).addEventListener('toggle', fit);

    function key(e) {
      if (isTyping(e)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stopPlay(); select(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stopPlay(); select(cur - 1); }
      else if (e.code === 'Space' && !onControl(e)) { e.preventDefault(); if (!e.repeat) start(isSong); }
    }
    document.addEventListener('keydown', key);

    var timer = null;
    var lastW = 0;
    function onResize() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (Math.abs(staffHost.clientWidth - lastW) > 8) { lastW = staffHost.clientWidth; draw(); }
        fit();
      }, 150);
    }
    window.addEventListener('resize', onResize);
    leaving.push(function () {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('keydown', key);
      off();
    });

    draw();
    lastW = staffHost.clientWidth;
    if (P.isOn()) heard('Listening. Play the red note.');
    if (playedBtn && P.isOn()) playedBtn.textContent = 'Skip the listening';
    return { reset: reset };
  }

  // ------------------------------------------------------------ lessons
  function lessonView(lesson) {
    var steps = lesson.steps;
    stepIndex = Math.max(0, Math.min(steps.length - 1, stepIndex));
    var step = steps[stepIndex];
    var stage = stageOf(lesson);
    var num = L.ALL.indexOf(lesson) + 1;
    var last = stepIndex === steps.length - 1;
    var needs = ['explore', 'layout', 'finger', 'name', 'steady', 'play', 'rhythm'].indexOf(step.type) >= 0;
    if (step.type === 'note' && P.isOn()) needs = true;
    var wasDone = !!state.done[lesson.id];
    document.title = lesson.title + ' \u00b7 Ocarina Quest';
    // come back to this step after a look at the note chart or a break
    state.at[lesson.id] = last ? 0 : stepIndex;
    save();

    view.innerHTML =
      '<article class="lesson">' +
      '<p class="crumb"><a class="back" href="#quest">' + icon('prev') + 'Quest map</a><span class="sep"></span>' +
      esc(stage.title) + '<span class="sep"></span>Lesson ' + num + ' of ' + L.ALL.length + '</p>' +
      '<h1>' + esc(lesson.title) + '</h1>' +
      '<div class="progress"><ol class="dots">' +
      steps.map(function (s, i) {
        var cls = i < stepIndex ? 'is-past' : i === stepIndex ? 'is-now' : '';
        var canGo = i !== stepIndex && (i < stepIndex || wasDone);
        return '<li class="' + cls + '">' + (canGo
          ? '<button type="button" data-step="' + i + '" aria-label="Go to step ' + (i + 1) + ': ' + esc(s.title) + '"><i></i></button>'
          : '<span><i></i></span>') + '</li>';
      }).join('') + '</ol><span class="step-count">Step ' + (stepIndex + 1) + ' of ' + steps.length + '</span></div>' +
      '<section class="step step-' + step.type + '"><h2>' + esc(step.title) + '</h2>' +
      '<div class="step-body">' + paras(step.body) + '</div><div class="step-work" id="work"></div></section>' +
      '<footer class="step-nav' + (needs ? '' : ' is-pinned') + '">' +
      '<button type="button" class="btn ghost" id="back"' + (stepIndex === 0 ? ' disabled' : '') + '>Back</button>' +
      '<p class="nav-note" id="navNote">' + (needs ? 'Do the step to go on, or <button type="button" class="linkish" id="skip">skip it</button>.' : '') + '</p>' +
      '<button type="button" class="btn ' + (step.type === 'reward' ? 'ghost' : 'primary') + '" id="next"' + (needs ? ' disabled' : '') + '>' +
      (last ? 'Back to the map' : 'Next') + '</button>' +
      '</footer></article>';

    var nextBtn = $('#next');
    function done() {
      nextBtn.disabled = false;
      nextBtn.classList.add('is-ready');
      $('#navNote').classList.add('is-done');
      nextBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function goStep(i) {
      stepIndex = i;
      render();
      window.scrollTo(0, 0);
    }
    function forward() {
      if (last) {
        finishLesson(lesson);
        justDone = lesson.id;
        landSel = '.lesson-card.is-next';
        go('quest');
      } else {
        goStep(stepIndex + 1);
      }
    }
    nextBtn.addEventListener('click', forward);
    $('#back').addEventListener('click', function () { goStep(stepIndex - 1); });
    if ($('#skip')) $('#skip').addEventListener('click', forward);
    $$('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () { goStep(+b.getAttribute('data-step')); });
    });
    function key(e) {
      if (e.key === 'Enter' && !isTyping(e) && !onControl(e) && !nextBtn.disabled) { e.preventDefault(); forward(); }
    }
    document.addEventListener('keydown', key);
    leaving.push(function () { document.removeEventListener('keydown', key); });

    STEP[step.type]($('#work'), step, done, lesson, forward);
  }

  function finishLesson(lesson) {
    if (!state.done[lesson.id]) { state.done[lesson.id] = true; }
    delete state.at[lesson.id];
    save();
  }

  function pseudo(step) {
    return { time: step.time, bpm: step.bpm, bars: step.bars };
  }

  var HELP = '<details class="help"><summary>Sounds wrong?</summary><ul>' +
    '<li><b>Squeaky or too high:</b> you are blowing too hard, or a hole is leaking. Press with flat finger pads.</li>' +
    '<li><b>Airy or weak:</b> keep the ocarina level and blow one steady stream, not a puff.</li>' +
    '<li><b>No sound:</b> check your lips seal around the mouthpiece, and that nothing covers the slot on its underside.</li>' +
    '</ul></details>';

  // What to change on the on-screen ocarina to make a note.
  function fingerHint(closed, id) {
    var want = F.NOTES[id].closed;
    var map = F.holeMap(state.opts.layout);
    var extra = closed.filter(function (h) { return want.indexOf(h) < 0; });
    var missing = want.filter(function (h) { return closed.indexOf(h) < 0; });
    if (extra.length) {
      var h = map[extra[0]];
      var who = h.sub ? 'That tiny hole' : 'The ' + h.label.toLowerCase().replace(/ \(.*\)/, '') + ' hole';
      return who + ' should be open. Tap it again.';
    }
    if (!closed.length) return '';
    return missing.length === 1 ? 'One more hole to cover.' : missing.length + ' more holes to cover.';
  }

  var STEP = {
    read: function (host, step) {
      if (step.note) {
        host.innerHTML = '<div class="oc-stage solo">' + F.noteDiagram(step.note, { layout: state.opts.layout }) + '</div>';
      } else if (step.art === 'level') {
        host.innerHTML = F.levelArt();
      } else if (step.art === 'hands') {
        host.innerHTML = '<div class="oc-stage hands-stage">' + ART.hands() + '</div>';
      } else if (step.row) {
        host.innerHTML = '<div class="note-row">' + step.row.map(function (id) {
          return '<button type="button" class="note-pill" data-note="' + id + '"><div class="mini-staff"></div><span>' +
            esc(cap(noteName(id))) + '</span></button>';
        }).join('') + '</div><p class="hint">Tap a note to hear it.</p>';
        $$('.note-pill', host).forEach(function (b) {
          ST.single($('.mini-staff', b), b.getAttribute('data-note'));
          b.addEventListener('click', function () { hear(b.getAttribute('data-note')); });
        });
      } else if (step.shapes) {
        host.innerHTML = '<div class="note-row">' + step.shapes.map(function (sh, i) {
          return '<button type="button" class="note-pill" data-i="' + i + '"><div class="mini-staff wide"></div><span>' +
            esc(sh.name) + '</span><small>' + esc(sh.sub) + '</small></button>';
        }).join('') + '</div><p class="hint">Tap a shape to hear how long it lasts. The clicks are the beat.</p>';
        $$('.note-pill', host).forEach(function (b) {
          var sh = step.shapes[+b.getAttribute('data-i')];
          ST.shape($('.mini-staff', b), sh.bar);
          b.addEventListener('click', function () {
            var p = S.parse({ bars: [sh.bar] });
            quiet(p.totalBeats * 750 + 300);
            A.playSeq(p.play, { bpm: 80, totalBeats: p.totalBeats, clicks: true });
          });
        });
      } else if (step.figure) {
        host.innerHTML = '<div class="scroll-card"><div class="staff-host rhythm-staff"></div></div>';
        ST.render($('.staff-host', host), step.figure, { zoom: 1.4, center: true, labels: 'count' });
      }
    },

    explore: function (host, step, done) {
      host.innerHTML = '<div class="oc-stage solo" id="exOc"></div>' +
        '<p class="readout" id="exRead" aria-live="polite">Tap a hole.</p>' +
        '<p class="readout" id="exCount">0 of 10 big holes found</p>';
      var seen = {};
      liveOcarina($('#exOc', host), [], function (closed, id) {
        var map = F.holeMap(state.opts.layout);
        seen[id] = true;
        $('#exRead', host).innerHTML = '<b>' + esc(map[id].label) + '</b>';
        var n = F.MAIN.filter(function (h) { return seen[h]; }).length;
        $('#exCount', host).textContent = n === 10 ? 'All 10 big holes found.' : n + ' of 10 big holes found';
        if (n === 10) { $('#exCount', host).className = 'readout good'; done(); }
      }, true);
    },

    layout: function (host, step, done) {
      function card(kind, label) {
        return '<button type="button" class="pick" data-layout="' + kind + '" aria-pressed="false">' +
          F.diagram([], { layout: kind, thumbLabels: false }) + '<span>' + label + '</span></button>';
      }
      host.innerHTML = '<div class="picks">' + card('both', 'One beside each hand') + card('right', 'Both beside the right hand') +
        '</div><p class="hint">Not sure? Choose the first one. Most ocarinas are made that way, and you can change it later in Setup.</p>';
      $$('.pick', host).forEach(function (b) {
        b.addEventListener('click', function () {
          state.opts.layout = b.getAttribute('data-layout');
          save();
          $$('.pick', host).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          done();
        });
      });
    },

    note: function (host, step, done) {
      var id = step.note;
      host.innerHTML = '<div class="note-card">' +
        '<div class="oc-stage">' + F.noteDiagram(id, { layout: state.opts.layout }) + '</div>' +
        '<div class="note-side"><div class="scroll-card small"><div class="mini-staff"></div></div>' +
        '<p class="now-name">' + esc(cap(noteName(id))) + '</p>' +
        '<p class="now-tip">' + esc(F.tip(id, state.opts.layout)) + '</p>' +
        '<button type="button" class="btn" id="hearNote">' + icon('play') + '<span>Hear it</span></button>' +
        '<p class="heard" aria-live="polite"></p></div></div>' + HELP;
      ST.single($('.mini-staff', host), id);
      $('#hearNote', host).addEventListener('click', function () { hear(id, 1.2); });
      var heardEl = $('.heard', host);
      if (!P.isOn()) {
        heardEl.textContent = 'Listen, then play it on your ocarina.';
        return;
      }
      heardEl.textContent = 'Listening. Play ' + noteName(id) + '.';
      var hold = 0, got = false;
      leaving.push(P.onPitch(function (f) {
        if (got || !f) { hold = 0; return; }
        var offBy = (f.midi - F.NOTES[id].midi) * 100;
        if (Math.abs(offBy) <= 45) {
          if (++hold >= 6) {
            got = true;
            heardEl.textContent = 'That is ' + noteName(id) + '. Well done!';
            heardEl.className = 'heard good count';
            chime(['F4', 'A4', 'D5']);
            done();
          }
        } else {
          hold = 0;
          heardEl.className = 'heard warn';
          heardEl.textContent = Math.abs(offBy) <= 110
            ? (offBy > 0 ? 'A little too high. Blow more gently.' : 'A little too low. Blow a bit faster.')
            : 'That sounds like ' + noteName(f.id) + '. Check your fingers.';
        }
      }));
    },

    finger: function (host, step, done) {
      var id = step.note;
      host.innerHTML = '<div class="oc-stage solo" id="fqOc"></div>' +
        '<p class="readout" id="fqRead" aria-live="polite">Make <b>' + esc(noteName(id)) + '</b>.</p>' +
        '<div class="row" style="justify-content:center"><button type="button" class="btn ghost small" id="fqShow">Show me</button></div>';
      var solved = false;
      var oc = liveOcarina($('#fqOc', host), [], check);
      function check(closed) {
        var made = F.matchNote(closed);
        var read = $('#fqRead', host);
        if (made === id) {
          read.innerHTML = 'That is <b>' + esc(noteName(id)) + '</b>. Nicely done.';
          read.className = 'readout good';
          hear(id, 0.9);
          $('#fqShow', host).hidden = true;
          if (!solved) { solved = true; done(); }
          return;
        }
        var hint = fingerHint(closed, id);
        read.className = 'readout';
        read.innerHTML = (made ? 'That makes ' + esc(noteName(made)) + '. ' : '') +
          (hint ? esc(hint) : 'Make <b>' + esc(noteName(id)) + '</b>.');
      }
      $('#fqShow', host).addEventListener('click', function () {
        oc.set(F.NOTES[id].closed);
        check(F.NOTES[id].closed);
      });
    },

    name: function (host, step, done) {
      var letters = [];
      step.notes.forEach(function (id) { if (letters.indexOf(id[0]) < 0) letters.push(id[0]); });
      letters.sort();
      var asked = 0, current = null;
      host.innerHTML = '<div class="quiz"><p class="quiz-count" id="qCount"></p>' +
        '<div class="scroll-card small"><div class="mini-staff big" id="qStaff"></div></div>' +
        '<div class="answers">' + letters.map(function (l) {
          return '<button type="button" class="btn answer" data-l="' + l + '">' + l + '</button>';
        }).join('') + '</div><p class="readout" id="qRead" aria-live="polite"></p>' +
        '<details class="help peek" id="qPeek"><summary>Peek at the notes</summary><div class="note-row">' +
        step.notes.map(function (id) {
          return '<span class="note-pill"><span class="mini-staff" data-note="' + id + '"></span><span>' + id[0] + '</span></span>';
        }).join('') + '</div></details></div>';
      $$('#qPeek .mini-staff', host).forEach(function (el) { ST.single(el, el.getAttribute('data-note')); });
      function ask() {
        var pick;
        do { pick = step.notes[Math.floor(Math.random() * step.notes.length)]; } while (pick === current && step.notes.length > 1);
        current = pick;
        ST.single($('#qStaff', host), current);
        $$('.answer', host).forEach(function (b) { b.classList.remove('is-wrong', 'is-right'); b.disabled = false; });
        $('#qCount', host).textContent = 'Note ' + (asked + 1) + ' of ' + step.count;
        $('#qRead', host).textContent = '';
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('.answer');
        if (!b || asked >= step.count) return;
        var read = $('#qRead', host);
        if (b.getAttribute('data-l') === current[0]) {
          hear(current, 0.6);
          asked += 1;
          b.classList.add('is-right');
          read.className = 'readout good';
          if (asked >= step.count) {
            read.textContent = 'All ' + step.count + ' right. You can read these notes.';
            $$('.answer', host).forEach(function (x) { x.disabled = true; });
            done();
          } else {
            read.textContent = 'Yes, ' + current[0] + '.';
            setTimeout(ask, 700);
          }
        } else {
          b.classList.add('is-wrong');
          b.disabled = true;
          read.className = 'readout';
          read.textContent = 'Not ' + b.getAttribute('data-l') + '. Find where it sits in the notes below.';
          $('#qPeek', host).open = true;
        }
      });
      ask();
    },

    steady: function (host, step, done) {
      var id = step.note;
      host.innerHTML = '<div class="note-card"><div class="oc-stage">' + F.noteDiagram(id, { layout: state.opts.layout }) + '</div>' +
        '<div class="note-side"><button type="button" class="btn" id="hearNote">' + icon('play') + '<span>Hear three counts</span></button>' +
        '<div class="meter" role="progressbar" aria-label="How long you have held the note" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><i></i></div>' +
        '<p class="heard" aria-live="polite"></p>' +
        '<button type="button" class="btn primary" id="held">I held it steady</button></div></div>' + HELP;
      $('#hearNote', host).addEventListener('click', function () { hear(id, 2.6); });
      $('#held', host).addEventListener('click', function () { done(); $('#held', host).disabled = true; });
      var bar = $('.meter i', host), heardEl = $('.heard', host), meter = $('.meter', host);
      if (!P.isOn()) { meter.hidden = true; heardEl.textContent = 'Count slowly: one, two, three.'; return; }
      $('#held', host).hidden = true;
      heardEl.textContent = 'Listening. Hold ' + noteName(id) + ' until the bar is full.';
      var since = 0, won = false;
      leaving.push(P.onPitch(function (f) {
        if (won) return;
        var now = Date.now();
        if (f && Math.abs((f.midi - F.NOTES[id].midi) * 100) <= 50) {
          if (!since) since = now;
          var secs = (now - since) / 1000;
          bar.style.width = Math.min(100, (secs / 3) * 100) + '%';
          meter.setAttribute('aria-valuenow', Math.min(3, secs).toFixed(1));
          if (secs >= 3) { won = true; heardEl.textContent = 'Three steady counts. Lovely.'; heardEl.className = 'heard good'; done(); }
        } else {
          since = 0;
          bar.style.width = '0%';
        }
      }));
    },

    play: function (host, step, done, lesson, forward) {
      mountPlayer(host, pseudo(step), { mode: 'lesson', onComplete: done, onAdvance: forward });
    },

    /* One control: the round pad. Press it to start, watch it count you in,
       then tap it once for every note. */
    rhythm: function (host, step, done) {
      var song = pseudo(step);
      var beats = song.time[0];
      host.innerHTML = '<div class="scroll-card"><div class="staff-host rhythm-staff"></div></div>' +
        '<div class="rhythm">' +
        '<button type="button" class="btn ghost small" id="rhHear">' + icon('play') + '<span>Hear it first</span></button>' +
        '<button type="button" class="pad" id="rhPad"><span class="pad-big" id="rhBig">Start</span>' +
        '<small id="rhSmall"></small></button>' +
        '<p class="readout" id="rhRead" aria-live="polite"></p></div>';
      var ctl = ST.render($('.staff-host', host), song, { zoom: 1.4, center: true, labels: 'count' });
      var read = $('#rhRead', host), pad = $('#rhPad', host), big = $('#rhBig', host), small = $('#rhSmall', host);
      var taps = [], run = null, tries = 0, mode = 'idle', pulses = [];
      var IDLE = beats + ' clicks to get ready, then tap each note';

      function face(m, text, sub) {
        mode = m;
        pad.className = 'pad is-' + m;
        big.textContent = text;
        small.textContent = sub || '';
      }
      function pulse() {
        pad.classList.remove('is-beat');
        void pad.offsetWidth;
        pad.classList.add('is-beat');
      }
      function clearPulses() { pulses.forEach(clearTimeout); pulses = []; }
      function begin(record) {
        A.stop();
        clearPulses();
        ctl.reset();
        taps = [];
        run = null;
        read.textContent = '';
        read.className = 'readout';
        face('count', '\u2026', record ? 'get ready' : 'listen');
        A.playSeq(ctl.play, {
          bpm: song.bpm, countIn: beats, clicks: true, silent: record, totalBeats: ctl.totalBeats,
          onStart: function (info) {
            run = info;
            // flash the pad on every beat, so the beat can be seen as well as heard
            for (var i = 0; i < ctl.totalBeats; i++) {
              pulses.push(setTimeout(pulse, Math.max(0, (info.t0 + i * info.beat - A.now()) * 1000)));
            }
          },
          onBeat: function (n) { big.textContent = String(beats + n + 1); pulse(); },
          onNote: function (i) {
            if (i === 0) face(record ? 'tap' : 'listen', record ? 'Tap!' : 'Listen', record ? '' : 'watch the notes');
            if (!record) ctl.setCurrent(i);
          },
          onEnd: function () {
            clearPulses();
            if (record) judge();
            else { ctl.reset(); face('idle', 'Start', IDLE); read.textContent = 'Your turn. Press Start.'; }
          }
        });
      }
      function judge() {
        tries += 1;
        if (!run) { face('idle', 'Start', IDLE); return; }
        var tol = Math.max(0.17, run.beat * 0.34);
        // taps during the count-in do not count for or against
        var mine = taps.filter(function (t) { return t >= run.t0 - tol; });
        var used = {}, ok = 0;
        ctl.play.forEach(function (p, i) {
          var want = run.t0 + p.start * run.beat;
          var best = -1, bd = tol;
          mine.forEach(function (t, k) {
            var d = Math.abs(t - want);
            if (!used[k] && d <= bd) { bd = d; best = k; }
          });
          if (best >= 0) { used[best] = true; ok += 1; ctl.mark(i, 'is-ok'); }
        });
        var total = ctl.play.length;
        var slack = total >= 5 ? 1 : 0;
        if (ok >= total - slack && mine.length <= total + 1) {
          read.textContent = 'In time! ' + ok + ' of ' + total + ' taps landed on the beat.';
          read.className = 'readout good';
          face('idle', 'Again', 'for fun');
          done();
          return;
        }
        read.textContent = (mine.length === 0 ? 'No taps yet. Wait for \u201cTap!\u201d, then tap once for each note.'
          : mine.length > total + 1 ? 'You tapped ' + mine.length + ' times. This rhythm has ' + total + ' notes, so it needs ' + total + ' taps.'
            : ok + ' of ' + total + ' taps landed in time. Count out loud and have another go.') +
          (tries >= 2 ? ' You can also skip this one.' : '');
        face('idle', 'Try again', IDLE);
      }
      function press() {
        if (mode === 'idle') { begin(true); return; }
        if (mode === 'count' || mode === 'tap') {
          taps.push(A.now());
          A.blip();
          pad.classList.remove('is-hit');
          void pad.offsetWidth;
          pad.classList.add('is-hit');
        }
      }
      pad.addEventListener('pointerdown', function (e) { e.preventDefault(); press(); });
      pad.addEventListener('click', function (e) { if (e.detail === 0 && mode === 'idle') press(); });
      function key(e) {
        if (e.code !== 'Space' || isTyping(e) || (mode !== 'tap' && mode !== 'count')) return;
        e.preventDefault();
        if (!e.repeat) press();
      }
      document.addEventListener('keydown', key);
      leaving.push(function () { document.removeEventListener('keydown', key); clearPulses(); });
      $('#rhHear', host).addEventListener('click', function () { begin(false); });
      face('idle', 'Start', IDLE);
      small.insertAdjacentHTML('afterend', '<small class="keys">or use the space bar</small>');
    },

    /* The end of every lesson: what you can do now, what it opened, and
       where to go next. */
    reward: function (host, step, done, lesson) {
      finishLesson(lesson);
      var unlocks = lesson.unlocks || [];
      var nxt = nextLesson();
      var html = '<p class="can">' + esc(lesson.can) +
        (unlocks.length ? ' <b>' + (unlocks.length === 1 ? 'A new scroll is yours.' : 'Two new scrolls are yours.') + '</b>' : '') + '</p>';
      if (unlocks.length) {
        html += '<div class="unfurl">';
        unlocks.forEach(function (u, i) {
          var btn = '<span class="btn ' + (i === 0 ? 'primary' : 'ink') + '">';
          if (u === 'compose') {
            html += '<a class="scroll-big" href="#compose">' + icon('quill') +
              '<span class="sb-title">Your own song</span><span class="sb-sub">Eight notes, any way you like</span>' +
              btn + 'Write it</span></a>';
            return;
          }
          var s = S.byId(u);
          html += '<a class="scroll-big" href="#s-' + u + '">' + pic(s.tune) +
            '<span class="sb-title">' + esc(s.title) + '</span>' +
            '<span class="sb-sub">' + (s.kind === 'short' ? 'Short version' : 'Full song') + '</span>' +
            btn + 'Play it now</span></a>';
        });
        html += '</div>';
      }
      if (nxt) {
        html += '<div class="row"><a class="btn ' + (unlocks.length ? 'ghost' : 'primary') + '" href="#l-' + nxt.id + '">Next lesson: ' +
          esc(nxt.title) + '</a></div>';
      }
      host.innerHTML = html;
      chime(unlocks.length ? ['D4', 'F4', 'A4', 'D5'] : ['F4', 'A4', 'D5']);
    }
  };

  // ------------------------------------------------------------ songbook
  function songbookView() {
    document.title = 'Songbook \u00b7 Ocarina Quest';
    function version(s) {
      var name = '<span class="v-name">' + (s.kind === 'short' ? 'Short version' : 'Full song') + '</span>';
      var sub = '<span class="v-sub need">' + pips(s.level) + '</span>';
      if (!unlocked(s.id)) {
        return '<button type="button" class="version is-locked" data-need="' + esc(L.unlockerOf(s.id).title) + '">' +
          icon('lock') + name + sub + '</button>';
      }
      return '<a class="version" href="#s-' + s.id + '">' + icon('play') + name + sub +
        (state.stars[s.id] ? '<span class="v-star">' + icon('star') + 'Learned</span>' : '') + '</a>';
    }
    var rows = S.SONGS.filter(function (s) { return s.kind === 'short'; }).map(function (s) {
      var full = S.SONGS.filter(function (x) { return x.tune === s.tune && x.kind === 'long'; })[0];
      var tier = sealTier(s.tune);
      return '<li class="song-row"><div class="sr-head">' + pic(s.tune) +
        '<div class="sr-main"><h2 class="sr-title">' + esc(s.title) + '</h2>' +
        '<button type="button" class="btn ink small" data-hear="' + s.id + '">' + icon('play') + '<span>Hear it</span></button></div>' +
        '<span class="sr-seal" role="img" aria-label="' + ART.sealName(s.tune) + ' seal: ' + ['not earned yet', 'earned', 'gold'][tier] + '">' + sealOf(s) + '</span></div>' +
        '<div class="versions">' + version(s) + (full ? version(full) : '') + '</div></li>';
    });
    view.innerHTML = '<article class="page"><h1>Songbook</h1>' +
      '<p class="lede">Six songs. Each has a short version, the notes you play in the game, and a full version with the whole tune. Finish lessons on the quest map to open them.</p>' +
      '<ul class="song-list">' + rows.join('') + '</ul>' +
      '<p class="hint wide"><a href="#pictures">Choose the picture for each song</a></p></article>';
    tellNeeds(view);

    // any song can be heard, locked or not: knowing the prize is half the fun
    var playingBtn = null;
    function setHear(b, on) {
      $('.ico', b).outerHTML = icon(on ? 'stop' : 'play');
      $('span', b).textContent = on ? 'Stop' : 'Hear it';
    }
    $$('[data-hear]').forEach(function (b) {
      b.addEventListener('click', function () {
        var was = playingBtn;
        if (was) { A.stop(); P.pause(false); setHear(was, false); playingBtn = null; }
        if (was === b) return;
        // play the whole tune, not the few notes of the short version
        var short = S.byId(b.getAttribute('data-hear'));
        var s = S.SONGS.filter(function (x) { return x.tune === short.tune && x.kind === 'long'; })[0] || short;
        var parsed = S.parse(s);
        playingBtn = b;
        setHear(b, true);
        P.pause(true);
        A.playSeq(parsed.play, {
          bpm: s.bpm, totalBeats: parsed.totalBeats,
          onEnd: function () { setHear(b, false); playingBtn = null; P.pause(false); }
        });
      });
    });
  }

  /* Three pictures for each song. Tap one and it is used everywhere that
     song appears. */
  function picturesView() {
    document.title = 'Song pictures \u00b7 Ocarina Quest';
    var html = '<article class="page"><p class="crumb"><a class="back" href="#songbook">' + icon('prev') + 'Songbook</a></p>' +
      '<h1>Song pictures</h1><p class="lede">Pick the picture you like best for each song. It shows on the songbook, on the song\u2019s page and on the scroll you win.</p>' +
      '<ul class="pick-list">';
    S.SONGS.filter(function (x) { return x.kind === 'short'; }).forEach(function (sg) {
      var now = state.pics[sg.tune] || 0;
      html += '<li class="pick-row"><h2 class="sr-title" id="pk-' + sg.tune + '">' + esc(sg.title) + '</h2>' +
        '<div class="pick-opts" role="group" aria-labelledby="pk-' + sg.tune + '">' +
        ART.songOptions(sg.tune).map(function (label, k) {
          return '<button type="button" class="pick" data-tune="' + sg.tune + '" data-k="' + k + '" aria-pressed="' + (k === now) + '">' +
            ART.song(sg.tune, k) + '<span>' + esc(label) + '</span></button>';
        }).join('') + '</div></li>';
    });
    view.innerHTML = html + '</ul></article>';
    $$('.pick').forEach(function (b) {
      b.addEventListener('click', function () {
        var tune = b.getAttribute('data-tune');
        state.pics[tune] = +b.getAttribute('data-k');
        save();
        $$('.pick[data-tune="' + tune + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  }

  function songView(song) {
    var other = S.SONGS.filter(function (s) { return s.tune === song.tune && s.id !== song.id; })[0];
    var phrase = -1;
    document.title = song.title + ' \u00b7 Ocarina Quest';
    if (!state.seen[song.id]) { state.seen[song.id] = true; save(); }
    view.innerHTML = '<article class="song">' +
      '<p class="crumb"><a class="back" href="#songbook">' + icon('prev') + 'Songbook</a></p>' +
      '<header class="song-head"><span class="song-pic">' + pic(song.tune) + '</span><div class="song-head-text">' +
      '<h1>' + esc(song.title) + '</h1>' +
      '<p class="meta">' + (song.kind === 'short' ? 'Short version' : 'Full song') + '<span class="sep"></span>' + pips(song.level) + '</p></div></header>' +
      '<p class="lede">' + esc(song.about) + '</p>' +
      (song.fit ? '<p class="fit"><b>Changed to fit your ocarina.</b> ' + esc(song.fit) + '</p>' : '') +
      (song.phrases ? '<div class="row phrase-row"><span class="row-label" id="ph">Practice</span><div class="seg" role="group" aria-labelledby="ph">' +
        '<button type="button" data-ph="-1" aria-pressed="true">Whole song</button>' +
        song.phrases.map(function (p, i) {
          return '<button type="button" data-ph="' + i + '" aria-pressed="false">' + esc(p.name) + '</button>';
        }).join('') + '</div></div>' : '') +
      '<div id="player"></div>' +
      '<footer class="song-foot">' +
      '<button type="button" class="btn star" id="star" aria-pressed="' + !!state.stars[song.id] + '">' + icon('star') +
      '<span>' + (state.stars[song.id] ? 'Learned' : 'I can play this') + '</span></button>' +
      (other && unlocked(other.id) ? '<a class="btn ghost" href="#s-' + other.id + '">' +
        (other.kind === 'long' ? 'Go to the full song' : 'Go to the short version') + '</a>' : '') +
      '<div class="learned" id="learned" aria-live="polite" hidden></div>' +
      '</footer></article>';

    function setStar(on) {
      state.stars[song.id] = on;
      save();
      var b = $('#star');
      b.setAttribute('aria-pressed', String(on));
      $('span', b).textContent = on ? 'Learned' : 'I can play this';
      var box = $('#learned');
      box.hidden = !on;
      if (!on) return;
      // the moment the whole page is for: say so, and point at what comes next
      var nxt = nextLesson();
      var then = other && unlocked(other.id) && !state.stars[other.id]
        ? '<a class="btn primary" href="#s-' + other.id + '">Now the ' + (other.kind === 'long' ? 'full song' : 'short version') + '</a>'
        : nxt ? '<a class="btn primary" href="#l-' + nxt.id + '">Next lesson: ' + esc(nxt.title) + '</a>'
          : '<a class="btn primary" href="#songbook">Back to the songbook</a>';
      var tier = sealTier(song.tune);
      box.innerHTML = sealOf(song, tier) + '<span>You can play ' + esc(song.title) + '. ' +
        (tier > 1 ? 'Your ' + ART.sealName(song.tune) + ' seal turns gold.' : 'The ' + ART.sealName(song.tune) + ' seal is yours.') + '</span>' + then;
      chime(['D4', 'F4', 'A4', 'D5']);
      box.scrollIntoView({ block: 'nearest' });
    }
    function mount() {
      var p = phrase >= 0 ? song.phrases[phrase] : null;
      // A fresh host each time, so the old player's listeners are gone.
      leave();
      var old = $('#player');
      var fresh = old.cloneNode(false);
      old.parentNode.replaceChild(fresh, old);
      mountPlayer(fresh, song, {
        mode: 'song', from: p ? p.from : null, to: p ? p.to : null,
        onComplete: function () { if (phrase < 0 && !state.stars[song.id]) setStar(true); }
      });
    }
    $('#star').addEventListener('click', function () { setStar(!state.stars[song.id]); });
    $$('[data-ph]').forEach(function (b) {
      b.addEventListener('click', function () {
        phrase = +b.getAttribute('data-ph');
        $$('[data-ph]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        mount();
      });
    });
    mount();
  }

  // ------------------------------------------------------------ note chart
  function chartView() {
    var can = P.available();
    document.title = 'Note chart \u00b7 Ocarina Quest';
    view.innerHTML = '<article class="page"><h1>Note chart</h1>' +
      '<p class="lede">Every note on a twelve-hole ocarina, from lowest to highest. Tap a note to hear it.</p>' +
      '<section class="tuner" id="tuner">' +
      (can ? '<div class="tuner-head"><h2>Tuner</h2><button type="button" class="toggle mic" id="tunerMic" aria-pressed="' + P.isOn() + '">Listen to me</button></div>' +
        '<div class="tuner-body"><div class="oc-stage" id="tunerOc"></div><div><p class="tuner-note" id="tunerNote">\u2014</p>' +
        '<div class="needle is-idle" id="needleBox" aria-hidden="true"><i id="needle"></i></div><p class="heard" id="tunerSay" aria-live="polite">' +
        (P.isOn() ? 'Play any note.' : 'Press \u201cListen to me\u201d, then play any note.') + '</p></div></div>'
        : '<p class="hint">The tuner listens through the microphone, which only works on the website version of this page.</p>') +
      '</section>' +
      '<ul class="chart-grid">' + F.ORDER.map(function (id) {
        return '<li><button type="button" class="chart-card" data-note="' + id + '">' +
          '<span class="cc-name">' + esc(cap(noteName(id))) + '</span>' +
          '<span class="scroll-card small"><span class="mini-staff"></span></span>' +
          F.noteDiagram(id, { layout: state.opts.layout, thumbLabels: false }) +
          '<span class="cc-tip">' + esc(F.tip(id, state.opts.layout)) + '</span></button></li>';
      }).join('') + '</ul>' +
      '<p class="hint wide">Sharps and flats (the notes in between) use half-covered holes, and the fingerings differ from maker to maker. ' +
      'Use the chart that came with your ocarina for those. None of the songs here need them.</p></article>';

    $$('.chart-card').forEach(function (b) {
      ST.single($('.mini-staff', b), b.getAttribute('data-note'));
      b.addEventListener('click', function () { hear(b.getAttribute('data-note'), 1); });
    });
    if (!can) return;

    var mic = $('#tunerMic'), noteEl = $('#tunerNote'), say = $('#tunerSay'), needle = $('#needle');
    $('#tunerOc').innerHTML = F.diagram([], { layout: state.opts.layout, thumbLabels: false });
    mic.addEventListener('click', function () {
      if (P.isOn()) {
        P.stop(); state.opts.listen = false; save(); mic.setAttribute('aria-pressed', 'false');
        say.textContent = 'Listening is off.';
        $('#needleBox').classList.add('is-idle');
        return;
      }
      P.start().then(function (ok) {
        state.opts.listen = ok; save();
        mic.setAttribute('aria-pressed', String(ok));
        say.textContent = ok ? 'Play any note.' : 'The microphone is blocked. Allow it in your browser, then try again.';
      });
    });
    var shown = null;
    leaving.push(P.onPitch(function (f) {
      if (!f) return;
      $('#needleBox').classList.remove('is-idle');
      if (shown !== f.id) {
        shown = f.id;
        noteEl.textContent = cap(noteName(f.id));
        $('#tunerOc').innerHTML = F.noteDiagram(f.id, { layout: state.opts.layout, thumbLabels: false });
      }
      var c = Math.max(-50, Math.min(50, f.cents));
      needle.style.left = (50 + c) + '%';
      say.textContent = Math.abs(f.cents) <= 15 ? 'In tune.' : f.cents > 0 ? 'A little high. Blow more gently.' : 'A little low. Blow a bit faster.';
      say.className = 'heard' + (Math.abs(f.cents) <= 15 ? ' good' : '');
    }));
  }

  // ------------------------------------------------------------ your own song
  function composeView() {
    document.title = 'Your own song \u00b7 Ocarina Quest';
    if (!unlocked('compose')) {
      var l = L.unlockerOf('compose');
      view.innerHTML = '<article class="page"><h1>Your own song</h1>' +
        '<p class="lede">This page opens when you finish the last lesson, \u201c' + esc(l.title) + '\u201d. By then you will know every note.</p>' +
        '<a class="btn primary" href="#quest">Back to the quest</a></article>';
      return;
    }
    var len = 'q';
    var MAX = 8;
    var undoClear = null;   // the tune as it was before Clear, so Undo can bring it back
    view.innerHTML = '<article class="page"><h1>Your own song</h1>' +
      '<p class="lede">Make up a tune of up to eight notes. Pick how long each note lasts, then tap a note to add it.</p>' +
      '<div class="scroll-card"><div class="staff-host" id="tuneStaff"></div><p class="hint" id="tuneEmpty">Your tune is empty. Tap a note below.</p></div>' +
      '<div class="row"><span class="row-label" id="ln">How long</span><div class="seg" role="group" aria-labelledby="ln">' +
      '<button type="button" data-len="8" aria-pressed="false">Eighth note (quick)</button>' +
      '<button type="button" data-len="q" aria-pressed="true">Quarter note (1 beat)</button>' +
      '<button type="button" data-len="h" aria-pressed="false">Half note (2 beats)</button></div></div>' +
      '<div class="palette">' + F.ORDER.map(function (id) {
        return '<button type="button" class="chip" data-add="' + id + '">' + esc(cap(noteName(id))) + '</button>';
      }).join('') + '</div>' +
      '<p class="hint" id="tuneSay" aria-live="polite"></p>' +
      '<div class="row"><button type="button" class="btn primary" id="tunePlay">' + icon('play') + '<span>Play my song</span></button>' +
      '<button type="button" class="btn ghost" id="tuneUndo">Undo</button>' +
      '<button type="button" class="btn ghost" id="tuneClear">Clear</button></div>' +
      '<div class="tune-tiles" id="tuneTabs" aria-label="Fingering for each note of your song"></div></article>';

    var ctl = null;
    function draw() {
      var has = state.tune.length > 0;
      var full = state.tune.length >= MAX;
      $('#tuneEmpty').hidden = has;
      $('#tuneStaff').hidden = !has;
      $('#tunePlay').disabled = !has;
      $('#tuneClear').disabled = !has;
      $('#tuneUndo').disabled = !has && !undoClear;
      $$('[data-add]').forEach(function (b) { b.disabled = full; });
      $('#tuneSay').textContent = full ? 'Your tune is full at eight notes. Undo to change it.' : '';
      $('#tuneTabs').innerHTML = state.tune.map(function (n) {
        return '<span class="tile">' + F.noteDiagram(n.p, { mini: true, layout: state.opts.layout }) + '<span>' + esc(cap(noteName(n.p))) + '</span></span>';
      }).join('');
      if (!has) { ctl = null; return; }
      var bar = state.tune.map(function (n) { return n.p + '/' + n.d; }).join(' ');
      ctl = ST.render($('#tuneStaff'), { time: null, bars: [bar] }, { zoom: 1.25 });
    }
    view.addEventListener('click', onClick);
    leaving.push(function () { view.removeEventListener('click', onClick); });
    function onClick(e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-len')) {
        len = b.getAttribute('data-len');
        $$('[data-len]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      } else if (b.hasAttribute('data-add')) {
        if (state.tune.length >= MAX) return;
        var id = b.getAttribute('data-add');
        hear(id, 0.5);
        undoClear = null;
        state.tune.push({ p: id, d: len });
        save(); draw();
      } else if (b.id === 'tuneUndo') {
        if (undoClear) { state.tune = undoClear; undoClear = null; } else state.tune.pop();
        save(); draw();
      } else if (b.id === 'tuneClear') {
        undoClear = state.tune;
        state.tune = [];
        save(); draw();
        $('#tuneSay').textContent = 'Cleared. Press Undo to bring it back.';
      } else if (b.id === 'tunePlay' && ctl) {
        A.playSeq(ctl.play, { bpm: 100, totalBeats: ctl.totalBeats, onNote: function (i) { ctl.setCurrent(i); }, onEnd: function () { ctl.reset(); } });
      }
    }
    draw();
  }

  // ------------------------------------------------------------ setup
  function setupView() {
    var can = P.available();
    document.title = 'Setup \u00b7 Ocarina Quest';
    function sw(key, label, help) {
      return '<div class="setting"><div><p class="set-label">' + label + '</p><p class="hint">' + help + '</p></div>' +
        '<button type="button" class="switch" role="switch" data-opt="' + key + '" aria-checked="' + !!state.opts[key] + '" aria-label="' + esc(label) + '"><i></i></button></div>';
    }
    view.innerHTML = '<article class="page narrow"><h1>Setup</h1>' +
      '<section class="grownups"><h2>For grown-ups</h2><ul>' +
      '<li>Turn the sound on. The page plays every note and song so your player can copy them.</li>' +
      '<li>A lesson takes five to ten minutes. One a day is plenty.</li>' +
      '<li>Progress is saved in this browser on this device only. It does not follow you to another one.</li>' +
      '<li>' + (can ? 'Listening mode uses the microphone to check each note. It works best in a quiet room. Nothing is recorded or sent anywhere.'
        : 'Listening mode, where the page checks each note through the microphone, only works on the website version of this page. Here the lessons use play-along mode instead.') + '</li>' +
      '</ul></section>' +
      '<section class="settings">' +
      (can ? '<div class="setting"><div><p class="set-label">Listening mode</p><p class="hint" id="micSay" aria-live="polite">' +
        (P.isOn() ? 'Listening is on. Play any note to test it.' : 'Uses the microphone to hear which note you play.') + '</p></div>' +
        '<button type="button" class="switch" role="switch" id="micSw" aria-checked="' + P.isOn() + '" aria-label="Listening mode"><i></i></button></div>' : '') +
      sw('letters', 'Note names under the music', 'Turn this off when you are ready to read the notes by yourself.') +
      sw('tabs', 'Fingering pictures while you play', 'The ocarina pictures for the note you are on and the one after it.') +
      '<div class="setting"><div><p class="set-label">Where are your two tiny holes?</p><p class="hint">This changes the pictures for the two lowest notes.</p></div>' +
      '<div class="seg" role="group" aria-label="Tiny hole layout">' +
      '<button type="button" data-layout="both" aria-pressed="' + (state.opts.layout === 'both') + '">One by each hand</button>' +
      '<button type="button" data-layout="right" aria-pressed="' + (state.opts.layout === 'right') + '">Both by the right hand</button></div></div>' +
      '<h2>Grown-up switches</h2>' +
      sw('openAll', 'Open every lesson and song', 'For players who already know some notes. It skips the unlocking, which is most of the fun for a beginner.') +
      '<div class="setting"><div><p class="set-label">Start over</p><p class="hint">Clears finished lessons, learned songs and your own song on this device.</p></div>' +
      '<div id="resetBox"><button type="button" class="btn ghost" id="reset">Start over</button></div></div>' +
      '</section>' +
      '<section class="about"><h2>About this page</h2>' +
      '<p>The short melodies follow the official ocarina scores Nintendo published in November 2026. The full versions are our own transcriptions, and the songbook says where one was changed to fit a twelve-hole ocarina.</p>' +
      '<p>Fingerings are for an Alto C twelve-hole ocarina. Music is written the usual ocarina way, one octave lower than it sounds.</p>' +
      '<p>This is a fan-made practice tool. The Legend of Zelda and its music belong to Nintendo.</p></section></article>';

    $$('[data-opt]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-opt');
        state.opts[k] = !state.opts[k];
        b.setAttribute('aria-checked', String(state.opts[k]));
        save(); applyOpts();
      });
    });
    $$('[data-layout]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.opts.layout = b.getAttribute('data-layout');
        $$('[data-layout]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        save();
      });
    });
    var mic = $('#micSw'), micSay = $('#micSay');
    if (mic) {
      mic.addEventListener('click', function () {
        if (P.isOn()) {
          P.stop(); state.opts.listen = false; save(); mic.setAttribute('aria-checked', 'false');
          micSay.textContent = 'Listening is off.';
          return;
        }
        micSay.textContent = 'Asking for the microphone\u2026';
        P.start().then(function (ok) {
          state.opts.listen = ok; save();
          mic.setAttribute('aria-checked', String(ok));
          micSay.textContent = ok ? 'Listening is on. Play any note to test it.'
            : 'The microphone is blocked. Allow it in your browser\u2019s site settings, then try again.';
        });
      });
      // prove it works: name whatever note it hears
      leaving.push(P.onPitch(function (f) {
        if (f && P.isOn()) micSay.textContent = 'Listening is on. I can hear ' + noteName(f.id) + '.';
      }));
    }
    $('#reset').addEventListener('click', function () {
      $('#resetBox').innerHTML = '<span class="hint">Clear everything?</span> ' +
        '<button type="button" class="btn ghost" id="resetNo">Keep it</button> ' +
        '<button type="button" class="btn danger" id="resetYes">Yes, start over</button>';
      $('#resetNo').addEventListener('click', setupView);
      $('#resetYes').addEventListener('click', function () {
        var opts = state.opts;
        state = blank();
        state.opts.layout = opts.layout;
        save();
        go('quest');
      });
    });
  }

  // ------------------------------------------------------------ start
  function boot(data) {
    if (!hadSaved && data && data.state) state = merge(data.state);
    if (data && typeof data.step === 'number') { stepIndex = data.step; openLesson = data.lesson || null; }
    window.addEventListener('hashchange', function () { render(); if (!land()) window.scrollTo(0, 0); });
    render();
    // Pick listening back up if it was on last time and the browser still allows it.
    if (state.opts.listen && P.available() && navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'microphone' }).then(function (res) {
        if (res.state === 'granted') P.start().then(function (ok) { if (ok) render(); });
      }).catch(function () { /* ask again when the player turns it on */ });
    }
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(function () { return { state: state, step: stepIndex, lesson: openLesson }; });
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
})();
