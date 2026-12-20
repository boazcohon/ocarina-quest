/* Fingering table and ocarina drawing for a 12-hole Alto C ocarina.
   Notes are named at WRITTEN pitch, the way ocarina sheet music is printed:
   the lowest note is written A3 and the highest F5. The instrument sounds
   one octave higher (A4 to F6), so audio and listening add 12 semitones.
   Fingerings follow the standard Asian system (checked against Pure Ocarinas
   and Nintendo's November 2026 finger guide). */
(function (root) {
  'use strict';
  var OQ = (root.OQ = root.OQ || {});

  // Top view, mouthpiece pointing toward the player.
  // Both hands run pointer -> pinky from left to right.
  var HOLES = {
    LI: { x: 62, y: 88, r: 10.5, label: 'Left pointer finger' },
    LM: { x: 97, y: 93, r: 10.5, label: 'Left middle finger' },
    LR: { x: 131, y: 88, r: 10.5, label: 'Left ring finger' },
    LP: { x: 166, y: 67, r: 10.5, label: 'Left pinky' },
    RI: { x: 205, y: 118, r: 10.5, label: 'Right pointer finger' },
    RM: { x: 237, y: 98, r: 10.5, label: 'Right middle finger' },
    RR: { x: 269, y: 97, r: 10, label: 'Right ring finger' },
    RP: { x: 298, y: 100, r: 9, label: 'Right pinky' },
    LT: { x: 56, y: 163, r: 9.5, label: 'Left thumb (underneath)', thumb: true },
    RT: { x: 180, y: 172, r: 9.5, label: 'Right thumb (underneath)', thumb: true },
    SL: { x: 114, y: 117, r: 5.5, label: 'Tiny hole (slide your left middle finger forward)', sub: true },
    SR: { x: 222, y: 72, r: 5.5, label: 'Tiny hole (slide your right middle finger forward)', sub: true }
  };
  // Some 12-hole ocarinas put both tiny holes on the right hand.
  var HOLES_RIGHT = {
    SL: { x: 190, y: 93, r: 5.5, label: 'Tiny hole (slide your right pointer finger forward)', sub: true }
  };

  var MAIN = ['LI', 'LM', 'LR', 'LP', 'RI', 'RM', 'RR', 'RP', 'LT', 'RT'];
  function without(list, drop) {
    return list.filter(function (h) { return drop.indexOf(h) < 0; });
  }

  // Fingers lift in this order going up from C.
  var LIFT = ['RP', 'RR', 'RM', 'RI', 'LR', 'LM', 'LI', 'LT', 'RT', 'LP'];
  var NAMES = ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'];

  var NOTES = {};
  var ORDER = ['A3', 'B3', 'C4'].concat(NAMES);
  NOTES.A3 = { closed: MAIN.concat(['SL', 'SR']) };
  NOTES.B3 = { closed: MAIN.concat(['SR']) };
  NOTES.C4 = { closed: MAIN.slice() };
  NAMES.forEach(function (id, i) {
    NOTES[id] = { closed: without(MAIN, LIFT.slice(0, i + 1)) };
  });

  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  ORDER.forEach(function (id) {
    var n = NOTES[id];
    var letter = id[0];
    var octave = +id[1];
    n.id = id;
    n.letter = letter;
    n.writtenMidi = 12 * (octave + 1) + SEMI[letter];
    n.midi = n.writtenMidi + 12; // what it sounds like
    n.freq = 440 * Math.pow(2, (n.midi - 69) / 12);
    // C and D come twice in the main range, so the lower ones are always "low".
    n.reg = octave === 5 ? 'high' : (octave === 3 || id === 'C4' || id === 'D4') ? 'low' : '';
    n.name = (n.reg ? n.reg + ' ' : '') + letter;
    n.vex = letter.toLowerCase() + '/' + octave;
  });

  /* Tips say which fingers are DOWN, so they read the same wherever the
     player is coming from. */
  NOTES.A3.tip = 'Everything covered. Slide both middle fingers forward to cover the two tiny holes as well. Blow as softly as you can.';
  NOTES.B3.tip = 'All ten big holes, plus one tiny hole: slide your right middle finger forward. Blow very gently.';
  NOTES.C4.tip = 'All ten big holes covered. Use the soft pads of your fingers and blow gently, like fogging a window.';
  NOTES.D4.tip = 'Everything down except your right pinky. Blow gently. A squeak means a hole is leaking.';
  NOTES.E4.tip = 'Left hand all down. On the right hand, pointer and middle finger down. Keep the breath soft.';
  NOTES.F4.tip = 'Left hand all down. On the right hand, only your pointer. Both thumbs on.';
  NOTES.G4.tip = 'Left hand all down, right-hand fingers all up. Rest your right pinky beside its hole to keep the ocarina steady.';
  NOTES.A4.tip = 'Left pointer, middle and pinky down. Left ring finger up. Both thumbs on.';
  NOTES.B4.tip = 'Left pointer and pinky down. Both thumbs on. Blow a little faster than for A.';
  NOTES.C5.tip = 'Only your left pinky and both thumbs. Blow faster air.';
  NOTES.D5.tip = 'Only your left pinky and right thumb. The ocarina balances on your right thumb and right pinky.';
  NOTES.E5.tip = 'Only your left pinky covers a hole. Fast, steady air.';
  NOTES.F5.tip = 'Every hole open. Hold the ocarina by its ends and blow your fastest air.';

  function tip(id, layout) {
    if (id === 'A3' && layout === 'right') {
      return 'Everything covered. Slide your right pointer and right middle fingers forward to cover the two tiny holes as well. Blow as softly as you can.';
    }
    return NOTES[id].tip;
  }

  function holeMap(layout) {
    var map = {};
    Object.keys(HOLES).forEach(function (k) { map[k] = HOLES[k]; });
    if (layout === 'right') map.SL = HOLES_RIGHT.SL;
    return map;
  }

  var BODY =
    'M26 96 C24 52 104 26 188 38 C262 48 326 70 326 101 C326 124 272 138 204 144 ' +
    'L150 149 C146 162 138 176 131 186 C128 190 122 192 116 192 L100 192 ' +
    'C93 192 89 187 89 180 L89 150 C56 144 28 128 26 96 Z';

  /* Draws the ocarina.
     closed: array of hole ids that are covered.
     opts.interactive: holes become buttons (with a bigger invisible tap area).
     opts.layout: 'both' (one tiny hole per hand) or 'right'.
     opts.mini: thicker marks for small sizes, no words.
     opts.thumbLabels: false leaves out the words (hands and thumbs). */
  function diagram(closed, opts) {
    opts = opts || {};
    var map = holeMap(opts.layout);
    var mini = !!opts.mini;
    var words = !mini && opts.thumbLabels !== false;
    var s = '<svg class="oc' + (mini ? ' oc-mini' : '') + (opts.interactive ? ' oc-live' : '') +
      '" viewBox="0 0 352 204" ' +
      (opts.interactive ? 'role="group" aria-label="Ocarina. Each hole is a button that covers or opens the hole."'
        : opts.label ? 'role="img" aria-label="' + opts.label + '"' : 'aria-hidden="true"') + '>';
    s += '<path class="oc-body" d="' + BODY + '"/>';
    if (!mini) {
      s += '<path class="oc-shine" d="M52 70 C90 44 150 40 196 48" />';
      s += '<path class="oc-band" d="M91 156 L147 156" />';
    }
    var ids = Object.keys(map);
    if (opts.interactive) {
      // generous tap areas, drawn first so the real holes sit on top
      ids.forEach(function (id) {
        var h = map[id];
        s += '<circle class="hit" data-hole="' + id + '" cx="' + h.x + '" cy="' + h.y + '" r="' + (h.sub ? 11 : 16.5) + '"/>';
      });
    }
    ids.forEach(function (id) {
      var h = map[id];
      var on = closed.indexOf(id) >= 0;
      var r = h.r * (mini ? (h.sub ? 1.5 : 1.25) : 1);
      var cls = 'hole' + (on ? ' closed' : ' open') + (h.sub ? ' sub' : '') + (h.thumb ? ' thumb' : '');
      var attrs = 'class="' + cls + '" data-hole="' + id + '" cx="' + h.x + '" cy="' + h.y + '" r="' + r + '"';
      if (opts.interactive) {
        attrs += ' role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + h.label + '"';
      }
      s += '<circle ' + attrs + '/>';
    });
    if (words) {
      s += '<text class="oc-note oc-hand" x="98" y="22" text-anchor="middle">left hand</text>';
      s += '<text class="oc-note oc-hand" x="266" y="40" text-anchor="middle">right hand</text>';
      s += '<text class="oc-note" x="56" y="191" text-anchor="middle">left thumb</text>';
      s += '<text class="oc-note" x="197" y="170">right thumb</text>';
      s += '<text class="oc-note oc-under" x="197" y="186">thumbs go underneath</text>';
    }
    s += '</svg>';
    return s;
  }

  /* A small picture for "keep it level": the ocarina seen from the front,
     once level and once tipped. */
  function levelArt() {
    var egg = 'M8 34 C8 12 52 4 92 8 C124 11 146 22 146 34 C146 46 122 56 88 60 C48 64 8 60 8 34 Z';
    return '<svg class="oc-art" viewBox="0 0 400 118" role="img" aria-label="Two ocarinas seen from the front. The level one is right. The tipped one is wrong.">' +
      '<g transform="translate(22 14)"><path class="oc-body" d="' + egg + '"/><path class="oc-level" d="M-6 76 H160"/></g>' +
      '<path class="oc-yes" d="M78 104 l7 7 13 -15"/><text class="oc-note" x="106" y="112">level</text>' +
      '<g transform="translate(226 22) rotate(-17 77 34)"><path class="oc-body" d="' + egg + '"/></g>' +
      '<path class="oc-level" d="M220 90 H386"/>' +
      '<path class="oc-no" d="M272 98 l12 12 M284 98 l-12 12"/><text class="oc-note" x="294" y="112">tipped</text>' +
      '</svg>';
  }

  function noteDiagram(id, opts) {
    opts = opts || {};
    if (!opts.label) opts.label = 'Fingering for ' + NOTES[id].name;
    return diagram(NOTES[id].closed, opts);
  }

  // Which note, if any, a set of covered holes makes.
  function matchNote(closed) {
    var key = closed.slice().sort().join(',');
    for (var i = 0; i < ORDER.length; i++) {
      if (NOTES[ORDER[i]].closed.slice().sort().join(',') === key) return ORDER[i];
    }
    return null;
  }

  // Nearest ocarina note to a sounding MIDI number (may be fractional).
  function nearest(midi) {
    var best = null;
    ORDER.forEach(function (id) {
      var d = Math.abs(NOTES[id].midi - midi);
      if (!best || d < best.d) best = { id: id, d: d };
    });
    return best;
  }

  OQ.fingering = {
    HOLES: HOLES, MAIN: MAIN, NOTES: NOTES, ORDER: ORDER,
    holeMap: holeMap, diagram: diagram, noteDiagram: noteDiagram, tip: tip, levelArt: levelArt,
    matchNote: matchNote, nearest: nearest
  };
})(typeof window !== 'undefined' ? window : globalThis);
