/* Draws sheet music with VexFlow (loaded from a CDN in index.html) and lets
   the app highlight notes as they are played. */
(function (root) {
  'use strict';
  var OQ = (root.OQ = root.OQ || {});
  var INK = '#2a2118';
  var LINE = '#6a583f';  // staff lines: clear on parchment, quieter than the notes
  var H = 116;        // height of one line of music
  var CLEF_W = 44;
  var TIME_W = 30;

  function vf() { return root.Vex && root.Vex.Flow; }

  /* render(host, song, opts) -> controller
     song: { time: [3,4] or null, bars: [...] }
     opts: from, to (bar range), onPick(playIndex), compact (single small staff),
           zoom (draw bigger, as far as the widest bar allows), center,
           labels: 'count' writes the beat count under each note instead of its letter */
  function render(host, song, opts) {
    opts = opts || {};
    var VF = vf();
    var parsed = OQ.songs.parse(song, opts.from, opts.to);
    var NOTES = OQ.fingering.NOTES;
    host.innerHTML = '';
    host.classList.add('staff');

    var marks = parsed.events.map(function () { return { el: null, letter: null }; });
    var ofPlay = {};
    parsed.play.forEach(function (p, i) { p.covers.forEach(function (idx) { ofPlay[idx] = i; }); });

    if (!VF) {
      // No drawing library (offline): fall back to letter names.
      var p = document.createElement('p');
      p.className = 'staff-fallback';
      p.textContent = parsed.play.map(function (n) { return NOTES[n.pitch].name; }).join('  ');
      host.appendChild(p);
      var note = document.createElement('p');
      note.className = 'hint';
      note.textContent = 'The sheet music drawing needs an internet connection the first time it loads.';
      host.appendChild(note);
      return controller();
    }

    // group by bar
    var bars = [];
    parsed.events.forEach(function (ev) {
      if (!bars.length || bars[bars.length - 1].bar !== ev.bar) bars.push({ bar: ev.bar, events: [] });
      bars[bars.length - 1].events.push(ev);
    });
    bars.forEach(function (b) {
      b.w = opts.compact ? (opts.barWidth || 86) : Math.max(100, b.events.length * 42 + 30);
    });

    // pack bars into lines
    var hostW = (opts.width || host.clientWidth || 640) - 4;
    var Z = 1;
    if (!opts.compact && opts.zoom) {
      var widest = Math.max.apply(null, bars.map(function (b) { return b.w; })) + CLEF_W + (song.time ? TIME_W : 0);
      Z = Math.max(1, Math.min(opts.zoom, hostW / widest));
    }
    var avail = Math.max(260, hostW / Z);
    host.classList.toggle('is-centered', !!opts.center);
    var lines = [];
    var cur = null;
    bars.forEach(function (b, i) {
      var extra = CLEF_W + (i === 0 && song.time ? TIME_W : 0);
      if (!cur || cur.w + b.w > avail) {
        cur = { bars: [], w: extra, extra: extra };
        lines.push(cur);
      }
      cur.bars.push(b);
      cur.w += b.w;
    });

    var lineOf = {};
    var vfNote = {};
    lines.forEach(function (line, li) {
      var natural = line.w - line.extra;
      var room = avail - line.extra;
      var scale = opts.compact ? 1 : Math.max(1, Math.min(room / natural, 1.5));
      var lineW = Math.ceil(line.extra + natural * scale) + 2;

      var sys = document.createElement('div');
      sys.className = 'system';
      sys.style.width = Math.ceil(lineW * Z) + 'px';
      var art = document.createElement('div');
      sys.appendChild(art);
      var letters = document.createElement('div');
      letters.className = 'letters';
      sys.appendChild(letters);
      host.appendChild(sys);

      var renderer = new VF.Renderer(art, VF.Renderer.Backends.SVG);
      renderer.resize(Math.ceil(lineW * Z), Math.ceil(H * Z));
      var ctx = renderer.getContext();
      if (Z !== 1) ctx.scale(Z, Z);
      ctx.setFillStyle(INK);
      ctx.setStrokeStyle(INK);

      var x = 0;
      line.bars.forEach(function (b, bi) {
        var w = b.w * scale + (bi === 0 ? line.extra : 0);
        var stave = new VF.Stave(x, 0, w, { fill_style: LINE });
        if (bi === 0) {
          stave.addClef('treble');
          if (li === 0 && song.time) stave.addTimeSignature(song.time[0] + '/' + song.time[1]);
        }
        var lastBar = li === lines.length - 1 && bi === line.bars.length - 1;
        if (lastBar && !opts.compact) stave.setEndBarType(VF.Barline.type.END);
        stave.setContext(ctx).draw();

        var notes = b.events.map(function (ev) {
          var n = new VF.StaveNote({
            keys: [ev.pitch ? NOTES[ev.pitch].vex : 'b/4'],
            duration: ev.code + (ev.dots ? 'd' : '') + (ev.pitch ? '' : 'r'),
            auto_stem: true
          });
          if (ev.dots) VF.Dot.buildAndAttach([n], { all: true });
          vfNote[ev.idx] = n;
          lineOf[ev.idx] = li;
          return n;
        });
        var voice = new VF.Voice({ num_beats: 4, beat_value: 4 }).setMode(VF.Voice.Mode.SOFT);
        voice.addTickables(notes);
        var beams = VF.Beam.generateBeams(notes);
        // A low softmax factor keeps quick notes from bunching up beside a long one.
        new VF.Formatter({ softmaxFactor: 2 }).joinVoices([voice]).format([voice], w - (stave.getNoteStartX() - x) - 16);
        voice.draw(ctx, stave);
        beams.forEach(function (bm) { bm.setContext(ctx).draw(); });

        var pos = 0;
        b.events.forEach(function (ev) {
          var at = pos;
          pos += ev.beats;
          var n = vfNote[ev.idx];
          var el = (n.getSVGElement && n.getSVGElement()) || (n.attrs && n.attrs.el) || null;
          marks[ev.idx].el = el;
          if (!ev.pitch) return;
          var cx = (n.getNoteHeadBeginX() + n.getNoteHeadEndX()) / 2;
          var tag = document.createElement('button');
          tag.type = 'button';
          tag.className = 'letter';
          tag.style.left = (cx * Z) + 'px';
          if (opts.labels === 'count') {
            // "1" on a beat, "&" between beats; a long note shows every beat it lasts
            var counts = [at % 1 ? '&' : String(at + 1)];
            for (var k = 1; k < ev.beats; k++) counts.push(String(Math.floor(at) + 1 + k));
            tag.textContent = counts.join(' ');
            tag.classList.add('is-count');
          } else {
            tag.textContent = ev.pitch[0];
            if (NOTES[ev.pitch].reg) tag.setAttribute('data-reg', NOTES[ev.pitch].reg);
          }
          tag.setAttribute('aria-label', NOTES[ev.pitch].name);
          letters.appendChild(tag);
          marks[ev.idx].letter = tag;
          var pick = function () { if (opts.onPick) opts.onPick(ofPlay[ev.idx]); };
          tag.addEventListener('click', pick);
          if (el) { el.addEventListener('click', pick); el.style.cursor = 'pointer'; }
        });
        x += w;
      });

      // ties
      parsed.events.forEach(function (ev, i) {
        if (!ev.tie || lineOf[ev.idx] !== li) return;
        var next = parsed.events[i + 1];
        if (!next) return;
        var same = lineOf[next.idx] === li;
        new VF.StaveTie({
          first_note: vfNote[ev.idx], last_note: same ? vfNote[next.idx] : null,
          first_indices: [0], last_indices: [0]
        }).setContext(ctx).draw();
      });
      parsed.events.forEach(function (ev, i) {
        var prev = parsed.events[i - 1];
        if (prev && prev.tie && lineOf[ev.idx] === li && lineOf[prev.idx] !== li) {
          new VF.StaveTie({
            first_note: null, last_note: vfNote[ev.idx], first_indices: [0], last_indices: [0]
          }).setContext(ctx).draw();
        }
      });
    });

    return controller();

    function controller() {
      function each(i, fn) {
        var p = parsed.play[i];
        if (!p) return;
        p.covers.forEach(function (idx) {
          var m = marks[idx];
          if (m.el) fn(m.el);
          if (m.letter) fn(m.letter);
        });
      }
      function clear(cls) {
        marks.forEach(function (m) {
          if (m.el) m.el.classList.remove(cls);
          if (m.letter) m.letter.classList.remove(cls);
        });
      }
      return {
        play: parsed.play,
        events: parsed.events,
        totalBeats: parsed.totalBeats,
        setCurrent: function (i) {
          clear('is-current');
          each(i, function (el) { el.classList.add('is-current'); });
          var p = parsed.play[i];
          var m = p && marks[p.covers[0]];
          var box = m && m.letter && m.letter.closest('.system');
          if (box && box.scrollIntoView && host.dataset.follow === '1') {
            box.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
        },
        mark: function (i, cls) { each(i, function (el) { el.classList.add(cls); }); },
        reset: function () { clear('is-current'); clear('is-ok'); }
      };
    }
  }

  // A single note on a small staff, for charts and note cards.
  function single(host, id) {
    return render(host, { time: null, bars: [id + '/w'] }, { compact: true, width: 130 });
  }

  // A short piece of music with no clef, for showing what a note shape looks like.
  function shape(host, bar) {
    var n = bar.trim().split(/\s+/).length;
    return render(host, { time: null, bars: [bar] }, { compact: true, width: 150, barWidth: n > 1 ? 104 : 86 });
  }

  OQ.staff = { render: render, single: single, shape: shape, ready: function () { return !!vf(); } };
})(typeof window !== 'undefined' ? window : globalThis);
