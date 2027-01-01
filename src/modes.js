// ---- Trainer modes: each one produces the list of chords (seq) the metronome cycles through ----
const MODES = { custom: "My own chords", shapes: "One chord, many shapes", area: "One area of the neck", family: "Chord family", caged: "CAGED form" };
const FAMILY = ["maj","5","sus2","sus4","add9","6","7","maj7","9","min","m7","m6","madd9","mmaj7"];
const AREA_SETS = { "Major and minor": ["maj","min"], "Major": ["maj"], "Minor": ["min"], "7th chords": ["7","maj7","m7"], "Power chords": ["5"] };
let tm = { mode: "custom", custom: [{ root: "G", type: "maj", vi: 0 }, { root: "D", type: "maj", vi: 0 }],
  shapes: { root: "C", type: "maj", on: [0, 1, 2] }, area: { lo: 5, hi: 9, n: 3, set: "Major and minor", picks: [] },
  family: { root: "D", on: ["maj","5","7"] }, caged: { form: "E", type: "min", on: Array.from({ length: 12 }, (_, i) => i + 1) } };
try { const s = JSON.parse(localStorage.getItem("ct-modes")); if (s && MODES[s.mode]) tm = { ...tm, ...s }; } catch (e) {}
let seq = [];
const item = (root, type, v) => ({ name: niceName(root, type), v });
const allShapes = (r, t, vt) => chordVoicings(r, t, "", Infinity, vt);
const voicingSel = (attrs, type, cur) => sel(`${attrs} aria-label="Voicing"${hasTriads(type) ? "" : " disabled"}`, Object.entries(VOICING_TYPES), hasTriads(type) ? cur : "full");
// Open strings only count as "in the area" when the area starts at the nut.
const inArea = v => v.frets.every(f => f === null || (f === 0 ? tm.area.lo === 1 : f >= tm.area.lo && f <= tm.area.hi));
function areaPool() {
  return AREA_SETS[tm.area.set].flatMap(t => ROOTS.map(r => ({ r, t, v: allShapes(r, t).find(inArea) }))).filter(x => x.v);
}
function buildSeq() {
  if (tm.mode === "custom") return tm.custom.map(c => { const vs = allShapes(c.root, c.type, c.voicing); return item(c.root, c.type, vs[c.vi] || vs[0]); });
  if (tm.mode === "shapes") { const { root, type, on, voicing } = tm.shapes, vs = allShapes(root, type, voicing); return on.filter(i => vs[i]).map(i => item(root, type, vs[i])); }
  if (tm.mode === "family") return tm.family.on.map(t => item(tm.family.root, t, allShapes(tm.family.root, t)[0])).filter(c => c.v);
  if (tm.mode === "caged") return tm.caged.on.map(p => {
    const c = cagedVoicing(tm.caged.form, tm.caged.type, p);
    return c && item(c.root, tm.caged.type, c.v);
  }).filter(Boolean);
  const pool = areaPool(), want = Math.min(tm.area.n, pool.length), id = x => x.r + "|" + x.t;
  let picks = tm.area.picks.map(k => pool.find(x => id(x) === k)).filter(Boolean);
  if (picks.length !== want) {
    picks = [...pool].sort(() => Math.random() - 0.5).slice(0, want);
    tm.area.picks = picks.map(id);
  }
  return picks.map(x => item(x.r, x.t, x.v));
}
const sel = (attrs, pairs, cur) => `<select ${attrs}>${pairs.map(([v, l]) => `<option value="${v}"${String(v) === String(cur) ? " selected" : ""}>${l}</option>`).join("")}</select>`;
const rootSel = (attrs, cur) => sel(attrs, ROOTS.map(r => [r, bothNames(r)]), cur);
const typeSel = (attrs, cur) => `<select ${attrs}>${typeOptions(false).replace(`value="${cur}"`, `value="${cur}" selected`)}</select>`;
const tmTick = (k, val, on, text) => `<label class="tm-tick"><input type="checkbox" data-k="${k}" value="${val}"${on ? " checked" : ""}> ${text}</label>`;
function modeFields() {
  if (tm.mode === "custom") return tm.custom.map((c, i) => `<fieldset class="tm-chord"><legend>Chord ${i + 1}</legend>
    ${rootSel(`data-k="root" data-i="${i}" aria-label="Note"`, c.root)}${typeSel(`data-k="type" data-i="${i}" aria-label="Quality"`, c.type)}
    ${voicingSel(`data-k="voicing" data-i="${i}"`, c.type, c.voicing)}
    ${sel(`data-k="vi" data-i="${i}" aria-label="Shape"`, allShapes(c.root, c.type, c.voicing).map((v, n) => [n, `${n + 1}. ${esc(v.label)}`]), c.vi)}
    ${tm.custom.length > 2 ? `<button type="button" class="mini" data-rm="${i}">Remove</button>` : ""}</fieldset>`).join("")
    + (tm.custom.length < 12 ? `<button type="button" class="btn ghost" data-add="1">Add a chord</button>` : "");
  if (tm.mode === "shapes") { const s = tm.shapes; return `<label>Note${rootSel('data-k="root"', s.root)}</label><label>Quality${typeSel('data-k="type"', s.type)}</label><label>Voicing${voicingSel('data-k="voicing"', s.type, s.voicing)}</label>
    <div class="tm-ticks">${allShapes(s.root, s.type, s.voicing).map((v, i) => tmTick("on", i, s.on.includes(i), `${i + 1}. ${esc(v.label)}`)).join("")}</div>`; }
  if (tm.mode === "family") return `<label>Note${rootSel('data-k="root"', tm.family.root)}</label>
    <div class="tm-ticks">${FAMILY.map(t => tmTick("on", t, tm.family.on.includes(t), niceName(tm.family.root, t))).join("")}</div>`;
  if (tm.mode === "caged") {
    const c = tm.caged, forms = Object.keys(CAGED_FORMS).map(f => [f, `${f} form`]);
    const types = [["maj", "Major"], ["min", "Minor"], ["7", "Dominant 7"], ["m7", "Minor 7"], ["maj7", "Major 7"], ["5", "Power chord"]];
    const positions = Array.from({ length: 12 }, (_, i) => i + 1);
    return `<label>Form${sel('data-k="form"', forms, c.form)}</label><label>Quality${sel('data-k="type"', types, c.type)}</label>
      <div class="tm-ticks">${positions.map(p => {
        const chord = cagedVoicing(c.form, c.type, p);
        return chord && tmTick("on", p, c.on.includes(p), `${niceName(chord.root, c.type)} · fret ${p}`);
      }).filter(Boolean).join("")}</div>`;
  }
  const a = tm.area, frets = Array.from({ length: 15 }, (_, i) => [i + 1, "Fret " + (i + 1)]), size = areaPool().length;
  return `<label>From${sel('data-k="lo"', frets.slice(0, 12), a.lo)}</label><label>To${sel('data-k="hi"', frets.slice(2), a.hi)}</label>
    <label>Chords${sel('data-k="set"', Object.keys(AREA_SETS).map(k => [k, k]), a.set)}</label>
    <label>How many<input type="number" data-k="n" min="2" max="12" value="${a.n}"></label>
    <p class="muted">${size} chords have a shape in this area.</p><button type="button" class="btn ghost" data-new="1">Pick other chords</button>`;
}
function initModes(changed) {
  const box = $("tm-fields");
  const update = () => {
    seq = buildSeq();
    $("tm-mode").value = tm.mode; box.innerHTML = modeFields();
    try { localStorage.setItem("ct-modes", JSON.stringify(tm)); } catch (e) {}
    changed();
  };
  $("tm-mode").innerHTML = Object.entries(MODES).map(([k, l]) => `<option value="${k}">${l}</option>`).join("");
  $("tm-mode").addEventListener("change", e => { tm.mode = e.target.value; update(); });
  box.addEventListener("change", e => {
    const el = e.target, k = el.dataset.k, s = tm[tm.mode];
    if (tm.mode === "custom") { const c = s[+el.dataset.i]; c[k] = k === "vi" ? +el.value : el.value; if (k !== "vi") c.vi = 0; }
    else if (k === "on") { const v = tm.mode === "shapes" || tm.mode === "caged" ? +el.value : el.value; s.on = el.checked ? [...s.on, v] : s.on.filter(x => x !== v); }
    else if (tm.mode === "area") {
      s[k] = k === "set" ? el.value : +el.value;
      if (k === "n") s.n = Math.max(2, Math.min(12, Math.round(s.n) || 2));
      if (s.hi < s.lo + 2) { if (k === "hi") s.lo = Math.max(1, s.hi - 2); else s.hi = s.lo + 2; }
      s.picks = [];
    } else { s[k] = el.value; if (tm.mode === "shapes") s.on = [0, 1, 2]; }
    update();
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.add) tm.custom.push({ root: "A", type: "min", vi: 0 });
    else if (b.dataset.rm) tm.custom.splice(+b.dataset.rm, 1);
    else if (b.dataset.new) tm.area.picks = [];
    else return;
    update();
  });
  update();
  // Used by "Open in trainer" on the daily pairs.
  return p => { tm.mode = "custom"; tm.custom = [{ root: p[0], type: p[1], vi: 0 }, { root: p[2], type: p[3], vi: 0 }]; update(); };
}
