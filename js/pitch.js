/* Listening mode: works out which note the microphone hears.
   detect() is a pure function so it can be tested without a browser. */
(function (root) {
  'use strict';
  var OQ = (root.OQ = root.OQ || {});

  var LOW = 370;   // just under the ocarina's lowest note (A4 = 440 Hz)
  var HIGH = 1650; // just over its highest (F6 = 1397 Hz)

  /* Finds the pitch of a block of samples with a normalised autocorrelation
     (the "McLeod" method). Returns { freq, clarity, rms } or null for
     silence / noise. */
  function detect(buf, sampleRate) {
    var n = buf.length;
    var i, sum = 0;
    for (i = 0; i < n; i++) sum += buf[i] * buf[i];
    var rms = Math.sqrt(sum / n);
    if (rms < 0.008) return null;

    var minLag = Math.floor(sampleRate / HIGH);
    var maxLag = Math.min(Math.ceil(sampleRate / LOW), n >> 1);
    var size = n - maxLag;
    var nsdf = new Float32Array(maxLag + 2);
    for (var lag = minLag - 1; lag <= maxLag + 1; lag++) {
      var acf = 0, m = 0;
      for (i = 0; i < size; i++) {
        var a = buf[i], b = buf[i + lag];
        acf += a * b;
        m += a * a + b * b;
      }
      nsdf[lag] = m > 0 ? (2 * acf) / m : 0;
    }
    // every local peak in range
    var peaks = [], top = 0;
    for (lag = minLag; lag <= maxLag; lag++) {
      if (nsdf[lag] > 0 && nsdf[lag] >= nsdf[lag - 1] && nsdf[lag] > nsdf[lag + 1]) {
        peaks.push(lag);
        if (nsdf[lag] > top) top = nsdf[lag];
      }
    }
    if (!peaks.length || top < 0.8) return null;
    // the first strong peak is the true pitch; later ones are its octaves below
    var pick = peaks[0];
    for (i = 0; i < peaks.length; i++) {
      if (nsdf[peaks[i]] >= top * 0.93) { pick = peaks[i]; break; }
    }
    var y0 = nsdf[pick - 1], y1 = nsdf[pick], y2 = nsdf[pick + 1];
    var denom = y0 - 2 * y1 + y2;
    var shift = denom ? (0.5 * (y0 - y2)) / denom : 0;
    return { freq: sampleRate / (pick + shift), clarity: y1, rms: rms };
  }

  function toMidi(freq) { return 69 + 12 * Math.log(freq / 440) / Math.LN2; }

  /* Describes a detected pitch against the ocarina's notes:
     { id, cents (how far off, + is sharp), midi } */
  function describe(freq) {
    var midi = toMidi(freq);
    var near = OQ.fingering.nearest(midi);
    return { id: near.id, cents: Math.round((midi - OQ.fingering.NOTES[near.id].midi) * 100), midi: midi };
  }

  // ---- microphone ----
  var stream = null, actx = null, analyser = null, timer = null, buf = null;
  var listeners = [];
  var paused = false;

  // True only where a microphone can really be used. Claude artifacts block
  // it, so there we never offer a listening button.
  function available() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try {
      var fp = document.permissionsPolicy || document.featurePolicy;
      if (fp && fp.allowsFeature && !fp.allowsFeature('microphone')) return false;
    } catch (e) { /* ignore */ }
    try { if (root.self !== root.top) return false; } catch (e) { return false; }
    return true;
  }

  function loop() {
    if (!analyser) return;
    var out = null;
    if (!paused) {
      analyser.getFloatTimeDomainData(buf);
      var hit = detect(buf, actx.sampleRate);
      if (hit) {
        out = describe(hit.freq);
        out.freq = hit.freq; out.rms = hit.rms; out.clarity = hit.clarity;
      }
    }
    listeners.forEach(function (fn) { fn(out); });
  }

  function wire(source) {
    analyser = actx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0;
    buf = new Float32Array(analyser.fftSize);
    source.connect(analyser);
    timer = setInterval(loop, 45);
  }

  // Asks for the microphone. Resolves true when listening has started.
  function start() {
    if (analyser) return Promise.resolve(true);
    if (!available()) return Promise.resolve(false);
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    }).then(function (s) {
      stream = s;
      var AC = root.AudioContext || root.webkitAudioContext;
      actx = new AC();
      wire(actx.createMediaStreamSource(s));
      return true;
    }).catch(function () { return false; });
  }

  // For testing without a microphone: listen to a tone made in the browser.
  function startWithTone(freq) {
    stop();
    var AC = root.AudioContext || root.webkitAudioContext;
    actx = new AC();
    var osc = actx.createOscillator();
    osc.frequency.value = freq;
    osc.start();
    wire(osc);
    return osc;
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (actx) { try { actx.close(); } catch (e) { /* ignore */ } }
    stream = null; actx = null; analyser = null;
    listeners.forEach(function (fn) { fn(null); });
  }

  function onPitch(fn) {
    listeners.push(fn);
    return function () { listeners = listeners.filter(function (f) { return f !== fn; }); };
  }

  OQ.pitch = {
    detect: detect, toMidi: toMidi, describe: describe,
    available: available, start: start, stop: stop, startWithTone: startWithTone,
    onPitch: onPitch,
    isOn: function () { return !!analyser; },
    pause: function (v) { paused = v; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
