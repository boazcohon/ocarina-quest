/* The songs, at written pitch (see fingering.js).
   A bar is a string of notes: "A4/q" = pitch/length.
   Lengths: w whole, h half, q quarter, 8 eighth. A dot adds half again ("h.").
   "r/q" is a rest. "~" after a note ties it to the next note of the same pitch.

   Short versions match Nintendo's official ocarina scores (November 2026).
   Long versions are our own transcriptions of the full tunes; where one had
   to change to fit a 12-hole ocarina, `fit` says how. */
(function (root) {
  'use strict';
  var OQ = (root.OQ = root.OQ || {});

  var SONGS = [
    // ---------- short versions ----------
    {
      id: 'saria-short', level: 1, tune: 'saria', kind: 'short', title: "Saria's Song", icon: 'leaf',
      time: [2, 4], bpm: 92,
      about: 'A bouncy forest tune. In the game it lets you talk with your friend Saria from anywhere.',
      bars: ['F4/8 A4/8 B4/q', 'F4/8 A4/8 B4/q']
    },
    {
      id: 'epona-short', level: 1, tune: 'epona', kind: 'short', title: "Epona's Song", icon: 'horseshoe',
      time: [3, 4], bpm: 88,
      about: 'A gentle ranch song. In the game it calls your horse, Epona.',
      bars: ['D5/8 B4/8 A4/q. r/8', 'D5/8 B4/8 A4/q. r/8']
    },
    {
      id: 'zelda-short', level: 1, tune: 'zelda', kind: 'short', title: "Zelda's Lullaby", icon: 'crown',
      time: [3, 4], bpm: 96,
      about: 'The royal family\u2019s lullaby. In the game it opens secrets marked with the royal crest.',
      bars: ['B4/h D5/q', 'A4/h.', 'B4/h D5/q', 'A4/h.']
    },
    {
      id: 'sun-short', level: 2, tune: 'sun', kind: 'short', title: "Sun's Song", icon: 'sun',
      time: [3, 4], bpm: 100,
      about: 'A quick, bright call. In the game it turns night into day and day into night.',
      bars: ['A4/8 F4/8 D5/q r/q', 'A4/8 F4/8 D5/q r/q']
    },
    {
      id: 'time-short', level: 2, tune: 'time', kind: 'short', title: 'Song of Time', icon: 'hourglass',
      time: [4, 4], bpm: 84,
      about: 'A slow, solemn chant. In the game it opens the Door of Time.',
      bars: ['A4/q D4/h F4/q', 'A4/q D4/h F4/q']
    },
    {
      id: 'storms-short', level: 2, tune: 'storms', kind: 'short', title: 'Song of Storms', icon: 'cloud',
      time: [3, 4], bpm: 108,
      about: 'A spinning windmill tune. In the game it calls up a rainstorm.',
      bars: ['D4/8 F4/8 D5/h', 'D4/8 F4/8 D5/h']
    },

    // ---------- long versions, easiest first ----------
    {
      id: 'epona-long', level: 1, tune: 'epona', kind: 'long', title: "Epona's Song", icon: 'horseshoe',
      time: [3, 4], bpm: 96,
      about: 'The whole ranch tune. Only three notes, so you can put all your attention on counting.',
      bars: ['D5/8 B4/8 A4/h', 'D5/8 B4/8 A4/h', 'D5/8 B4/8 A4/q B4/q', 'A4/h.'],
      phrases: [{ name: 'Part 1', from: 0, to: 1 }, { name: 'Part 2', from: 2, to: 3 }]
    },
    {
      id: 'zelda-long', level: 2, tune: 'zelda', kind: 'long', title: "Zelda's Lullaby", icon: 'crown',
      time: [3, 4], bpm: 100,
      about: 'The full lullaby. Slow and smooth: let each long note sing.',
      fit: 'In the game this tune reaches one note lower and one note higher than a 12-hole ocarina can play. ' +
        'We moved the whole tune down so it fits. It starts on E here, not B, but it is the same melody.',
      bars: ['E4/h G4/q', 'D4/h C4/8 D4/8', 'E4/h G4/q', 'D4/h.',
        'E4/h G4/q', 'D5/h C5/q', 'G4/h F4/8 E4/8', 'D4/h.'],
      phrases: [{ name: 'Part 1', from: 0, to: 3 }, { name: 'Part 2', from: 4, to: 7 }]
    },
    {
      id: 'time-long', level: 2, tune: 'time', kind: 'long', title: 'Song of Time', icon: 'hourglass',
      time: [4, 4], bpm: 84,
      about: 'The full chant from the Temple of Time. Count four slow beats in every bar.',
      bars: ['A4/q D4/h F4/q', 'A4/q D4/h F4/q', 'A4/8 C5/8 B4/q G4/q F4/8 G4/8',
        'A4/q D4/q C4/8 E4/8 D4/q~', 'D4/h r/h'],
      phrases: [{ name: 'Part 1', from: 0, to: 1 }, { name: 'Part 2', from: 2, to: 4 }]
    },
    {
      id: 'saria-long', level: 3, tune: 'saria', kind: 'long', title: "Saria's Song", icon: 'leaf',
      time: [4, 4], bpm: 132,
      about: 'The full Lost Woods tune. It is fast, so learn it slowly first and speed up later.',
      bars: ['F4/8 A4/8 B4/q F4/8 A4/8 B4/q', 'F4/8 A4/8 B4/8 E5/8 D5/q B4/8 C5/8',
        'B4/8 G4/8 E4/h r/8 D4/8', 'E4/8 G4/8 E4/h.',
        'F4/8 A4/8 B4/q F4/8 A4/8 B4/q', 'F4/8 A4/8 B4/8 E5/8 D5/q B4/8 C5/8',
        'E5/8 B4/8 G4/h r/8 B4/8', 'G4/8 D4/8 E4/h.'],
      phrases: [{ name: 'Part 1', from: 0, to: 3 }, { name: 'Part 2', from: 4, to: 7 }]
    },
    {
      id: 'sun-long', level: 3, tune: 'sun', kind: 'long', title: "Sun's Song", icon: 'sun',
      time: [3, 4], bpm: 104,
      about: 'The call, then a run all the way up to your highest note.',
      fit: 'The ending run is our own arrangement. It climbs the scale like the one in the game and stops on high F, the top note of a 12-hole ocarina.',
      bars: ['A4/8 F4/8 D5/q r/q', 'A4/8 F4/8 D5/q r/q', 'G4/8 A4/8 B4/8 C5/8 D5/8 E5/8', 'F5/h.'],
      phrases: [{ name: 'The call', from: 0, to: 1 }, { name: 'The run', from: 2, to: 3 }]
    },
    {
      id: 'storms-long', level: 3, tune: 'storms', kind: 'long', title: 'Song of Storms', icon: 'cloud',
      time: [3, 4], bpm: 138,
      about: 'The full windmill tune. Big jumps and your two highest notes: the hardest song here.',
      bars: ['D4/8 F4/8 D5/h', 'D4/8 F4/8 D5/h', 'E5/q. F5/8 E5/8 F5/8', 'E5/8 C5/8 A4/h',
        'A4/q D4/q F4/8 G4/8', 'A4/h.', 'A4/q D4/q F4/8 G4/8', 'E4/h.'],
      phrases: [{ name: 'Part 1', from: 0, to: 3 }, { name: 'Part 2', from: 4, to: 7 }]
    }
  ];

  var LEN = { w: 4, h: 2, q: 1, '8': 0.5, '16': 0.25 };

  /* Turns bars into a flat list of events:
     { bar, pitch (or null for a rest), code, dots, beats, tie, idx }
     plus `play`, the list a player actually performs: rests dropped and tied
     notes joined, each with the indexes of the written notes it covers. */
  function parse(song, from, to) {
    var events = [];
    var first = from == null ? 0 : from;
    var last = to == null ? song.bars.length - 1 : to;
    for (var b = first; b <= last; b++) {
      song.bars[b].trim().split(/\s+/).forEach(function (tok) {
        var tie = /~$/.test(tok);
        if (tie) tok = tok.slice(0, -1);
        var parts = tok.split('/');
        var dots = (parts[1].match(/\./g) || []).length;
        var code = parts[1].replace(/\./g, '');
        if (!LEN[code]) throw new Error('Bad length in ' + song.id + ': ' + tok);
        var beats = LEN[code] * (dots ? 1.5 : 1);
        events.push({
          bar: b, pitch: parts[0] === 'r' ? null : parts[0],
          code: code, dots: dots, beats: beats, tie: tie, idx: events.length
        });
      });
    }
    var play = [];
    var start = 0;
    var open = null;
    events.forEach(function (ev) {
      if (ev.pitch) {
        if (open && open.pitch === ev.pitch) {
          open.beats += ev.beats;
          open.covers.push(ev.idx);
        } else {
          open = null;
          var p = { pitch: ev.pitch, beats: ev.beats, start: start, covers: [ev.idx] };
          play.push(p);
          if (ev.tie) open = p;
        }
        if (!ev.tie) open = null;
      } else {
        open = null;
      }
      start += ev.beats;
    });
    return { events: events, play: play, totalBeats: start };
  }

  function byId(id) {
    for (var i = 0; i < SONGS.length; i++) if (SONGS[i].id === id) return SONGS[i];
    return null;
  }

  OQ.songs = { SONGS: SONGS, LEN: LEN, parse: parse, byId: byId };
})(typeof window !== 'undefined' ? window : globalThis);
