// ---- Music theory data. Strings are listed thickest (low E) to thinnest (high e). ----
const LET = ["C","D","E","F","G","A","B"];
const LPC = [0,2,4,5,7,9,11];
const MAJ_STEPS = [0,2,4,5,7,9,11];
const ROOTS = ["C","Db","D","Eb","E","F","F#","G","Ab","A","Bb","B"];
const ROOT_ALT = { Db:"C#", Eb:"D#", "F#":"Gb", Ab:"G#", Bb:"A#" };

function pcOf(name) {
  let a = 0; for (const ch of name.slice(1)) a += ch === "#" ? 1 : -1;
  return (LPC[LET.indexOf(name[0])] + a + 120) % 12;
}
function parseLabel(label) {
  const m = label.match(/^([b#]*)(\d+)$/);
  const acc = m[1].split("").reduce((a, c) => a + (c === "#" ? 1 : -1), 0);
  const deg = +m[2];
  return { deg, semis: (MAJ_STEPS[(deg - 1) % 7] + acc + 120) % 12 };
}
function spell(root, label) {
  const { deg, semis } = parseLabel(label);
  const pc = (pcOf(root) + semis) % 12;
  const li = (LET.indexOf(root[0]) + deg - 1) % 7;
  let d = (pc - LPC[li] + 12) % 12; if (d > 6) d -= 12;
  return LET[li] + (d === 0 ? "" : d > 0 ? "#".repeat(d) : "b".repeat(-d));
}

// ---- Which name to use for a black-key note ----
// Db and C# are the same fret, but only one of them gives a sensible scale or chord. Db minor would need Fb and Bbb,
// and G# major would need an F double sharp, so nobody writes those. This picks the spelling with the fewest awkward names.
function spellCost(root, labels) {
  return labels.reduce((c, l) => {
    const n = spell(root, l), acc = n.length - 1;
    return c + acc + (acc > 1 ? 3 : 0) + (/^(E#|B#|Cb|Fb)$/.test(n) ? 1 : 0);
  }, 0);
}
function bestRoot(root, labels) {
  const base = ROOTS.find(r => pcOf(r) === pcOf(root)), alt = ROOT_ALT[base];
  return alt && spellCost(alt, labels) < spellCost(base, labels) ? alt : base;
}
// "Bbb" -> "A", "Fb" -> "E": the everyday name of an odd-looking note, or "" if the name is already an everyday one.
function plainName(n) { return n.length > 2 || /^(E#|B#|Cb|Fb)$/.test(n) ? ROOTS.find(r => pcOf(r) === pcOf(n)) : ""; }

const T = (g, id, sym, name, f) => ({ g, id, sym, name, f });
const CHORD_TYPES = [
  T("Triads", "maj", "", "Major", ["1","3","5"]),
  T("Triads", "min", "m", "Minor", ["1","b3","5"]),
  T("Triads", "5", "5", "Power chord", ["1","5"]),
  T("Triads", "sus2", "sus2", "Suspended 2nd", ["1","2","5"]),
  T("Triads", "sus4", "sus4", "Suspended 4th", ["1","4","5"]),
  T("Triads", "sus24", "sus2sus4", "Suspended 2nd and 4th", ["1","2","4","5"]),
  T("Triads", "dim", "dim", "Diminished", ["1","b3","b5"]),
  T("Triads", "aug", "aug", "Augmented", ["1","3","#5"]),
  T("Triads", "b5", "(b5)", "Major flat 5", ["1","3","b5"]),
  T("Added notes", "add9", "add9", "Add 9", ["1","3","5","9"]),
  T("Added notes", "madd9", "m(add9)", "Minor add 9", ["1","b3","5","9"]),
  T("Added notes", "add4", "add4", "Add 4", ["1","3","4","5"]),
  T("Added notes", "madd4", "m(add4)", "Minor add 4", ["1","b3","4","5"]),
  T("Triads", "mb6", "m(b6)", "Minor flat 6", ["1","b3","5","b6"]),
  T("Added notes", "add#11", "add#11", "Add sharp 11", ["1","3","5","#11"]),
  T("Sixths", "6", "6", "Major 6th", ["1","3","5","6"]),
  T("Sixths", "m6", "m6", "Minor 6th", ["1","b3","5","6"]),
  T("Sixths", "69", "6/9", "6/9", ["1","3","5","6","9"]),
  T("Sixths", "m69", "m6/9", "Minor 6/9", ["1","b3","5","6","9"]),
  T("Sixths", "6sus4", "6sus4", "6th suspended 4th", ["1","4","5","6"]),
  T("Sixths", "69#11", "6/9#11", "6/9 sharp 11", ["1","3","5","6","9","#11"]),
  T("Sevenths", "7", "7", "Dominant 7th", ["1","3","5","b7"]),
  T("Sevenths", "maj7", "maj7", "Major 7th", ["1","3","5","7"]),
  T("Sevenths", "m7", "m7", "Minor 7th", ["1","b3","5","b7"]),
  T("Sevenths", "mmaj7", "m(maj7)", "Minor major 7th", ["1","b3","5","7"]),
  T("Sevenths", "dim7", "dim7", "Diminished 7th", ["1","b3","b5","bb7"]),
  T("Sevenths", "m7b5", "m7b5", "Half-diminished", ["1","b3","b5","b7"]),
  T("Sevenths", "dimmaj7", "dim(maj7)", "Diminished major 7th", ["1","b3","b5","7"]),
  T("Sevenths", "7sus4", "7sus4", "7th suspended 4th", ["1","4","5","b7"]),
  T("Sevenths", "7sus2", "7sus2", "7th suspended 2nd", ["1","2","5","b7"]),
  T("Sevenths", "7b5", "7b5", "7th flat 5", ["1","3","b5","b7"]),
  T("Sevenths", "7#5", "7#5", "7th sharp 5 (augmented 7th)", ["1","3","#5","b7"]),
  T("Sevenths", "m7#5", "m7#5", "Minor 7th sharp 5", ["1","b3","#5","b7"]),
  T("Sevenths", "maj7b5", "maj7b5", "Major 7th flat 5", ["1","3","b5","7"]),
  T("Sevenths", "maj7#5", "maj7#5", "Major 7th sharp 5", ["1","3","#5","7"]),
  T("Sevenths", "maj7#11", "maj7#11", "Major 7th sharp 11", ["1","3","5","7","#11"]),
  T("Sevenths", "maj7sus2", "maj7sus2", "Major 7th suspended 2nd", ["1","2","5","7"]),
  T("Sevenths", "maj7sus4", "maj7sus4", "Major 7th suspended 4th", ["1","4","5","7"]),
  T("Sevenths", "7add13", "7(add13)", "7th add 13", ["1","3","5","b7","13"]),
  T("Sevenths", "maj7add13", "maj7(add13)", "Major 7th add 13", ["1","3","5","7","13"]),
  T("Sevenths", "m7add11", "m7(add11)", "Minor 7th add 11", ["1","b3","5","b7","11"]),
  T("Ninths", "9", "9", "Dominant 9th", ["1","3","5","b7","9"]),
  T("Ninths", "maj9", "maj9", "Major 9th", ["1","3","5","7","9"]),
  T("Ninths", "m9", "m9", "Minor 9th", ["1","b3","5","b7","9"]),
  T("Ninths", "mmaj9", "m(maj9)", "Minor major 9th", ["1","b3","5","7","9"]),
  T("Ninths", "m9b5", "m9b5", "Half-diminished 9th", ["1","b3","b5","b7","9"]),
  T("Ninths", "9sus4", "9sus4", "9th suspended 4th", ["1","4","5","b7","9"]),
  T("Ninths", "9b5", "9b5", "9th flat 5", ["1","3","b5","b7","9"]),
  T("Ninths", "9#5", "9#5", "9th sharp 5", ["1","3","#5","b7","9"]),
  T("Ninths", "maj9#11", "maj9#11", "Major 9th sharp 11", ["1","3","5","7","9","#11"]),
  T("Ninths", "maj9#5", "maj9#5", "Major 9th sharp 5", ["1","3","#5","7","9"]),
  T("Ninths", "m7b9", "m7b9", "Minor 7th flat 9", ["1","b3","5","b7","b9"]),
  T("Ninths", "dim9", "dim9", "Diminished 9th", ["1","b3","b5","bb7","9"]),
  T("Altered", "7b9", "7b9", "7th flat 9", ["1","3","5","b7","b9"]),
  T("Altered", "7#9", "7#9", "7th sharp 9 (the Hendrix chord)", ["1","3","5","b7","#9"]),
  T("Altered", "7b5b9", "7b5b9", "7th flat 5 flat 9", ["1","3","b5","b7","b9"]),
  T("Altered", "7b5#9", "7b5#9", "7th flat 5 sharp 9", ["1","3","b5","b7","#9"]),
  T("Altered", "7#5b9", "7#5b9", "7th sharp 5 flat 9", ["1","3","#5","b7","b9"]),
  T("Altered", "7#5#9", "7#5#9", "7th sharp 5 sharp 9", ["1","3","#5","b7","#9"]),
  T("Altered", "7b9#9", "7b9#9", "7th flat 9 sharp 9", ["1","3","5","b7","b9","#9"]),
  T("Altered", "7b13", "7b13", "7th flat 13", ["1","3","5","b7","b13"]),
  T("Altered", "7b9b13", "7b9b13", "7th flat 9 flat 13", ["1","3","b7","b9","b13"]),
  T("Altered", "7#9b13", "7#9b13", "7th sharp 9 flat 13", ["1","3","b7","#9","b13"]),
  T("Altered", "7sus4b9", "7sus4b9", "7th suspended 4th flat 9", ["1","4","5","b7","b9"]),
  T("Altered", "7b9#11", "7b9#11", "7th flat 9 sharp 11", ["1","3","5","b7","b9","#11"]),
  T("Altered", "7#9#11", "7#9#11", "7th sharp 9 sharp 11", ["1","3","5","b7","#9","#11"]),
  T("Altered", "maj7#9", "maj7#9", "Major 7th sharp 9", ["1","3","5","7","#9"]),
  T("Elevenths", "11", "11", "Dominant 11th", ["1","3","5","b7","9","11"]),
  T("Elevenths", "m11", "m11", "Minor 11th", ["1","b3","5","b7","9","11"]),
  T("Elevenths", "maj11", "maj11", "Major 11th", ["1","3","5","7","9","11"]),
  T("Elevenths", "7#11", "7#11", "7th sharp 11", ["1","3","5","b7","#11"]),
  T("Elevenths", "9#11", "9#11", "9th sharp 11", ["1","3","5","b7","9","#11"]),
  T("Elevenths", "m11b5", "m11b5", "Half-diminished 11th", ["1","b3","b5","b7","9","11"]),
  T("Elevenths", "mmaj11", "m(maj11)", "Minor major 11th", ["1","b3","5","7","9","11"]),
  T("Thirteenths", "13", "13", "Dominant 13th", ["1","3","5","b7","9","13"]),
  T("Thirteenths", "m13", "m13", "Minor 13th", ["1","b3","5","b7","9","13"]),
  T("Thirteenths", "maj13", "maj13", "Major 13th", ["1","3","5","7","9","13"]),
  T("Thirteenths", "13sus4", "13sus4", "13th suspended 4th", ["1","4","5","b7","9","13"]),
  T("Thirteenths", "13b9", "13b9", "13th flat 9", ["1","3","5","b7","b9","13"]),
  T("Thirteenths", "13#11", "13#11", "13th sharp 11", ["1","3","5","b7","9","#11","13"]),
  T("Thirteenths", "maj13#11", "maj13#11", "Major 13th sharp 11", ["1","3","5","7","9","#11","13"]),
  T("Thirteenths", "13b5", "13b5", "13th flat 5", ["1","3","b5","b7","9","13"]),
  T("Thirteenths", "13#9", "13#9", "13th sharp 9", ["1","3","5","b7","#9","13"]),
];
const TYPE = Object.fromEntries(CHORD_TYPES.map(t => [t.id, t]));

// Movable shapes: frets relative to the barre fret. null = muted.
const E_SHAPES = {
  maj: [0,2,2,1,0,0], min: [0,2,2,0,0,0], "5": [0,2,2,null,null,null], "6": [0,2,2,1,2,0],
  m6: [0,2,2,0,2,0], "7": [0,2,0,1,0,0], maj7: [0,2,1,1,0,0], m7: [0,2,0,0,0,0],
  "9": [0,2,0,1,0,2], add9: [0,2,2,1,0,2], "69": [0,2,2,1,2,2], sus4: [0,2,2,2,0,0], m7b5: [0,1,0,0,3,null],
};
const A_SHAPES = {
  maj: [null,0,2,2,2,0], min: [null,0,2,2,1,0], "5": [null,0,2,2,null,null], "6": [null,0,2,2,2,2],
  m6: [null,0,2,2,1,2], "7": [null,0,2,0,2,0], maj7: [null,0,2,1,2,0], m7: [null,0,2,0,1,0],
  sus2: [null,0,2,2,0,0], sus4: [null,0,2,2,3,0], dim: [null,0,1,2,1,null], dim7: [null,0,1,2,1,2],
  m7b5: [null,0,1,0,1,null], aug: [null,0,3,2,2,1],
};
const CAGED_ROOTS = { C: "C", A: "A", G: "G", E: "E", D: "D" };
const CAGED_TYPES = ["maj", "min", "7", "m7", "maj7", "5"];
const CAGED_FORMS = {
  C: { maj: "x32010", min: "x3101x", "7": "x3231x", m7: "x31313", maj7: "x32000", "5": "x35xxx" },
  A: { maj: "x02220", min: "x02210", "7": "x02020", m7: "x02010", maj7: "x02120", "5": "x022xx" },
  G: { maj: "320003", min: "355333", "7": "320001", m7: "353333", maj7: "320002", "5": "355xxx" },
  E: { maj: "022100", min: "022000", "7": "020100", m7: "020000", maj7: "021100", "5": "022xxx" },
  D: { maj: "xx0232", min: "xx0231", "7": "xx0212", m7: "xx0211", maj7: "xx0222", "5": "xx023x" },
};
const N = null;
// Shapes that appear in published chord lists (src/shapes.js). Anything else is worked out below and marked "calculated".
const PUB = typeof PUBLISHED !== "undefined" ? { chords: PUBLISHED, slash: PUBLISHED_SLASH } : (m => ({ chords: m.PUBLISHED, slash: m.PUBLISHED_SLASH }))(require("./shapes.js"));
function readShape(code, root, typeId) {
  const frets = [...code.slice(0, 6)].map(c => c === "x" ? null : parseInt(c, 36)), pressed = frets.filter(f => f > 0);
  const fingers = code.length > 6 ? [...code.slice(6)].map(Number) : fingerFrets(frets).fingers;
  const lo = pressed.length ? Math.min(...pressed) : 1, hi = pressed.length ? Math.max(...pressed) : 1, ones = fingers.map((f, i) => f === 1 ? i : -1).filter(i => i >= 0);
  const barre = ones.length > 1 ? { from: ones[0], to: ones[ones.length - 1], fret: frets[ones[0]] } : null;
  const is = (shapes, open) => { const sh = typeId && shapes[typeId], d = (pcOf(root) - open + 12) % 12; return sh && sh.every((f, i) => (f === null ? null : f + d) === frets[i]); };
  const form = is(E_SHAPES, 4) ? "E shape, " : is(A_SHAPES, 9) ? "A shape, " : "";
  const label = frets.includes(0) && hi <= 4 ? "Open" : (barre ? "Barre, " : form ? "Movable, " : "Shape, ") + form + "fret " + lo;
  return { frets, fingers, barre, base: hi <= 4 ? 1 : lo, label };
}
// ---- Fingering solver ----
// Given the frets for six strings (null = muted, 0 = open) it finds which finger goes where, or returns null
// when no human hand can make the shape. Rules: four fingers; one finger sits on one fret only (but may lie flat
// across neighbouring strings at that fret); a finger never lies over an open string; a higher-numbered finger never
// sits lower on the neck than a lower-numbered one; the hand spans at most four frets.
function fingerFrets(frets) {
  const pressed = frets.map((f, i) => f > 0 ? i : -1).filter(i => i >= 0), fingers = Array(6).fill(0);
  if (!pressed.length) return { fingers, barre: null };
  const minF = Math.min(...pressed.map(i => frets[i])), maxF = Math.max(...pressed.map(i => frets[i]));
  if (maxF - minF > 3) return null;
  const fretList = [...new Set(pressed.map(i => frets[i]))].sort((a, b) => a - b);
  const blocksFor = F => {
    const ss = pressed.filter(i => frets[i] === F), out = [];
    const rec = (k, cur) => {
      if (k === ss.length) { out.push(cur.map(b => b.slice())); return; }
      const s = ss[k];
      cur.push([s]); rec(k + 1, cur); cur.pop();
      if (cur.length) {
        const blk = cur[cur.length - 1], first = blk[0];
        let ok = true; for (let i = first; i <= s; i++) if (frets[i] === 0 || (frets[i] > 0 && frets[i] < F)) ok = false;
        if (ok) { blk.push(s); rec(k + 1, cur); blk.pop(); }
      }
    };
    rec(0, []); return out;
  };
  let best = null;
  const options = fretList.map(blocksFor);
  const pick = (k, groups) => {
    if (k === fretList.length) {
      if (groups.length > 4) return;
      const idx = groups.map((_, i) => i), choose = (n, start, cur, acc) => {
        if (cur.length === n) { acc.push(cur.slice()); return; }
        for (let f = start; f <= 4; f++) { cur.push(f); choose(n, f + 1, cur, acc); cur.pop(); }
      };
      const combos = []; choose(groups.length, 1, [], combos);
      for (const fg of combos) {
        let cost = 0;
        if (fg[0] !== 1) cost += 1.5 * (fg[0] - 1);
        groups.forEach((g, i) => {
          if (g.blk.length > 1) cost += 0.8 * (g.blk.length - 1) * (fg[i] === 1 ? 0.3 : 1);
          if (fg[i] === 4) cost += 0.4;
          if (i > 0) {
            const df = g.fret - groups[i - 1].fret, dg = fg[i] - fg[i - 1];
            cost += 0.7 * Math.max(0, dg - df) + 1.0 * Math.max(0, df - dg);
          }
        });
        if (!best || cost < best.cost - 1e-9) best = { cost, groups, fg };
      }
      return;
    }
    for (const blocks of options[k]) pick(k + 1, groups.concat(blocks.map(b => ({ fret: fretList[k], blk: b }))));
  };
  pick(0, []);
  if (!best) return null;
  let barre = null;
  best.groups.forEach((g, i) => {
    g.blk.forEach(s => fingers[s] = best.fg[i]);
    if (best.fg[i] === 1 && g.fret === minF && g.blk.length > 1) barre = { from: g.blk[0], to: g.blk[g.blk.length - 1], fret: minF };
  });
  return { fingers, barre };
}

function chordName(root, typeId, bass) { return root + TYPE[typeId].sym + (bass && pcOf(bass) !== pcOf(root) ? "/" + bass : ""); }
// The name people actually use: C#m, not Dbm. Works for slash chords too.
function niceRoot(root, typeId) { return bestRoot(root, TYPE[typeId].f); }
function niceName(root, typeId, bass) {
  const r = niceRoot(root, typeId), b = bass && pcOf(bass) !== pcOf(root) ? bassOptions(r, typeId).find(o => pcOf(o.name) === pcOf(bass)) : null;
  return chordName(r, typeId, b ? b.name : "");
}
// Bass notes you can put under a chord: its own notes first (inversions), then the rest.
function bassOptions(root, typeId) {
  const tones = chordNotes(root, typeId), rp = pcOf(root), out = [], seen = new Set([rp]);
  tones.forEach(n => { if (!seen.has(n.pc)) { seen.add(n.pc); out.push({ name: n.name.length > 2 ? plainName(n.name) : n.name, tone: n.label }); } });
  ROOTS.forEach(r => { const pc = pcOf(r); if (!seen.has(pc)) { seen.add(pc); out.push({ name: r, tone: null }); } });
  return out;
}
function chordNotes(root, typeId) { return TYPE[typeId].f.map(l => ({ label: l, name: spell(root, l), pc: (pcOf(root) + parseLabel(l).semis) % 12 })); }


// Generated voicings are calculated within a 4-fret window.
const GEN_CACHE = {};
function generatedVoicings(root, typeId, bass, limit = 3) {
  const key = root + "|" + typeId + "|" + (bass || "") + "|" + limit; if (GEN_CACHE[key]) return GEN_CACHE[key];
  const f = TYPE[typeId].f, rp = pcOf(root), bp = bass ? pcOf(bass) : rp;
  const semis = f.map(l => parseLabel(l).semis);
  const has = l => f.includes(l);
  const optional = new Set();
  if (f.length >= 4) optional.add("5");
  if (has("11") || has("13")) optional.add("9");
  if (has("13")) optional.add("11");
  if (has("#11") && has("13")) optional.add("9");
  const reqPc = f.filter(l => l !== "1" && !optional.has(l)).map(l => (rp + parseLabel(l).semis) % 12);
  const allowed = new Set(f.map(l => (rp + parseLabel(l).semis) % 12));
  allowed.add(bp);
  let needList = bp === rp ? [rp, ...reqPc] : [bp, rp, ...reqPc.filter(x => x !== bp)];
  let need = new Set(needList);
  const found = [];
  for (let attempt = 0; attempt < 3 && !found.length; attempt++) {
   if (attempt > 0) { if (needList.length <= 3) break; needList = needList.slice(0, -1); need = new Set(needList); }
   for (let base = 0; base <= 12; base++) {
    const opts = STD_PC.map(open => {
      const o = [null];
      if (base <= 3 && allowed.has(open)) o.push(0);
      for (let fr = Math.max(base, 1); fr <= base + 3; fr++) if (allowed.has((open + fr) % 12)) o.push(fr);
      return o;
    });
    const cur = Array(6).fill(null);
    const rec = i => {
      if (i === 6) { const v = judge(cur.slice(), base); if (v) found.push(v); return; }
      for (const fr of opts[i]) { cur[i] = fr; rec(i + 1); }
    };
    const judge = (fr, base) => {
      const snd = fr.map((x, i) => x === null ? -1 : i).filter(i => i >= 0);
      if (snd.length < 4) return null;
      const lo = snd[0], hi = snd[snd.length - 1];
      if (hi - lo + 1 !== snd.length || lo > 2) return null;
      if ((STD_PC[lo] + fr[lo]) % 12 !== bp) return null;
      if (bp !== rp && snd.slice(1).some(i => (STD_PC[i] + fr[i]) % 12 === bp && !f.some(l => (rp + parseLabel(l).semis) % 12 === bp))) return null;
      const pcs = new Set(snd.map(i => (STD_PC[i] + fr[i]) % 12));
      for (const n of need) if (!pcs.has(n)) return null;
      const fretted = snd.filter(i => fr[i] > 0);
      if (!fretted.length) return null;
      const maxF = Math.max(...fretted.map(i => fr[i])), minF = Math.min(...fretted.map(i => fr[i]));
      if (base > 0 && minF !== base && base > 1) return null;
      const fgr = fingerFrets(fr);
      if (!fgr) return null;
      const fingers = fgr.fingers, barre = fgr.barre;
      const openCount = snd.filter(i => fr[i] === 0).length;
      const open = snd.filter(i => fr[i] === 0).length, muted = 6 - snd.length;
      const score = new Set(fingers.filter(Boolean)).size * 1.0 + (barre ? 0.3 : 0) + muted * 0.5 - open * 0.6 - snd.length * 0.4 + minF * 0.12 + (maxF - minF) * 0.3 + (open > 0 && maxF > 4 ? 2.5 : 0);
      return { frets: fr, fingers, barre, base: maxF <= 4 ? 1 : minF, score, open: open > 0 };
    };
    rec(0);
   }
  }
  const seen = new Set(), out = [];
  found.sort((a, b) => a.score - b.score).forEach(v => {
    const k = v.frets.join(","); if (seen.has(k) || out.length >= limit) return; seen.add(k);
    const lo = v.frets.find(x => x !== null) , minF = Math.min(...v.frets.filter(x => x > 0));
    v.label = v.open && !v.barre && v.base === 1 ? "Open" : (v.barre ? "Barre" : "Shape") + ", fret " + minF;
    delete v.score; delete v.open; out.push(v);
  });
  return GEN_CACHE[key] = out;
}

const calculated = list => list.map(v => ({ ...v, calc: true }));
// Guitar shapes often drop a note, usually the 5. Say which one, so the picture and the note list never disagree.
// ---- Voicing types: a way of playing a chord, kept separate from the chord type ----
const VOICING_TYPES = { full: "Full shapes", triad: "Triads" };
const TRIAD_TYPES = ["maj", "min", "dim"];
const hasTriads = typeId => TRIAD_TYPES.includes(typeId);
// Close-position triads: 3 neighbouring strings x 3 inversions, each at its lowest playable place.
const OPEN_PITCH = [40, 45, 50, 55, 59, 64];
const INVERSIONS = ["Root position", "1st inversion", "2nd inversion"];
function triadVoicings(root, typeId, bass) {
  const pcs = TYPE[typeId].f.map(l => (pcOf(root) + parseLabel(l).semis) % 12), out = [];
  for (let low = 0; low < 4; low++) for (let inv = 0; inv < 3; inv++) {
    if (bass && pcOf(bass) !== pcs[inv]) continue;
    let pitch = OPEN_PITCH[low] + (pcs[inv] - OPEN_PITCH[low] % 12 + 12) % 12;
    const rel = [0, 1, 2].map(i => {
      if (i) pitch += (pcs[(inv + i) % 3] - pitch % 12 + 12) % 12;
      return pitch - OPEN_PITCH[low + i];
    });
    const up = Math.min(...rel) < 0 ? 12 : 0, frets = Array(6).fill(null);
    rel.forEach((f, i) => { frets[low + i] = f + up; });
    const hand = fingerFrets(frets); if (!hand) continue;
    const pressed = frets.filter(f => f > 0), min = Math.min(...pressed), max = Math.max(...pressed);
    out.push({ frets, fingers: hand.fingers, barre: hand.barre, base: max <= 4 ? 1 : min, voicingType: "triad", inversion: inv,
      label: `${INVERSIONS[inv]}, strings ${["E", "A", "D", "G", "B", "e"].slice(low, low + 3).join(" ")}, fret ${min}` });
  }
  return out;
}
function chordVoicings(root, typeId, bass, limit, voicingType = "full") {
  if (voicingType === "triad" && hasTriads(typeId)) return triadVoicings(root, typeId, bass).slice(0, limit || 12);
  const tones = chordNotes(niceRoot(root, typeId), typeId);
  return findVoicings(root, typeId, bass, limit).map(x => ({ ...x, voicingType: "full" })).map(v => {
    const has = new Set(v.frets.map((f, i) => f === null ? -1 : (STD_PC[i] + f) % 12)), left = tones.filter(n => !has.has(n.pc)).map(n => n.name.length > 2 ? plainName(n.name) : n.name);
    return left.length ? { ...v, label: v.label + ", leaves out " + left.join(" and ") } : v;
  });
}
function cagedVoicing(form, typeId, position) {
  const shape = CAGED_FORMS[form]?.[typeId];
  if (!shape || !Number.isInteger(position) || position < 1 || position > 12) return null;
  const frets = [...shape].map(c => c === "x" ? null : parseInt(c, 10) + position);
  const hand = fingerFrets(frets);
  if (!hand) return null;
  const root = bestRoot(ROOTS[(pcOf(CAGED_ROOTS[form]) + position) % 12], TYPE[typeId].f);
  return {
    root,
    v: {
      frets, fingers: hand.fingers, barre: hand.barre,
      base: Math.min(...frets.filter(f => f > 0)), label: `${form} form, fret ${position}`,
    },
  };
}
// Two shapes count as the same when one's pressed notes are all part of the other's: the hand is in the same place,
// and only which open or muted strings get strummed differs. The first one listed wins (published before calculated).
const pressedIn = (a, b) => a.frets.every((f, i) => !(f > 0) || b.frets[i] === f);
const distinct = list => list.reduce((kept, v) => kept.some(k => pressedIn(v, k) || pressedIn(k, v)) ? kept : [...kept, v], []);
function findVoicings(root, typeId, bass, limit) {
  const all = rawVoicings(root, typeId, bass, limit ? Infinity : undefined);
  return distinct(all).slice(0, limit || all.length);
}
function rawVoicings(root, typeId, bass, limit) {
  root = ROOTS.find(r => pcOf(r) === pcOf(root));   // "Fb" and "E" are the same shapes
  if (bass && pcOf(bass) !== pcOf(root)) {
    const list = PUB.slash[root + "|" + typeId + "|" + ROOTS.find(r => pcOf(r) === pcOf(bass))];
    if (!list) return calculated(generatedVoicings(root, typeId, bass, limit || 3));
    const shapes = list.split(" ").map(c => readShape(c, root));
    return limit && shapes.length < limit
      ? [...shapes, ...calculated(generatedVoicings(root, typeId, bass, limit)).filter(v => !shapes.some(s => s.frets.join(",") === v.frets.join(",")))].slice(0, limit)
      : shapes.slice(0, limit || shapes.length);
  }
  const list = PUB.chords[root + "|" + typeId];
  if (!list) return calculated(generatedVoicings(root, typeId, bass, limit || 3));
  const shapes = list.split(" ").map(c => {
    const v = readShape(c, root, typeId);
    if (root === "F" && typeId === "maj" && c.startsWith("xx3211")) v.label = "Easy version";
    return v;
  });
  return limit && shapes.length < limit
    ? [...shapes, ...calculated(generatedVoicings(root, typeId, bass, limit)).filter(v => !shapes.some(s => s.frets.join(",") === v.frets.join(",")))].slice(0, limit)
    : shapes.slice(0, limit || shapes.length);
}

// ---- Scales ----
const SCALES = [
  { group: "Major and its modes", id: "major", name: "Major (Ionian)", f: ["1","2","3","4","5","6","7"] },
  { group: "Major and its modes", id: "minor", name: "Natural minor (Aeolian)", f: ["1","2","b3","4","5","b6","b7"] },
];
const SCALE = Object.fromEntries(SCALES.map(s => [s.id, s]));
function scaleNotes(root, id) {
  return SCALE[id].f.map(l => ({ label: l, name: spell(root, l), pc: (pcOf(root) + parseLabel(l).semis) % 12 }));
}

// ---- Keys ----
const NUMERALS = ["I","II","III","IV","V","VI","VII"];
function keyChords(root, mode) {
  const notes = scaleNotes(root, mode === "major" ? "major" : "minor");
  return notes.map((n, i) => {
    const t = [notes[i], notes[(i + 2) % 7], notes[(i + 4) % 7], notes[(i + 6) % 7]].map(x => x.pc);
    const d = (a, b) => (t[b] - t[a] + 12) % 12;
    let tri = "maj"; if (d(0,1) === 3 && d(0,2) === 7) tri = "min"; else if (d(0,1) === 3 && d(0,2) === 6) tri = "dim"; else if (d(0,1) === 4 && d(0,2) === 8) tri = "aug";
    const sev = d(0,3);
    let seventh = tri === "maj" ? (sev === 11 ? "maj7" : "7") : tri === "min" ? "m7" : (sev === 10 ? "m7b5" : "dim7");
    const rn = tri === "maj" ? NUMERALS[i] : tri === "min" ? NUMERALS[i].toLowerCase() : NUMERALS[i].toLowerCase() + "°";
    return { root: n.name, tri, seventh, numeral: rn, degree: i + 1 };
  });
}
const PROGRESSIONS = [
  { name: "Pop: I V vi IV", mode: "major", steps: [1,5,6,4], note: "Hundreds of pop songs use this loop." },
  { name: "Folk: I IV V", mode: "major", steps: [1,4,5], note: "Three chords that cover a huge amount of folk and country." },
  { name: "Doo-wop: I vi IV V", mode: "major", steps: [1,6,4,5], note: "The 50s loop." },
  { name: "Jazz: ii V I", mode: "major", steps: [2,5,1], note: "Best played with 7th chords.", sevenths: true },
  { name: "Sad pop: vi IV I V", mode: "major", steps: [6,4,1,5], note: "Same chords as the pop loop, starting on the minor." },
  { name: "Minor: i VII VI VII", mode: "minor", steps: [1,7,6,7], note: "Rock and epic-sounding minor loop." },
  { name: "Minor: i iv v", mode: "minor", steps: [1,4,5], note: "The minor-key version of I IV V. Many songs swap the last chord for a major one, because it pulls harder back to the start." },
  { name: "Andalusian: i VII VI V", mode: "minor", steps: [1,7,6,5], major5: true, note: "Flamenco-style descent. The last chord is major on purpose, even in a minor key. That is what gives it the Spanish sound." },
  { name: "12-bar blues", mode: "major", steps: [1,1,1,1,4,4,1,1,5,4,1,5], note: "One chord per bar. Play them as 7th chords for a bluesy sound.", sevenths: true },
];

// ---- Standard tuning pitch classes ----
const STD_PC = [4,9,2,7,11,4];

// ---- Typed chord names ("G5", "Am7", "D6/9", "C/G", "F#m7b5") ----
const TYPE_ALIASES = {
  "min": "m", "-": "m", "minor": "m", "mi": "m", "major": "", "maj": "", "power": "5", "pwr": "5", "sus": "sus4", "2": "add9", "add2": "add9", "4": "sus4", "add11": "add4", "madd9": "m(add9)", "madd2": "m(add9)",
  "+": "aug", "+7": "7#5", "7+": "7#5", "aug7": "7#5", "7+5": "7#5", "7-5": "7b5", "7+9": "7#9", "7-9": "7b9", "b5": "(b5)", "-5": "(b5)",
  "o": "dim", "°": "dim", "o7": "dim7", "°7": "dim7", "ø": "m7b5", "ø7": "m7b5", "m7-5": "m7b5", "min7b5": "m7b5", "-7b5": "m7b5",
  "dom7": "7", "dominant7": "7", "7sus": "7sus4", "9sus": "9sus4", "min7": "m7", "-7": "m7", "mi7": "m7", "min6": "m6", "min9": "m9", "min11": "m11", "min13": "m13",
  "ma7": "maj7", "δ": "maj7", "δ7": "maj7", "δ9": "maj9", "mm7": "m(maj7)", "mmaj7": "m(maj7)", "minmaj7": "m(maj7)", "69": "6/9", "6add9": "6/9", "m69": "m6/9",
};
function parseNoteName(t) {
  const m = String(t).trim().replace(/♯/g, "#").replace(/♭/g, "b").match(/^([A-Ga-g])([#b]{0,2})$/);
  if (!m) return null;
  const name = m[1].toUpperCase() + m[2], pc = pcOf(name);
  return { name, pc, root: ROOTS.find(r => pcOf(r) === pc) };
}
function matchChordType(rem) {
  const bySym = {}; CHORD_TYPES.forEach(t => { if (!(t.sym in bySym)) bySym[t.sym] = t.id; });
  if (rem === "M") return "maj";
  const tries = [rem];
  if (rem.toLowerCase() in TYPE_ALIASES) tries.push(TYPE_ALIASES[rem.toLowerCase()]);
  if (/^M(\d|aj|AJ)/.test(rem)) tries.push(rem.replace(/^M(aj|AJ)?/, "maj"));
  const lead = rem.match(/^(minor|major|min|maj|mi|ma|m|M)(.*)$/i);
  if (lead && lead[2]) {
    const head = /^(minor|min|mi|m)$/.test(lead[1]) || (lead[1] === "m") ? "m" : "maj";
    if (lead[1] !== "M") tries.push(head + lead[2]);
  }
  for (const t of tries) if (t in bySym) return bySym[t];
  if (rem[0] !== "M") {
    const ci = CHORD_TYPES.filter(t => t.sym.toLowerCase() === rem.toLowerCase());
    if (ci.length === 1) return ci[0].id;
  }
  return null;
}
// Returns { root, type, bass } for text such as "G5" or "D6/9" or "C/G", or null if it cannot be read.
function parseChordText(text) {
  const raw = String(text).trim().replace(/\s+/g, "").replace(/♯/g, "#").replace(/♭/g, "b");
  const m = raw.match(/^([A-Ga-g][#b]?)(.*)$/);
  if (!m) return null;
  const root = parseNoteName(m[1][0].toUpperCase() + m[1].slice(1));
  if (!root) return null;
  let rem = m[2], type = matchChordType(rem), bass = "";
  if (type === null && rem.includes("/")) {
    const i = rem.lastIndexOf("/"), b = parseNoteName(rem.slice(i + 1)), t = matchChordType(rem.slice(0, i));
    if (b && t !== null) { type = t; bass = b.root; }
  }
  if (type === null) return null;
  if (bass && pcOf(bass) === pcOf(root.root)) bass = "";
  return { root: root.root, type, bass };
}
if (typeof module !== "undefined") module.exports = { VOICING_TYPES, hasTriads, fingerFrets, bestRoot, niceRoot, niceName, plainName, PROGRESSIONS, parseChordText, pcOf, spell, CHORD_TYPES, TYPE, ROOTS, chordVoicings, chordNotes, chordName, bassOptions, scaleNotes, SCALES, keyChords, STD_PC, CAGED_FORMS, CAGED_TYPES, cagedVoicing };
