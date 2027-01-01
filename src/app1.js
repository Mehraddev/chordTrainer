// ---- UI helpers, chord diagrams, chord finder ----
const $ = id => document.getElementById(id);
const PCNAME = ["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];
const PCBOTH = PCNAME.map(n => n.length === 1 ? n : { "C#": "C#/Db", Eb: "D#/Eb", "F#": "F#/Gb", Ab: "G#/Ab", Bb: "A#/Bb" }[n]);
const bothNames = r => PCBOTH[pcOf(r)].replace("/", " / ");
// Root menus: always 12 notes, each written the way that key is really written.
const rootOptions = labels => ROOTS.map(r => { const n = bestRoot(r, labels), other = n === r ? ROOT_ALT[r] : r; return `<option value="${n}">${n}${other ? ` (same as ${other})` : ""}</option>`; }).join("");
const noteHint = n => { const p = plainName(n); return p ? `${n} (= ${p})` : n; };
const esc = t => t.replace(/[&<>]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]));
const typeOptions = withSym => [...new Set(CHORD_TYPES.map(t => t.g))].map(g => `<optgroup label="${g}">` + CHORD_TYPES.filter(t => t.g === g).map(t => `<option value="${t.id}">${t.name}${withSym && t.sym ? " (" + t.sym + ")" : ""}</option>`).join("") + `</optgroup>`).join("");
const optionsOf = (arr, fmt) => arr.map(v => `<option value="${v}">${fmt ? fmt(v) : v}</option>`).join("");

function chordSVG(v, opts = {}) {
  const names = opts.names !== false;
  const W = 130, top = 34, left = 26, gap = 18, fh = 26, rows = 4;
  const H = top + fh * rows + (names ? 22 : 8);
  const base = v.base || 1;
  const x = i => left + gap * i;
  let s = `<svg class="chord" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label || "Chord")} diagram">`;
  for (let i = 0; i < 6; i++) s += `<line class="grid-line" x1="${x(i)}" y1="${top}" x2="${x(i)}" y2="${top + fh * rows}"/>`;
  for (let r = 1; r <= rows; r++) s += `<line class="grid-line" x1="${left}" y1="${top + fh * r}" x2="${left + gap * 5}" y2="${top + fh * r}"/>`;
  s += base === 1
    ? `<line class="nut" x1="${left - 1}" y1="${top}" x2="${left + gap * 5 + 1}" y2="${top}"/>`
    : `<line class="grid-line" x1="${left}" y1="${top}" x2="${left + gap * 5}" y2="${top}"/>`;
  for (let r = 0; r < rows; r++) s += `<text class="fret-no" x="${left - 11}" y="${top + fh * r + fh / 2 + 3}" text-anchor="middle">${base + r}</text>`;
  // A finger that presses more than one string is drawn as a bar, whichever finger it is.
  const bars = [1, 2, 3, 4].map(n => v.fingers.map((f, i) => f === n && v.frets[i] > 0 ? i : -1).filter(i => i >= 0)).filter(b => b.length > 1);
  bars.forEach(b => {
    const p = x(b[0]), q = x(b[b.length - 1]), y = top + fh * (v.frets[b[0]] - base) + fh / 2;
    s += `<rect class="bar" x="${Math.min(p, q) - 8}" y="${y - 8}" width="${Math.abs(q - p) + 16}" height="16" rx="8"/>`;
  });
  v.frets.forEach((f, i) => {
    if (f === null || f === 0) { s += `<text class="mark" x="${x(i)}" y="${top - 9}" text-anchor="middle">${f === null ? "x" : "o"}</text>`; return; }
    const y = top + fh * (f - base) + fh / 2, bar = bars.find(b => b.includes(i));
    if (!bar) s += `<circle class="dot" cx="${x(i)}" cy="${y}" r="8"/>`;
    if (v.fingers[i] && (!bar || i === bar[0] || i === bar[bar.length - 1])) s += `<text class="fnum" x="${x(i)}" y="${y + 4}" text-anchor="middle">${v.fingers[i]}</text>`;
  });
  if (names) STRING_LETTERS.forEach((n, i) => { s += `<text class="sname" x="${x(i)}" y="${top + fh * rows + 15}" text-anchor="middle">${n}</text>`; });
  return s + `</svg>`;
}
const shapeLabel = v => v.label + (v.calc ? " (calculated)" : "");
const CALC_NOTE = `<p class="muted calc-note"><b>Calculated:</b> extra shapes are worked out from the chord notes when the published lists don't include enough options. The notes are right and the shapes can be fingered.</p>`;
const STRING_LETTERS = ["E","A","D","G","B","e"];

// ---- Chord finder ----
let cRoot = "G", cType = "maj", cBass = "", cVoicing = "full";
function renderRoots() {
  $("roots").innerHTML = ROOTS.map(r => `<button type="button" id="root-${r.replace("#", "s")}" data-root="${r}" aria-pressed="${r === cRoot}">${r}${ROOT_ALT[r] ? `<small>${ROOT_ALT[r]}</small>` : "<small>&nbsp;</small>"}</button>`).join("");
  $("roots").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { cRoot = b.dataset.root; renderFinder(); }));
}
function renderFinder() {
  renderRoots();
  $("ctype").value = cType;
  const nr = niceRoot(cRoot, cType), other = nr === cRoot ? ROOT_ALT[cRoot] : cRoot;
  if (!hasTriads(cType)) cVoicing = "full";
  $("cvoicing").value = cVoicing; $("cvoicing").disabled = !hasTriads(cType);
  const bo = bassOptions(nr, cType).filter(o => cVoicing === "full" || chordNotes(nr, cType).some(n => n.pc === pcOf(o.name)));
  if (cBass && !bo.some(o => pcOf(o.name) === pcOf(cBass))) cBass = "";
  if (cBass) cBass = bo.find(o => pcOf(o.name) === pcOf(cBass)).name;
  $("cbass").innerHTML = `<option value="">${nr} (normal)</option><optgroup label="Notes from the chord">` + bo.filter(o => o.tone).map(o => `<option value="${o.name}">${o.name}</option>`).join("") + `</optgroup><optgroup label="Other notes">` + bo.filter(o => !o.tone).map(o => `<option value="${o.name}">${o.name}</option>`).join("") + `</optgroup>`;
  $("cbass").value = cBass;
  const vs = chordVoicings(cRoot, cType, cBass, Infinity, cVoicing), name = niceName(cRoot, cType, cBass);
  $("res-name").textContent = name;
  $("res-type").textContent = nr + " " + TYPE[cType].name.toLowerCase() + (cBass ? ", with " + cBass + " as the lowest note" : "") + (other ? ", also written " + chordName(other, cType) : "");
  $("res-notes").textContent = chordNotes(nr, cType).map(n => noteHint(n.name)).join(" ") + (cBass && !chordNotes(nr, cType).some(n => n.pc === pcOf(cBass)) ? " + " + cBass + " in the bass" : "");
  $("voicings").innerHTML = !vs.length ? `<p class="muted">No playable shape found for this one within a four-fret reach.</p>` : vs.map(v => `<div class="voicing">${chordSVG(v, { label: name })}<span class="vlabel">${esc(shapeLabel(v))}</span></div>`).join("") + (vs.some(v => v.calc) ? CALC_NOTE : "");
  $("all-h").textContent = "Every chord on " + bothNames(cRoot);
  let lastG = "";
  $("library").innerHTML = CHORD_TYPES.map(t => {
    const v = chordVoicings(cRoot, t.id)[0];
    const head = t.g !== lastG ? `<h4 class="lib-group">${t.g}</h4>` : ""; lastG = t.g;
    return head + `<button type="button" class="card cbtn" id="card-${t.id}" data-type="${t.id}"><h3>${niceName(cRoot, t.id)}</h3><span class="sub">${t.name}</span>${chordSVG(v, { label: niceName(cRoot, t.id) })}</button>`;
  }).join("");
  $("library").querySelectorAll("button.cbtn").forEach(b => b.addEventListener("click", () => { cType = b.dataset.type; renderFinder(); $("res-name").scrollIntoView({ block: "center", behavior: "smooth" }); }));
}
const QUICK = [["G","maj"],["C","maj"],["D","maj"],["E","min"],["A","min"],["E","maj"],["A","maj"],["D","min"],["F","maj"]];
function initFinder() {
  const quick = QUICK;
  $("ctype").innerHTML = typeOptions(true);
  $("ctype").addEventListener("change", e => { cType = e.target.value; renderFinder(); });
  $("cvoicing").innerHTML = Object.entries(VOICING_TYPES).map(([k, l]) => `<option value="${k}">${l}</option>`).join("");
  $("cvoicing").addEventListener("change", e => { cVoicing = e.target.value; renderFinder(); });
  $("cbass").addEventListener("change", e => { cBass = e.target.value; renderFinder(); });
  $("quick").innerHTML = quick.map(([r, t]) => `<button type="button" class="chip" id="q-${r}${t}" data-r="${r}" data-t="${t}">${chordName(r, t)}</button>`).join("");
  $("quick").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { cRoot = b.dataset.r; cType = b.dataset.t; cBass = ""; renderFinder(); }));
}

// ---- Type a chord name ----
const FIND_HELP = "Try G5, Am7, D6/9, C/G or F#m7b5.";
function readTyped(text, msgEl) {
  if (!text.trim()) { msgEl.textContent = ""; return null; }
  const r = parseChordText(text);
  if (!r) { msgEl.textContent = "Not found yet. " + FIND_HELP; return null; }
  msgEl.textContent = `${niceName(r.root, r.type, r.bass)}: ${TYPE[r.type].name}${r.bass ? " over " + r.bass : ""}`;
  return r;
}
$("cfind").addEventListener("input", e => {
  const r = readTyped(e.target.value, $("cfind-msg"));
  if (r) { cRoot = r.root; cType = r.type; cBass = r.bass; renderFinder(); }
});
