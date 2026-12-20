/* Sound: an ocarina-like tone made in the browser. No sound files.
   Everything takes WRITTEN note ids; the tone sounds an octave higher,
   the same as the real instrument. */
(function (root) {
  'use strict';
  var OQ = (root.OQ = root.OQ || {});
  var ctx = null;
  var master = null;
  var noiseBuf = null;
  var live = [];      // nodes to stop
  var timers = [];
  var playing = false;

  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.32;
      master.connect(ctx.destination);
      var len = ctx.sampleRate;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // One note. `when` is an AudioContext time, `secs` its length.
  function voice(freq, when, secs) {
    var end = when + secs;
    var env = ctx.createGain();
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(1, when + 0.035);
    env.gain.setValueAtTime(1, Math.max(when + 0.04, end - 0.06));
    env.gain.linearRampToValueAtTime(0, end);
    env.connect(master);

    [[1, 0.8], [2, 0.11], [3, 0.035]].forEach(function (h) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * h[0], when);
      // the pitch scoops up a touch at the start, like a breath attack
      o.detune.setValueAtTime(-18, when);
      o.detune.linearRampToValueAtTime(0, when + 0.05);
      if (secs > 0.55) {
        var lfo = ctx.createOscillator();
        var lg = ctx.createGain();
        lfo.frequency.value = 5.2;
        lg.gain.setValueAtTime(0, when);
        lg.gain.linearRampToValueAtTime(7, when + 0.5);
        lfo.connect(lg).connect(o.detune);
        lfo.start(when); lfo.stop(end + 0.02);
        live.push(lfo);
      }
      g.gain.value = h[1];
      o.connect(g).connect(env);
      o.start(when); o.stop(end + 0.02);
      live.push(o);
    });

    // breath
    var n = ctx.createBufferSource();
    n.buffer = noiseBuf; n.loop = true;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = freq * 2; bp.Q.value = 1.2;
    var ng = ctx.createGain(); ng.gain.value = 0.05;
    n.connect(bp).connect(ng).connect(env);
    n.start(when); n.stop(end + 0.02);
    live.push(n);
  }

  function click(when, strong) {
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = strong ? 1320 : 880;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(strong ? 0.5 : 0.3, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    o.connect(g).connect(master);
    o.start(when); o.stop(when + 0.08);
    live.push(o);
  }

  var gen = 0; // changes whenever playback is stopped, so a pending start gives up

  function stop() {
    gen += 1;
    timers.forEach(clearTimeout);
    timers = [];
    live.forEach(function (n) { try { n.stop(0); } catch (e) { /* already stopped */ } });
    live = [];
    playing = false;
  }

  function playNote(id, secs) {
    if (!ensure()) return;
    stop();
    voice(OQ.fingering.NOTES[id].freq, ctx.currentTime + 0.03, secs || 0.9);
  }

  /* Plays a list of { pitch, beats, start } (from songs.parse().play).
     opts: bpm, countIn (beats of clicks first), clicks (click on every beat),
           totalBeats, onStart({ t0, beat }), onNote(i), onBeat(n), onEnd()
     A brand-new audio clock takes a moment to start ticking. We wait for it,
     so the sound, the highlight and tap timing all share one clock. */
  function playSeq(play, opts) {
    if (!ensure()) { if (opts.onEnd) opts.onEnd(); return; }
    stop();
    playing = true;
    var mine = gen;
    var first = ctx.currentTime;
    var tries = 0;
    (function wait() {
      if (mine !== gen) return;
      var ticking = ctx.state === 'running' && (first > 0.05 || ctx.currentTime > first);
      if (ticking || ++tries > 60) schedule(play, opts);
      else setTimeout(wait, 20);
    })();
  }

  function schedule(play, opts) {
    var beat = 60 / opts.bpm;
    var lead = (opts.countIn || 0) * beat;
    var t0 = ctx.currentTime + 0.12;
    var after = function (when, fn) {
      timers.push(setTimeout(fn, Math.max(0, (when - ctx.currentTime) * 1000)));
    };
    var i;
    for (i = 0; i < (opts.countIn || 0); i++) {
      click(t0 + i * beat, i === 0);
      if (opts.onBeat) after(t0 + i * beat, opts.onBeat.bind(null, i - opts.countIn));
    }
    if (opts.clicks) {
      for (i = 0; i < opts.totalBeats; i++) click(t0 + lead + i * beat, false);
    }
    play.forEach(function (p, n) {
      var when = t0 + lead + p.start * beat;
      var secs = Math.max(0.09, p.beats * beat - 0.035);
      if (!opts.silent) voice(OQ.fingering.NOTES[p.pitch].freq, when, secs);
      if (opts.onNote) after(when, opts.onNote.bind(null, n));
    });
    var total = opts.totalBeats != null ? opts.totalBeats :
      (play.length ? play[play.length - 1].start + play[play.length - 1].beats : 0);
    after(t0 + lead + total * beat + 0.05, function () {
      playing = false;
      if (opts.onEnd) opts.onEnd();
    });
    if (opts.onStart) opts.onStart({ t0: t0 + lead, beat: beat });
  }

  // A short knock for tapping rhythms. Does not interrupt anything playing.
  function blip() {
    if (!ensure()) return;
    var when = ctx.currentTime;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(520, when);
    o.frequency.exponentialRampToValueAtTime(260, when + 0.09);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.7, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.12);
    o.connect(g).connect(master);
    o.start(when); o.stop(when + 0.14);
  }

  OQ.audio = {
    ensure: ensure, playNote: playNote, playSeq: playSeq, stop: stop, blip: blip,
    now: function () { return ctx ? ctx.currentTime : 0; },
    isPlaying: function () { return playing; },
    context: function () { return ctx; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
