const path = require('path');
const dir = process.argv[2];
['fingering','songs','pitch'].forEach(f => require(path.join(dir,'js',f+'.js')));
const { fingering: F, songs: S, pitch: P } = globalThis.OQ;
let bad = 0;
// 1. songs: range, fingering, bar lengths
for (const s of S.SONGS) {
  const need = s.time[0] * 4 / s.time[1];
  const all = S.parse(s);
  const perBar = {};
  for (const ev of all.events) {
    perBar[ev.bar] = (perBar[ev.bar]||0) + ev.beats;
    if (ev.pitch && !F.NOTES[ev.pitch]) { console.log('NO FINGERING', s.id, ev.pitch); bad++; }
  }
  for (const b in perBar) if (Math.abs(perBar[b]-need) > 1e-9) { console.log('BAR LENGTH', s.id, 'bar', +b+1, perBar[b], 'want', need); bad++; }
  const ps = [...new Set(all.play.map(p=>p.pitch))].sort((a,b)=>F.NOTES[a].midi-F.NOTES[b].midi);
  console.log(s.id.padEnd(13), `${s.time.join('/')}`, `${s.bars.length} bars`, `${all.play.length} notes`, ps.join(' '));
  for (const ph of (s.phrases||[])) S.parse(s, ph.from, ph.to);
}
// 2. fingerings unique
const seen = {};
for (const id of F.ORDER) { const k = F.NOTES[id].closed.slice().sort().join(','); if (seen[k]) { console.log('DUP', id, seen[k]); bad++; } seen[k]=id; if (F.matchNote(F.NOTES[id].closed)!==id) {bad++; console.log('MATCH FAIL', id);} }
console.log(F.ORDER.map(id => `${id}:${F.NOTES[id].closed.length}`).join(' '));
// 3. pitch detector on synthetic ocarina-like tones
function tone(freq, sr, n, noise=0.02) { const b = new Float32Array(n); const ph=Math.random()*6; for (let i=0;i<n;i++){ const t=i/sr; b[i]=0.3*Math.sin(2*Math.PI*freq*t+ph)+0.04*Math.sin(4*Math.PI*freq*t)+0.012*Math.sin(6*Math.PI*freq*t)+noise*(Math.random()*2-1);} return b; }
let tests=0, fails=0, worst=0;
for (const sr of [44100, 48000]) for (const id of F.ORDER) for (const cents of [-40,-20,0,20,40]) {
  const f = F.NOTES[id].freq * Math.pow(2, cents/1200);
  const r = P.detect(tone(f, sr, 2048), sr); tests++;
  if (!r) { fails++; console.log('NO DETECT', id, cents, sr); continue; }
  const d = P.describe(r.freq); const err = Math.abs(d.cents - cents); worst = Math.max(worst, err);
  if (d.id !== id || err > 6) { fails++; console.log('WRONG', id, cents, sr, d, r.freq.toFixed(1)); }
}
console.log(`pitch tests: ${tests}, fails: ${fails}, worst cents error: ${worst}`);
console.log('silence ->', P.detect(new Float32Array(2048), 44100), ' noise ->', P.detect(Float32Array.from({length:2048},()=>Math.random()*0.4-0.2), 44100));
// a voice-like low hum (150 Hz) should not be reported as an ocarina note... report what happens
const hum = P.detect(tone(150, 44100, 2048), 44100); console.log('150Hz hum ->', hum && hum.freq.toFixed(1));
process.exit(bad||fails ? 1 : 0);
