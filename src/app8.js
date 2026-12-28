// ---- Music slide rule ----
const SR_FRAMES = {
  major:   { f: ["1","2","3","4","5","6","7"], parent: "major", name: "major" },
  minor:   { f: ["1","2","b3","4","5","b6","b7"], parent: "minor", name: "minor" },
  majpent: { f: ["1","2","3","5","6"], parent: "major", name: "major pentatonic" },
  minpent: { f: ["1","b3","4","5","b7"], parent: "minor", name: "minor pentatonic" },
};
const SR_PARENT = { major: ["1","2","3","4","5","6","7"], minor: ["1","2","b3","4","5","b6","b7"] };
const SR_ROMAN = ["I","II","III","IV","V","VI","VII"];
const SR_FLAT_KEYS = { major: ["F","Bb","Eb","Ab","Db"], minor: ["D","G","C","F","Bb","Eb"] };
const SR_SHARP = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"], SR_FLAT = ["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"];
const SR_PROGS = {
  major: [["I","IV","V","I","The three-chord song: thousands of folk, rock and country songs."],
          ["I","V","vi","IV","The pop loop. Hundreds of hits use it."],
          ["vi","IV","I","V","The same loop starting on the sad chord."],
          ["I","vi","IV","V","The 1950s doo-wop sound."],
          ["ii","V","I","The jazz move: tension, more tension, home."]],
  minor: [["i","iv","v","i","The basic minor key loop."],
          ["i","VI","III","VII","A big, dramatic minor loop used in lots of rock and pop."],
          ["i","VII","VI","VII","A rocky minor loop."],
          ["i","iv","VII","III","A smooth minor loop."],
          ["i","VII","VI","V","The flamenco one. The last chord is major on purpose, which gives it the Spanish sound."]],
};
const SR_MODES = [
  ["Ionian", "the normal major scale. Happy and bright."],
  ["Dorian", "minor, but with a hopeful lift. Funk, soul and some rock."],
  ["Phrygian", "dark, with a Spanish or metal feel."],
  ["Lydian", "dreamy and floating. Film music loves it."],
  ["Mixolydian", "major but bluesy and rocky."],
  ["Aeolian", "the normal minor scale. Sad."],
  ["Locrian", "very unstable. Rarely used. Fine to skip."],
];
let srKey = "C", srFrame = "major", srPos = 0;
try { const s = JSON.parse(localStorage.getItem("ct-sr") || "{}"); if (SR_FRAMES[s.frame]) srFrame = s.frame; if (/^[A-G][#b]?$/.test(s.key || "")) srKey = s.key; } catch (e) {}
srPos = pcOf(srKey);
const srFormula = () => SR_PARENT[SR_FRAMES[srFrame].parent];
function srSyncKey() { srKey = bestRoot(srKey, srFormula()); $("sr-key").innerHTML = rootOptions(srFormula()); $("sr-key").value = srKey; }
srSyncKey();
$("sr-frame").value = srFrame; $("sr-key").value = srKey;

function srTriad(root, parentF, i, sev) {
  const rp = pcOf(root), pcs = [0, 2, 4, 6].map(k => (rp + parseLabel(parentF[(i + k) % 7]).semis) % 12);
  const iv = pcs.map(p => (p - pcs[0] + 12) % 12), q = iv[1] + "," + iv[2] + (sev ? "," + iv[3] : "");
  const map = { "4,7": "maj", "3,7": "min", "3,6": "dim", "4,8": "aug", "4,7,11": "maj7", "4,7,10": "7", "3,7,10": "m7", "3,6,10": "m7b5", "3,7,11": "mmaj7", "4,8,11": "maj7#5" };
  const type = map[q] || "maj";
  const name = spell(root, parentF[i]);
  const notes = [0, 2, 4].concat(sev ? [6] : []).map(k => spell(root, parentF[(i + k) % 7]));
  const minorish = /^(min|dim|m7|m7b5|mmaj7)$/.test(type);
  let rn = SR_ROMAN[i]; if (minorish) rn = rn.toLowerCase();
  if (type === "dim") rn += "°"; if (type === "m7b5") rn += "ø"; if (type === "aug") rn += "+";
  return { name, type, label: name + TYPE[type].sym, rn: rn + (sev ? (type === "maj7" ? "maj7" : type === "7" ? "7" : /m7|m7b5|mmaj7/.test(type) ? "7" : "") : ""), notes, deg: parentF[i] };
}
function srNameFor(pc, keyRoot, parent) {
  const flats = (SR_FLAT_KEYS[parent] || []).includes(keyRoot) || keyRoot.length > 1 && keyRoot[1] === "b";
  return (flats ? SR_FLAT : SR_SHARP)[pc];
}
function srCells() { return Math.max(9, Math.min(13, Math.floor(($("sr-rule").clientWidth || 600) / 44))); }
function renderSlideRule(animate = true) {
  const fr = SR_FRAMES[srFrame], parentF = SR_PARENT[fr.parent], sev = $("sr-sev").checked, root = srKey;
  const rp = pcOf(root), holes = new Map(fr.f.map(l => [parseLabel(l).semis % 12, l]));
  const chords = parentF.map((_, i) => srTriad(root, parentF, i, sev));
  const chordAt = new Map(parentF.map((l, i) => [parseLabel(l).semis % 12, chords[i]]));
  const W = $("sr-rule").clientWidth || 600, cw = W / 13;
  $("sr-rule").style.setProperty("--cw", cw + "px");
  // strip: 3 octaves of notes so it can slide; cell n shows pitch (n) % 12
  const strip = $("sr-strip");
  if (!strip.children.length) strip.innerHTML = Array.from({ length: 48 }, (_, n) => `<span class="sr-cell" data-pc="${n % 12}"></span>`).join("");
  [...strip.children].forEach(c => {
    const pc = +c.dataset.pc, d = (pc - rp + 12) % 12;
    c.textContent = holes.has(d) ? spell(root, holes.get(d)) : srNameFor(pc, root, fr.parent);
    c.classList.toggle("root", d === 0);
  });
  // position: slot 0 of the frame shows pitch srPos; strip cell index = 12 + srPos so we can slide both ways
  strip.style.transition = animate ? "" : "none";
  strip.style.transform = `translateX(${-(12 + srPos) * cw}px)`;
  // the card with holes: 13 slots (1 octave + the top note again)
  let top = "", mid = "", bot = "";
  for (let s = 0; s < 13; s++) {
    const d = s % 12, open = holes.has(d), l = holes.get(d), ch = chordAt.get(d);
    top += `<span class="sr-slot${open ? " on" : ""}">${open ? (s === 12 ? "1" : esc(l)) : ""}</span>`;
    mid += `<span class="sr-hole${open ? " open" : ""}${open && d === 0 ? " home" : ""}"></span>`;
    bot += `<span class="sr-slot${open && ch ? " on" : ""}">${open && ch && s < 12 ? esc(ch.label) : open && s === 12 ? esc(chords[0].label) : ""}</span>`;
  }
  $("sr-top").innerHTML = top; $("sr-frame-holes").innerHTML = mid; $("sr-bottom").innerHTML = bot;
  $("sr-rule").setAttribute("aria-valuenow", rp); $("sr-rule").setAttribute("aria-valuetext", `${root} ${fr.name}`);
  const scaleNames = fr.f.map(l => spell(root, l));
  // relative key line
  const rel = fr.parent === "major" ? `${spell(root, "6")} minor` : `${spell(root, "b3")} major`;
  $("sr-key-line").innerHTML = `<b>${esc(root)} ${fr.name}</b>: ${scaleNames.map(n => esc(noteHint(n))).join(" · ")}. It shares its notes with <b>${esc(rel)}</b>${fr.f.length === 5 ? " (5 of them)" : ""}.`;
  $("sr-scale").innerHTML = fr.f.map((l, i) => `<span class="nchip${i === 0 ? " root" : ""}">${esc(scaleNames[i])}<small>${esc(l)}</small></span>`).join("");
  // chords
  $("sr-chords-lead").textContent = fr.f.length === 5
    ? `A pentatonic card has only 5 holes, so it borrows its chords from the full ${fr.parent} scale. Your pentatonic notes sound good over all of these.`
    : "Every hole has its own chord.";
  $("sr-chords").innerHTML = chords.map(c => `<button type="button" class="sr-chord${/dim|m7b5/.test(c.type) ? " dim" : ""}" data-chord="${esc(c.label)}"><small>${esc(c.rn)}</small><b>${esc(c.label)}</b></button>`).join("");
  // progressions
  const byRn = {}; chords.forEach(c => { byRn[c.rn.replace(/maj7|7$/, "")] = c; });
  if (fr.parent === "minor") byRn.V = { label: spell(root, "5") + (sev ? "7" : "") };
  $("sr-progs").innerHTML = SR_PROGS[fr.parent].map(p => {
    const rns = p.slice(0, -1), note = p[p.length - 1];
    return `<div class="sr-prog"><div class="sr-prog-row">${rns.map(r => { const c = byRn[r]; return `<span class="sr-pchip"><small>${r}</small><b>${c ? esc(c.label) : "?"}</b></span>`; }).join("")}</div><span class="muted">${esc(note)}</span></div>`;
  }).join("");
  // arpeggios
  $("sr-arps").innerHTML = `<div class="sr-arp-grid">` + chords.map(c => `<div class="sr-arp"><b>${esc(c.label)}</b><span>${c.notes.map(esc).join(" – ")}</span><small class="muted">holes ${[0, 2, 4, 6].slice(0, c.notes.length).map(k => (parentF.indexOf(c.deg) + k) % 7 + 1).join(", ")}</small></div>`).join("") + `</div>`;
  // modes (from the major parent)
  const majRoot = fr.parent === "major" ? root : spell(root, "b3"), majF = SR_PARENT.major;
  $("sr-modes").innerHTML = SR_MODES.map((m, i) => {
    const start = spell(majRoot, majF[i]), notes = [0, 1, 2, 3, 4, 5, 6].map(k => spell(majRoot, majF[(i + k) % 7]));
    const here = (fr.parent === "major" && i === 0) || (fr.parent === "minor" && i === 5);
    return `<div class="sr-mode${here ? " here" : ""}"><b>Start on hole ${i + 1}: ${esc(start)} ${m[0]}</b><span class="mono">${notes.map(esc).join(" ")}</span><span class="muted">${esc(m[1])}${here ? " (this is the card you're using)" : ""}</span></div>`;
  }).join("");
  try { localStorage.setItem("ct-sr", JSON.stringify({ key: srKey, frame: srFrame })); } catch (e) {}
}
function srSetPos(p, animate = true) {
  // keep the strip within its 3 octaves by wrapping without animation
  srPos = ((p % 12) + 12) % 12;
  srKey = bestRoot(ROOTS.find(r => pcOf(r) === srPos), srFormula()); $("sr-key").value = srKey;
  if (animate && Math.abs(p - srPosRaw) === 1) {
    // animate the one-step slide, then snap back into range
    const cw = $("sr-rule").clientWidth / 13, strip = $("sr-strip");
    strip.style.transition = ""; strip.style.transform = `translateX(${-(12 + p) * cw}px)`;
    srPosRaw = p; setTimeout(() => { srPosRaw = srPos; renderSlideRule(false); }, 260);
    return;
  }
  srPosRaw = srPos; renderSlideRule(false);
}
let srPosRaw = srPos;
$("sr-left").addEventListener("click", () => srSetPos(srPosRaw + 1));
$("sr-right").addEventListener("click", () => srSetPos(srPosRaw - 1));
$("sr-key").addEventListener("change", e => { srSetPos(pcOf(e.target.value), false); srKey = e.target.value; $("sr-key").value = srKey; renderSlideRule(false); });
$("sr-frame").addEventListener("change", e => { srFrame = e.target.value; srSyncKey(); renderSlideRule(false); });
$("sr-sev").addEventListener("change", () => renderSlideRule(false));
$("sr-rule").addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") { e.preventDefault(); srSetPos(srPosRaw + 1); }
  if (e.key === "ArrowRight") { e.preventDefault(); srSetPos(srPosRaw - 1); }
});
// drag the train
(() => {
  let x0 = null, p0 = 0, cw = 1;
  const strip = $("sr-strip"), rule = $("sr-rule");
  rule.addEventListener("pointerdown", e => { x0 = e.clientX; p0 = srPos; cw = rule.clientWidth / 13; strip.style.transition = "none"; rule.setPointerCapture(e.pointerId); });
  rule.addEventListener("pointermove", e => { if (x0 === null) return; strip.style.transform = `translateX(${-(12 + p0) * cw + (e.clientX - x0)}px)`; });
  const end = e => { if (x0 === null) return; const steps = Math.round((e.clientX - x0) / cw); x0 = null; strip.style.transition = ""; srPosRaw = p0; srSetPos(p0 - steps, false); };
  rule.addEventListener("pointerup", end); rule.addEventListener("pointercancel", end);
})();
$("sr-chords").addEventListener("click", e => {
  const b = e.target.closest("[data-chord]"); if (!b) return;
  openChord(b.dataset.chord);
});
$("sr-neck").addEventListener("click", () => {
  $("fb-mode").value = "scale"; $("fb-mode").dispatchEvent(new Event("change"));
  $("fb-root").value = ROOTS.find(r => pcOf(r) === pcOf(srKey)); $("fb-scale").value = srFrame;
  $("fb-root").dispatchEvent(new Event("change")); $("fb-scale").dispatchEvent(new Event("change"));
  goTab("fretboard");
});
let srResizeT = null;
window.addEventListener("resize", () => { clearTimeout(srResizeT); srResizeT = setTimeout(() => { if (!$("sliderule").hidden) renderSlideRule(false); }, 120); });
// first draw happens when the tab is shown (the rule needs its width)
const srObs = new MutationObserver(() => { if (!$("sliderule").hidden) renderSlideRule(false); });
srObs.observe($("sliderule"), { attributes: true, attributeFilter: ["hidden"] });
renderSlideRule(false);
window.ctReady = true;
