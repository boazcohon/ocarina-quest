/* Drawings: the quest map, a picture for each song, the song seals and the
   hands picture. Everything here is original line art, drawn in code in one
   style: brown ink with a few flat washes, as if on parchment. */
(function (root) {
  'use strict';
  var OQ = (root.OQ = root.OQ || {});
  var F = OQ.fingering;

  function P(cls, d) { return '<path class="ar ' + cls + '" d="' + d + '"/>'; }
  function C(cls, x, y, r) { return '<circle class="ar ' + cls + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  function E(cls, x, y, rx, ry) { return '<ellipse class="ar ' + cls + '" cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>'; }
  function r1(n) { return Math.round(n * 10) / 10; }

  // ------------------------------------------------------------ map places
  /* Each place is drawn standing on the point (0, 0), growing upward.
     top is how high the drawing reaches, so a marker can sit above it. */
  var PLACE = {
    workshop: {
      top: -92,
      art: P('ar-t', 'M-30 0V-34H30V0Z') + P('ar-r', 'M-40 -32Q0 -80 40 -32Z') + P('ar-s', 'M17 -52V-70H27V-45Z') +
        P('ar-d', 'M-18 0V-17Q-10 -26 -2 -17V0Z') + C('ar-b', 16, -17, 6) + P('ar-thin', 'M10 -17H22M16 -23V-11') +
        P('ar-thin', 'M22 -74q-6 -6 0 -11q5 -5 1 -9')
    },
    forest: {
      top: -80,
      art: P('', 'M-30 0V-20') + C('ar-g', -30, -34, 17) + P('', 'M32 0V-14') + C('ar-g', 32, -27, 15) +
        P('', 'M0 -24V0') + P('ar-g2', 'M0 -80L15 -50H8L21 -24H-21L-8 -50H-15Z') +
        P('ar-g', 'M-58 0q1 -11 9 -8q4 -8 10 -1q7 0 5 9Z')
    },
    hilltop: {
      top: -80,
      art: P('ar-g', 'M-56 0Q-34 -54 0 -54Q34 -54 56 0Z') + P('ar-thin', 'M-30 -14q5 -9 12 -12M14 -26q8 3 12 11M-6 -36q6 -3 12 0') +
        P('', 'M0 -54V-80') + P('ar-r', 'M0 -80L17 -74L0 -68Z')
    },
    stones: {
      top: -42,
      art: P('ar-b', 'M-58 -20C-38 -32 -18 -12 2 -22C22 -32 40 -16 58 -24L58 6C40 14 22 -2 2 8C-18 18 -38 -2 -58 10Z') +
        E('ar-s', -36, -6, 9, 5) + E('ar-s', -12, -4, 9, 5) + E('ar-s', 12, -8, 9, 5) + E('ar-s', 36, -8, 9, 5) +
        P('ar-thin', 'M-46 -27v-14M-41 -28v-9M45 -24v-13M-25 5q4 -3 8 0M21 4q4 -3 8 0')
    },
    cave: {
      top: -70,
      art: P('ar-s', 'M-54 0C-54 -40 -32 -66 -4 -68C26 -70 54 -44 54 0Z') + P('ar-k', 'M-17 0V-20C-17 -42 17 -42 17 -20V0Z') +
        P('ar-thin', 'M-38 -22l8 -6M30 -40l8 6M-22 -50l6 4M36 -14l6 -3')
    },
    library: {
      top: -86,
      art: P('ar-s', 'M14 0V-28H44V0Z') + P('ar-b2', 'M10 -28L29 -44L48 -28Z') + P('ar-s', 'M-24 0V-50H14V0Z') +
        P('ar-b2', 'M-30 -50L-5 -86L20 -50Z') + P('ar-d', 'M-12 0V-13Q-5 -21 2 -13V0Z') +
        P('ar-p', 'M-18 -30v-8q4 -5 8 0v8Z') + P('ar-p', 'M0 -30v-8q4 -5 8 0v8Z') +
        P('ar-p ar-thin', 'M21 -8V-18q4 -3 8 0q4 -3 8 0V-8q-4 -3 -8 0q-4 -3 -8 0Z') + P('ar-thin', 'M29 -18V-8')
    },
    hall: {
      top: -80,
      art: P('ar-s', 'M-48 0H48V-5H-48Z') + P('ar-s', 'M-42 -5H42V-10H-42Z') +
        [-35, -15, 5, 25].map(function (x) { return P('ar-p', 'M' + x + ' -10V-44H' + (x + 10) + 'V-10Z'); }).join('') +
        P('ar-s', 'M-44 -44H44V-51H-44Z') + P('ar-r', 'M-48 -51L0 -80L48 -51Z') + C('ar-y', 0, -61, 5)
    },
    summit: {
      top: -94,
      art: P('ar-s', 'M-58 0L-24 -54L-8 -34L14 -80L58 0Z') + P('ar-p', 'M14 -80L1 -53L8 -58L14 -50L21 -58L28 -52Z') +
        P('ar-p', 'M-24 -54L-33 -40L-26 -43L-21 -37L-16 -44Z') + P('ar-thin', 'M-6 -14l8 -12M30 -20l-6 -12') +
        P('', 'M14 -80V-94') + P('ar-y', 'M14 -94L28 -89L14 -84Z')
    }
  };

  function tuft(x, y) { return 'M' + x + ' ' + y + 'q-2 -7 -5 -9M' + x + ' ' + y + 'q0 -8 1 -11M' + x + ' ' + y + 'q3 -6 6 -8'; }
  function bird(x, y) { return 'M' + x + ' ' + y + 'q4 -5 8 0q4 -5 8 0'; }
  function compass(x, y, r) {
    var k = r * 0.22;
    return '<g transform="translate(' + x + ' ' + y + ')">' + C('ar-thin ar-soft', 0, 0, r) +
      P('ar-thin ar-soft ar-p', 'M0 ' + (-r - 6) + 'L' + k + ' ' + (-k) + 'L' + (r + 6) + ' 0L' + k + ' ' + k + 'L0 ' + (r + 6) +
        'L' + (-k) + ' ' + k + 'L' + (-r - 6) + ' 0L' + (-k) + ' ' + (-k) + 'Z') +
      '<text class="map-n" y="' + (-r - 10) + '" text-anchor="middle">N</text></g>';
  }

  /* Two arrangements of the same eight places: a wide sheet for big screens
     and a tall one for phones. pts are the spots where each place stands;
     segs are the bends of the trail between one place and the next. */
  var ORDER = ['workshop', 'forest', 'hilltop', 'stones', 'cave', 'library', 'hall', 'summit'];
  var SHEET = {
    wide: {
      w: 960, h: 424,
      pts: [[110, 150], [330, 170], [560, 135], [810, 165], [850, 365], [620, 345], [390, 375], [150, 350]],
      segs: [[180, 152, 260, 168], [400, 172, 490, 137], [640, 137, 730, 163], [905, 167, 935, 367],
        [780, 367, 700, 347], [550, 347, 470, 373], [310, 377, 240, 352]],
      decor: P('ar-thin ar-soft', [tuft(215, 300), tuft(480, 262), tuft(725, 255), tuft(52, 262), tuft(700, 62), tuft(452, 70),
        tuft(520, 408), tuft(930, 400), bird(236, 58), bird(262, 70), bird(660, 232)].join('')) + compass(902, 62, 20)
    },
    tall: {
      w: 400, h: 640,
      pts: [[105, 125], [295, 135], [295, 290], [105, 280], [105, 435], [295, 445], [295, 600], [105, 590]],
      segs: [[170, 127, 230, 133], [385, 137, 385, 292], [230, 292, 170, 282], [15, 282, 15, 437],
        [170, 437, 230, 443], [385, 447, 385, 602], [230, 602, 170, 592]],
      decor: P('ar-thin ar-soft', [tuft(62, 208), tuft(200, 215), tuft(200, 530), tuft(30, 520),
        bird(184, 46), bird(206, 58)].join('')) + compass(200, 366, 17)
    }
  };

  /* stages: [{ id, title, state: 'done' | 'open' | 'locked', here, sel }] */
  function map(stages, tall) {
    var sh = tall ? SHEET.tall : SHEET.wide;
    var s = '<svg class="map" viewBox="0 0 ' + sh.w + ' ' + sh.h + '" role="group" aria-label="Quest map. Pick a place to see its lessons.">';
    s += sh.decor;
    sh.segs.forEach(function (c, i) {
      var a = sh.pts[i], b = sh.pts[i + 1];
      s += '<path class="trail-seg' + (stages[i].state === 'done' ? ' is-walked' : '') + '" d="M' + a[0] + ' ' + a[1] +
        'C' + c[0] + ' ' + c[1] + ' ' + c[2] + ' ' + c[3] + ' ' + b[0] + ' ' + b[1] + '"/>';
    });
    stages.forEach(function (st, i) {
      var pl = PLACE[st.id] || PLACE[ORDER[i]];
      var pt = sh.pts[i];
      var says = st.title + '. ' + (st.state === 'done' ? 'Finished.' : st.state === 'locked' ? 'Not open yet.' : st.here ? 'You are here.' : 'Open.');
      s += '<g class="place is-' + st.state + (st.here ? ' is-here' : '') + '" transform="translate(' + pt[0] + ' ' + pt[1] + ')" ' +
        'data-stage="' + st.id + '" role="button" tabindex="0" aria-controls="place" aria-pressed="' + !!st.sel + '" aria-label="' + says + '">' +
        '<rect class="place-hit" x="-64" y="' + (pl.top - 6) + '" width="128" height="' + (36 - pl.top) + '" rx="10"/>' +
        '<ellipse class="place-ground" cx="0" cy="2" rx="58" ry="9"/>' +
        '<g class="place-art">' + pl.art + '</g>' +
        '<text class="place-name" y="24" text-anchor="middle">' + st.title + '</text>';
      if (st.state === 'done') {
        s += '<g class="place-badge" transform="translate(-46 -64)"><circle r="10"/><path d="M-4.5 0.5l3 3.2 6 -6.6"/></g>';
      }
      if (st.here) {
        s += '<g transform="translate(0 ' + (pl.top - 5) + ')"><g class="place-pin"><path d="M0 0C-9 -10 -9 -22 0 -22C9 -22 9 -10 0 0Z"/><circle cy="-13.5" r="3"/></g></g>';
      }
      s += '</g>';
    });
    return s + '</svg>';
  }

  // ------------------------------------------------------------ song pictures
  function star(x, y, r) {
    return 'M' + x + ' ' + (y - r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) +
      'Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z';
  }
  function T(tr, inner) { return '<g transform="' + tr + '">' + inner + '</g>'; }
  function spokes(cx, cy, r0, r1x, from, to, step) {
    var d = '';
    for (var deg = from; deg <= to; deg += step) {
      var a = deg * Math.PI / 180;
      d += 'M' + r1(cx + r0 * Math.cos(a)) + ' ' + r1(cy + r0 * Math.sin(a)) + 'L' + r1(cx + r1x * Math.cos(a)) + ' ' + r1(cy + r1x * Math.sin(a));
    }
    return d;
  }
  // a ring of leaves
  function wreath(cx, cy, r, n) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var deg = (i / n) * 360;
      var a = deg * Math.PI / 180;
      out += T('translate(' + r1(cx + r * Math.cos(a)) + ' ' + r1(cy + r * Math.sin(a)) + ') rotate(' + r1(deg + 62) + ')',
        P(i % 2 ? 'ar-g2' : 'ar-g', 'M-2 0Q6 -7 14 0Q6 7 -2 0Z') + P('ar-thin', 'M1 0H10'));
    }
    return out;
  }
  // a sun with pointed rays, long and short in turn
  function pointed(cx, cy, n) {
    var d = '';
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, w = Math.PI / n * 0.62, tip = i % 2 ? 26 : 34;
      d += 'M' + r1(cx + 17 * Math.cos(a - w)) + ' ' + r1(cy + 17 * Math.sin(a - w)) + 'L' + r1(cx + tip * Math.cos(a)) + ' ' + r1(cy + tip * Math.sin(a)) +
        'L' + r1(cx + 17 * Math.cos(a + w)) + ' ' + r1(cy + 17 * Math.sin(a + w)) + 'Z';
    }
    return d;
  }
  function drop(x, y) { return 'M' + x + ' ' + y + 'q-4.500 7 0 9q4.500 -2 0 -9Z'; }
  function sail(deg) {
    return T('rotate(' + deg + ' 74 36)', P('', 'M74 36V8') + P('ar-p', 'M74 8H82V28H74Z') + P('ar-thin', 'M74 15H82M74 21.500H82M78 8V28'));
  }

  /* Three pictures to choose from for each song. The first is the one the
     page starts with. name is the song's seal. */
  var SONG = {
    saria: { name: 'Leaf', opts: [
      { label: 'Wreath', says: 'A wreath of leaves and berries, tied with a bow, around two music notes',
        art: P('ar-y ar-thin', star(96, 14, 4.5) + star(24, 16, 3.5) + star(104, 58, 3) + star(14, 60, 3)) +
          C('ar-thin ar-soft', 60, 40, 27) + wreath(60, 40, 27, 13) +
          C('ar-r', 60, 13, 2.4) + C('ar-r', 87, 40, 2.4) + C('ar-r', 33, 40, 2.4) + C('ar-r', 79, 21, 2) + C('ar-r', 41, 21, 2) +
          P('ar-r', 'M60 67l-7 13l6 -3l1 5ZM60 67l7 13l-6 -3l-1 5Z') + P('ar-r', 'M60 67l-12 -6v12ZM60 67l12 -6v12Z') + C('ar-r', 60, 67, 3) +
          P('', 'M56 50V30L72 26V46') + P('ar-k', 'M56 30L72 26V31L56 35Z') +
          T('rotate(-18 51 50)', E('ar-k', 51, 50, 5.5, 4)) + T('rotate(-18 67 46)', E('ar-k', 67, 46, 5.5, 4)) },
      { label: 'Clearing', says: 'A forest clearing with fireflies and a mushroom',
        art: P('ar-g ar-pale', 'M4 76Q60 62 116 76V82H4Z') +
          C('ar-g ar-pale', 66, 40, 11) + P('ar-soft', 'M66 51V68') +
          P('ar-d', 'M23 74C26 60 25 50 24 40H34C33 50 32 60 37 74Z') +
          P('ar-g', 'M10 40C2 30 10 16 22 18C26 6 46 8 46 20C58 22 56 40 44 42C36 48 18 48 10 40Z') +
          P('', 'M92 52V73') + P('ar-g2', 'M92 8L104 30H98L109 52H75L86 30H80Z') +
          P('ar-p', 'M57 72v7h6v-7Z') + P('ar-r', 'M50 72q0 -9 10 -9q10 0 10 9Z') + C('ar-p ar-thin', 56, 68, 1.3) + C('ar-p ar-thin', 63, 67, 1.3) +
          C('ar-y ar-thin', 60, 26, 2.4) + C('ar-y ar-thin', 75, 16, 2) + C('ar-y ar-thin', 52, 12, 1.8) +
          P('ar-thin ar-soft', 'M54 31q3 -1 4 -3M70 20q2 -1 3 -3M47 16q2 -1 3 -3') },
      { label: 'Sprig', says: 'A leafy sprig growing from a tree stump',
        art: P('ar-thin ar-soft', 'M8 72Q60 64 112 72') +
          P('ar-soft', 'M26 70V54') + C('ar-g ar-pale', 26, 40, 16) + P('ar-soft', 'M96 70V58') + C('ar-g ar-pale', 96, 46, 13) +
          P('ar-t', 'M46 72V57Q60 50 74 57V72Z') + E('ar-p ar-thin', 60, 57, 14, 4.5) +
          P('', 'M60 56C58 42 62 32 70 22') +
          P('ar-g', 'M61 42q-13 -1 -16 -12q13 0 16 12Z') + P('ar-g', 'M64 33q13 -3 15 -14q-13 1 -15 14Z') +
          P('ar-g', 'M70 22q0 -11 9 -15q2 11 -9 15Z') }
    ] },
    epona: { name: 'Horseshoe', opts: [
      { label: 'Horse', says: 'A horse looking over a field fence on a sunny day',
        art: C('ar-y', 20, 18, 8) + P('', spokes(20, 18, 11.5, 16, 0, 330, 45)) +
          P('ar-g ar-pale', 'M4 62Q30 44 58 56Q88 42 116 52V66H4Z') + P('ar-soft', 'M104 52V42') + C('ar-g ar-pale', 104, 36, 9) +
          P('ar-thin ar-soft', bird(84, 14)) +
          P('ar-h', 'M36 78C38 58 44 42 57 31L58 19L66 28C77 30 86 39 92 51C94 56 91 60 87 60C82 60 80 55 75 53C69 53 66 58 65 64C64 70 64 74 64 78Z') +
          P('ar-d', 'M58 29C48 35 40 47 35 63C32 58 33 52 37 47C34 45 36 41 41 39C39 36 43 33 47 33C48 29 53 27 58 29Z') +
          P('ar-d', 'M58 29q7 -2 10 4q-6 -1 -9 3Z') + P('ar-thin', 'M60.500 22l1.500 6M82 44q3 5 2 10') +
          C('ar-k', 73, 39, 1.9) + C('ar-k', 88, 54, 1.1) +
          P('ar-t', 'M4 64H116V69H4Z') + P('ar-t', 'M4 74H116V79H4Z') + P('ar-t', 'M12 58H19V82H12Z') + P('ar-t', 'M100 58H107V82H100Z') +
          P('ar-thin ar-soft', 'M26 66.500h12M70 66.500h16M42 76.500h14M84 76.500h10' + tuft(24, 83) + tuft(94, 83)) },
      { label: 'Horseshoe', says: 'A horseshoe in the grass with clover',
        art: P('ar-thin ar-soft', 'M6 74Q60 68 114 74') +
          P('ar-c', 'M36 72V38A24 24 0 0 1 84 38V72H71V38A11 11 0 0 0 49 38V72Z') +
          C('ar-k', 42.5, 44, 1.5) + C('ar-k', 42.5, 56, 1.5) + C('ar-k', 77.5, 44, 1.5) + C('ar-k', 77.5, 56, 1.5) + C('ar-k', 47, 27, 1.5) + C('ar-k', 73, 27, 1.5) +
          P('', 'M20 78V68M100 78V66') +
          C('ar-g', 15.5, 65, 4.5) + C('ar-g', 24.5, 65, 4.5) + C('ar-g', 20, 59, 4.5) +
          C('ar-g', 95.5, 63, 4.5) + C('ar-g', 104.5, 63, 4.5) + C('ar-g', 100, 57, 4.5) +
          P('ar-thin ar-soft', [tuft(32, 78), tuft(60, 80), tuft(90, 79), tuft(10, 79)].join('')) },
      { label: 'Barn', says: 'A red barn and silo among the hills',
        art: P('ar-g ar-pale', 'M4 76Q34 56 62 70Q90 54 116 72V82H4Z') +
          P('ar-s', 'M82 72V40H95V72Z') + P('ar-b2', 'M82 40Q88.500 28 95 40Z') + P('ar-thin', 'M82 50H95M82 60H95') +
          P('ar-r', 'M38 72V46L58 30L78 46V72Z') + P('ar-d', 'M34 49L58 25L82 49L78 52L58 32L38 52Z') +
          P('ar-p', 'M50 72V54H66V72Z') + P('ar-thin', 'M50 54L66 72M66 54L50 72') + C('ar-p', 58, 43, 3.6) +
          P('ar-t', 'M4 70H32V73.500H4Z') + P('ar-t', 'M9 65H12.500V80H9Z') + P('ar-t', 'M24 65H27.500V80H24Z') +
          P('ar-thin ar-soft', bird(12, 20) + bird(98, 16)) }
    ] },
    zelda: { name: 'Crown', opts: [
      { label: 'Tower', says: 'A stone tower with a lit window on a hill, under a crescent moon and stars',
        art: P('ar-y', 'M94 10A19 19 0 1 0 104 40A15 15 0 1 1 94 10Z') +
          P('ar-y ar-thin', star(64, 16, 6) + star(54, 36, 3.5) + star(80, 50, 3) + star(12, 16, 3.5) + star(110, 58, 2.5)) +
          P('ar-thin ar-soft', 'M68 30q8 -4 16 0M94 50q7 -3 14 0') +
          P('ar-g ar-pale', 'M4 78Q44 62 116 76V82H4Z') +
          P('', 'M9 76V70') + P('ar-g2', 'M9 54L16 72H2Z') +
          P('ar-s', 'M50 75V52H63V75Z') + P('ar-b2', 'M47 52L56.500 37L66 52Z') + P('ar-y ar-thin', 'M54.500 64v-4q2 -2.500 4 0v4Z') +
          P('ar-s', 'M22 76V42H18V32H25V37H31V32H38V37H44V32H51V42H47V76Z') +
          P('ar-thin ar-soft', 'M25 48h6M37 56h6M25 62h4M40 68h4') +
          P('ar-d', 'M30 76V65Q34.500 59 39 65V76Z') + P('ar-y', 'M31 53v-6q3.500 -4 7 0v6Z') +
          P('', 'M34.500 32V19') + P('ar-r', 'M34.500 19L46 23L34.500 27Z') },
      { label: 'Crown', says: 'A golden crown on a cushion under the stars',
        art: P('ar-y ar-thin', star(14, 22, 5) + star(106, 18, 4.5) + star(102, 42, 3) + star(22, 44, 3)) +
          P('', 'M27 66l-7 4M93 66l7 4') + C('ar-y', 18, 71.5, 2.6) + C('ar-y', 102, 71.5, 2.6) +
          P('ar-r', 'M26 66C24 56 34 54 60 54C86 54 96 56 94 66C96 76 86 78 60 78C34 78 24 76 26 66Z') +
          P('ar-y', 'M36 58L31 28L46 41L60 19L74 41L89 28L84 58Z') + P('ar-thin', 'M35 51H85') +
          C('ar-b', 60, 44, 3.4) + C('ar-r', 46, 46, 2.5) + C('ar-r', 74, 46, 2.5) +
          C('ar-p', 31, 27, 2.6) + C('ar-p', 60, 18, 2.9) + C('ar-p', 89, 27, 2.6) },
      { label: 'Castle', says: 'A castle with three towers on a starry night',
        art: P('ar-y', 'M100 8A14 14 0 1 0 109 30A11 11 0 1 1 100 8Z') + P('ar-y ar-thin', star(16, 18, 4.5) + star(38, 10, 3) + star(76, 12, 3.5)) +
          P('ar-thin ar-soft', 'M6 76H114') +
          P('ar-s', 'M36 76V56H76V76Z') +
          P('ar-s', 'M20 76V46H38V76Z') + P('ar-b2', 'M17 46L29 26L41 46Z') + P('ar-s', 'M74 76V46H92V76Z') + P('ar-b2', 'M71 46L83 26L95 46Z') +
          P('ar-s', 'M46 76V36H42V27H47.500V31H53V27H59V31H64.500V27H70V36H66V76Z') +
          P('ar-d', 'M51 76V64Q56 57 61 64V76Z') + P('ar-p', 'M54 49v-6q2 -3 4 0v6Z') +
          P('ar-p', 'M27 60v-5q2 -3 4 0v5Z') + P('ar-p', 'M81 60v-5q2 -3 4 0v5Z') +
          P('', 'M56 27V14') + P('ar-r', 'M56 14L66 17L56 20Z') }
    ] },
    sun: { name: 'Sun', opts: [
      { label: 'Sunrise', says: 'The sun rising behind green hills, with clouds and a lone tree',
        art: C('ar-y', 60, 52, 19) + P('', spokes(60, 52, 25, 36, 200, 340, 20)) + P('ar-thin', spokes(60, 52, 25, 30, 210, 330, 20)) +
          P('ar-p ar-thin', 'M8 30q0 -6 7 -6q3 -6 10 -3q7 -1 7 5q4 1 3 4H10Z') + P('ar-p ar-thin', 'M88 20q0 -5 6 -5q3 -5 9 -2q6 0 6 4q3 1 2 3H90Z') +
          P('ar-thin ar-soft', bird(98, 40)) +
          P('ar-g', 'M4 78Q30 44 58 66Q88 40 116 70V78Z') + P('ar-thin', 'M22 68q5 -8 12 -10M82 62q8 -6 14 -4') +
          P('', 'M27 60V51') + C('ar-g2', 27, 46, 6.5) +
          P('ar-g2', 'M4 84V77Q34 68 62 77Q92 70 116 77V84Z') + P('ar-thin', tuft(44, 80) + tuft(92, 79)) },
      { label: 'Day and night', says: 'A circle that is half sun and half night sky',
        art: P('ar-y', 'M60 19A23 23 0 0 0 60 65Z') + P('ar-b2', 'M60 19A23 23 0 0 1 60 65Z') +
          P('', spokes(60, 42, 28, 38, 110, 250, 20)) +
          P('ar-p ar-thin', 'M71 31A9.500 9.500 0 1 0 76 48A7.500 7.500 0 1 1 71 31Z') +
          P('ar-y ar-thin', star(98, 22, 5) + star(104, 46, 3.5) + star(94, 64, 4) + star(66, 56, 2.2)) },
      { label: 'Bright sun', says: 'A big sun with pointed rays above the clouds',
        art: P('ar-y', pointed(60, 38, 16)) + C('ar-y', 60, 38, 15) +
          P('ar-p', 'M6 78C2 70 10 64 18 67C20 58 34 58 37 66C46 63 52 70 48 78Z') +
          P('ar-p', 'M72 78C68 71 76 66 82 69C85 61 98 61 100 68C109 66 116 72 112 78Z') }
    ] },
    time: { name: 'Hourglass', opts: [
      { label: 'Hourglass', says: 'An hourglass in a wooden stand, with sand running, in front of a clock face',
        art: C('ar-thin ar-soft', 60, 42, 37) + P('ar-thin ar-soft', spokes(60, 42, 31, 36, 0, 330, 30)) +
          E('ar-c ar-thin', 60, 79, 27, 2.6) +
          P('ar-b ar-pale', 'M46 14C46 34 58 38 58 43C58 48 46 52 46 70H74C74 52 62 48 62 43C62 38 74 34 74 14Z') +
          P('ar-y', 'M50 25H70C68 33 62 36 60 41C58 36 52 33 50 25Z') + P('ar-y', 'M48.500 70Q60 52 71.500 70Z') +
          P('ar-thin', 'M60 43V50') + C('ar-y ar-thin', 60, 53, 1) + C('ar-y ar-thin', 60, 57, 1) +
          P('ar-thin ar-soft', 'M50.500 17q-1 8 4 14') +
          P('ar-t', 'M39 14H43.500V70H39Z') + P('ar-t', 'M76.500 14H81V70H76.500Z') + P('ar-thin', 'M39 30h4.500M39 54h4.500M76.500 30h4.500M76.500 54h4.500') +
          P('ar-t', 'M35 8H85V14H35Z') + P('ar-t', 'M35 70H85V76H35Z') },
      { label: 'Clock tower', says: 'A stone clock tower between two trees',
        art: P('ar-thin ar-soft', 'M6 78H114' + bird(14, 18) + bird(92, 24)) +
          P('ar-soft', 'M24 78V66') + C('ar-g ar-pale', 24, 56, 13) + P('ar-soft', 'M98 78V68') + C('ar-g ar-pale', 98, 60, 11) +
          P('ar-s', 'M45 78V30H75V78Z') + P('ar-b2', 'M41 30L60 6L79 30Z') + P('', 'M60 6V1') +
          C('ar-p', 60, 45, 10) + P('', 'M60 45V38.500M60 45L65.500 48') + P('ar-thin', spokes(60, 45, 7.5, 9, 0, 330, 30)) +
          P('ar-d', 'M54 78V67Q60 60 66 67V78Z') + P('ar-thin ar-soft', 'M48 62h6M66 62h6M49 34h5M67 34h5') },
      { label: 'Sundial', says: 'A sundial on a stone stand in the sunshine',
        art: C('ar-y', 22, 20, 8.5) + P('', spokes(22, 20, 12, 17, 0, 330, 45)) +
          P('ar-s', 'M44 78H76V82.500H44Z') + P('ar-s', 'M51 78V58H69V78Z') +
          E('ar-p', 60, 54, 36, 10.5) + P('ar-thin', 'M27 54h5M33 48l4 2M44 45l2.500 3M76 45l-2.500 3M87 48l-4 2M93 54h-5') +
          P('ar-c ar-thin', 'M60 54L33 58.500L60 57Z') + P('ar-y', 'M60 55V26L84 55Z') }
    ] },
    storms: { name: 'Storm', opts: [
      { label: 'Storm cloud', says: 'Two storm clouds with heavy rain, a lightning bolt and splashes',
        art: P('ar-b2', 'M58 40C46 40 46 24 58 22C62 9 84 8 89 20C100 16 113 24 109 36C116 38 114 46 106 46H62Z') +
          P('ar-c', 'M26 48C10 48 8 28 24 26C26 10 50 6 58 19C70 8 92 14 90 32C106 32 106 48 90 48Z') +
          P('ar-thin ar-soft', 'M32 36q6 -7 15 -3M62 31q8 -7 17 -1') +
          P('', 'M24 55l-4 10M36 55l-4 10M48 55l-4 10M80 55l-4 10M92 55l-4 10M104 54l-4 10M30 69l-3 7M42 69l-3 7M86 69l-3 7M98 69l-3 7') +
          P('ar-y', 'M63 46L52 62H61L54 80L75 57H65L71 46Z') +
          P('ar-thin', 'M14 81q3 -4 6 0M34 82q3 -4 6 0M78 82q3 -4 6 0M100 81q3 -4 6 0') },
      { label: 'Windmill', says: 'A windmill turning in the rain',
        art: P('ar-thin ar-soft', 'M6 78H114') +
          P('ar-c', 'M10 28C1 28 1 15 11 15C13 5 29 3 33 11C41 7 50 13 46 21C52 23 50 28 45 28Z') +
          P('', 'M12 36l-4 10M24 36l-4 10M36 36l-4 10M18 52l-3 8M32 52l-3 8M106 34l-4 10M112 54l-3 8') +
          P('ar-s', 'M60 78L66 38H82L88 78Z') + P('ar-r', 'M64 38Q74 23 84 38Z') +
          P('ar-d', 'M70 78V68Q74 63 78 68V78Z') + C('ar-p', 74, 54, 3) +
          sail(22) + sail(112) + sail(202) + sail(292) + C('ar-k', 74, 36, 2.4) },
      { label: 'Wind and rain', says: 'Swirls of wind carrying raindrops and leaves',
        art: P('', 'M16 34C34 12 84 10 98 28C108 42 86 54 68 47C55 42 58 28 70 31') +
          P('', 'M104 58C88 74 44 76 28 64C19 55 32 45 45 52') +
          P('ar-thin ar-soft', 'M8 48q10 -5 20 -2M92 70q10 2 18 -3M40 22q10 -5 22 -4') +
          P('ar-b', drop(24, 12) + drop(50, 56) + drop(88, 40) + drop(106, 14) + drop(12, 62)) +
          P('ar-g', 'M78 62q7 -6 13 -2q-6 6 -13 2Z') + P('ar-g2', 'M34 40q-3 -8 3 -12q4 7 -3 12Z') }
    ] }
  };

  function song(tune, k) {
    var o = SONG[tune].opts[k] || SONG[tune].opts[0];
    return '<svg class="pic" viewBox="0 0 120 84" role="img" aria-label="' + o.says + '">' + o.art + '</svg>';
  }

  // ------------------------------------------------------------ seals
  /* A wax seal for each song. tier 0 is an empty outline, 1 is pressed in
     red wax, 2 is gold with a ribbon. inner is the song's little emblem,
     drawn on a 24 by 24 grid. */
  var WAX = (function () {
    var pts = [], n = 12, d = '';
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, r = i % 2 ? 23.2 : 25.4;
      pts.push([32 + r * Math.cos(a), 28 + r * Math.sin(a)]);
    }
    function mid(a, b) { return [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2)]; }
    var m = mid(pts[n - 1], pts[0]);
    d = 'M' + m[0] + ' ' + m[1];
    for (var j = 0; j < n; j++) {
      var q = mid(pts[j], pts[(j + 1) % n]);
      d += 'Q' + r1(pts[j][0]) + ' ' + r1(pts[j][1]) + ' ' + q[0] + ' ' + q[1];
    }
    return d + 'Z';
  })();
  function seal(inner, tier) {
    var s = '<svg class="seal seal-' + tier + '" viewBox="0 0 64 66" aria-hidden="true">';
    if (!tier) {
      s += '<circle class="seal-empty" cx="32" cy="28" r="23"/>';
    } else {
      if (tier > 1) s += '<path class="seal-ribbon" d="M25 44L17 64L25 59L30 64L33 48ZM39 44L47 64L39 59L34 64L31 48Z"/>';
      s += '<path class="seal-wax" d="' + WAX + '"/><circle class="seal-ring" cx="32" cy="28" r="18.5"/>';
    }
    return s + '<g class="seal-ico" transform="translate(18.5 14.5) scale(1.125)">' + inner + '</g></svg>';
  }

  // ------------------------------------------------------------ hands
  /* The ocarina from above with both hands on it. The left palm faces the
     player, so those fingers curl over from the far side; the right palm
     faces away, so those fingers reach over from the near side. */
  var BODY =
    'M26 96 C24 52 104 26 188 38 C262 48 326 70 326 101 C326 124 272 138 204 144 ' +
    'L150 149 C146 162 138 176 131 186 C128 190 122 192 116 192 L100 192 ' +
    'C93 192 89 187 89 180 L89 150 C56 144 28 128 26 96 Z';
  var FINGERS = [
    ['LI', -0.36, -1, 100, 'pointer'], ['LM', -0.27, -1, 104, 'middle'], ['LR', -0.17, -1, 100, 'ring'], ['LP', -0.05, -1, 84, 'pinky'],
    ['RI', 0.30, 1, 118, 'pointer'], ['RM', 0.26, 1, 138, 'middle'], ['RR', 0.20, 1, 136, 'ring'], ['RP', 0.12, 1, 112, 'pinky']
  ];
  var LEFT_BACK = 'M-2 -72L2 -30C6 -8 24 6 50 4L140 2C164 2 180 -8 182 -26L184 -72';
  var RIGHT_BACK = 'M212 266L218 238C224 220 250 216 276 218C296 216 306 198 322 198C336 198 342 220 346 266';

  function hands() {
    var H = F.HOLES;
    var lines = '', creases = '', nails = '', words = '';
    FINGERS.forEach(function (f) {
      var h = H[f[0]], len = Math.sqrt(f[1] * f[1] + f[2] * f[2]);
      var dx = f[1] / len, dy = f[2] / len;
      var tx = h.x - dx * 3, ty = h.y - dy * 3;
      var bx = h.x + dx * f[3], by = h.y + dy * f[3];
      lines += 'M' + r1(tx) + ' ' + r1(ty) + 'L' + r1(bx) + ' ' + r1(by);
      [0.36, 0.66].forEach(function (k) {
        var mx = h.x + dx * f[3] * k, my = h.y + dy * f[3] * k;
        creases += 'M' + r1(mx + dy * 7) + ' ' + r1(my - dx * 7) + 'Q' + r1(mx - dx * 3) + ' ' + r1(my - dy * 3) + ' ' + r1(mx - dy * 7) + ' ' + r1(my + dx * 7);
      });
      var deg = Math.atan2(dy, dx) * 180 / Math.PI;
      var nx = h.x + dx * 5, ny = h.y + dy * 5;
      nails += '<ellipse class="hand-nail" cx="' + r1(nx) + '" cy="' + r1(ny) + '" rx="6.5" ry="7.5" transform="rotate(' + r1(deg) + ' ' + r1(nx) + ' ' + r1(ny) + ')"/>';
      // the finger's name runs along it, reading upward on both hands
      var left = f[2] < 0;
      var at = left ? 36 : 84;
      var wx = h.x + dx * at, wy = h.y + dy * at;
      words += '<text class="hand-word" x="' + r1(wx) + '" y="' + r1(wy) + '" dy="3.8" transform="rotate(' + r1(left ? deg : deg - 180) + ' ' + r1(wx) + ' ' + r1(wy) + ')">' + f[4] + '</text>';
    });
    return '<svg class="hands" viewBox="-12 -72 376 338" role="img" aria-label="An ocarina seen from above with both hands on it. The left-hand fingers curl over from the far side. The right-hand fingers reach over from the near side. Both thumbs are underneath.">' +
      '<path class="oc-body" d="' + BODY + '"/><path class="oc-shine" d="M52 70 C90 44 150 40 196 48"/><path class="oc-band" d="M91 156 L147 156"/>' +
      '<circle class="hole thumb open" cx="' + H.LT.x + '" cy="' + H.LT.y + '" r="9.5"/><circle class="hole thumb open" cx="' + H.RT.x + '" cy="' + H.RT.y + '" r="9.5"/>' +
      '<path class="hand-line" d="' + LEFT_BACK + 'Z' + RIGHT_BACK + 'Z"/><path class="hand-line hand-finger" d="' + lines + '"/>' +
      '<path class="hand-skin" d="' + LEFT_BACK + 'Z' + RIGHT_BACK + 'Z"/><path class="hand-skin hand-finger" d="' + lines + '"/>' +
      '<path class="hand-crease" d="' + creases + '"/>' + nails + words +
      '<text class="hand-name" x="92" y="-42" text-anchor="middle">left hand</text>' +
      '<text class="hand-name" x="282" y="252" text-anchor="middle">right hand</text>' +
      '<text class="oc-note" x="118" y="216" text-anchor="middle">both thumbs underneath</text>' +
      '</svg>';
  }

  OQ.art = {
    map: map, song: song, seal: seal, hands: hands,
    sealName: function (tune) { return SONG[tune].name; },
    songOptions: function (tune) { return SONG[tune].opts.map(function (o) { return o.label; }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
