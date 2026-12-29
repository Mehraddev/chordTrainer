// ---- Barre chords ----
(() => {
  const N = null, OPEN_MIDI = [40, 45, 50, 55, 59, 64];
  // Frets are counted from the index finger (0 = under the index). Fingers: 1 index, 2 middle, 3 ring, 4 little.
  const FAM = {
    E: { string: 0, open: 4, says: "thick E string", shapes: {
      maj: [[0,2,2,1,0,0], [1,3,4,2,1,1], "Middle, ring and little finger make the E shape."],
      min: [[0,2,2,0,0,0], [1,3,4,1,1,1], "Same as major with the <b>middle finger lifted</b>."],
      "7": [[0,2,0,1,0,0], [1,3,1,2,1,1], "Same as major with the <b>little finger lifted</b>."],
      m7: [[0,2,0,0,0,0], [1,3,1,1,1,1], "Only the <b>ring finger</b> stays down behind the index."] } },
    A: { string: 1, open: 9, says: "A string", shapes: {
      maj: [[N,0,2,2,2,0], [0,1,2,3,4,1], "Middle, ring and little finger in a row, two frets up. Some players lay the ring finger flat across all three."],
      min: [[N,0,2,2,1,0], [0,1,3,4,2,1], "The open Am shape behind your index."],
      "7": [[N,0,2,0,2,0], [0,1,3,1,4,1], "Same as major with the finger in the middle of the row lifted."],
      m7: [[N,0,2,0,1,0], [0,1,3,1,2,1], "Same as minor with the <b>little finger lifted</b>."] } },
  };
  const KINDS = [["maj", "Major"], ["min", "Minor"], ["7", "7"], ["m7", "Minor 7"]];
  let fam = "E", kind = "maj", fret = 5;
  const rootAt = (f, n) => ROOTS[(FAM[f].open + n) % 12];
  const nameAt = (n, k = kind, f = fam) => niceName(rootAt(f, n), k);
  const shapeAt = (n, k = kind, f = fam) => {
    const [fr, fg] = FAM[f].shapes[k], frets = fr.map(x => x === null ? null : x + n);
    return { frets, fingers: fg, base: n, barre: null, label: "" };
  };
  const art = (n, k, f) => chordSVG(shapeAt(n, k, f), { label: nameAt(n, k, f) + ", index finger at fret " + n });
  const hear = v => { const m = v.frets.map((x, i) => x === null ? -1 : OPEN_MIDI[i] + x).filter(x => x > 0); m.forEach((x, i) => playTone(x, i * .05, 1.8)); };

  function render(center) {
    const F = FAM[fam], order = [...Array(12).keys()].map(i => i + 1); if (hand === "left") order.reverse();
    $("bc-hint").textContent = `This is your ${F.says}, ${hand === "left" ? "left" : "right"}-handed. Each fret is a chord. Tap one to put your index finger there.`;
    $("bc-kinds").innerHTML = KINDS.map(([k, t]) => `<button type="button" class="chip" data-kind="${k}" aria-pressed="${k === kind}">${t}</button>`).join("");
    const keep = $("bc-neck").scrollLeft;
    $("bc-neck").innerHTML = order.map(n => `<button type="button" data-fret="${n}" aria-pressed="${n === fret}" aria-label="Fret ${n}, ${nameAt(n)}"><b>${nameAt(n)}</b><small>fret ${n}</small></button>`).join("");
    const on = $("bc-neck").querySelector("[aria-pressed=true]");
    $("bc-neck").scrollLeft = center ? on.offsetLeft - $("bc-neck").offsetLeft - ($("bc-neck").clientWidth - on.offsetWidth) / 2 : keep;
    const nm = nameAt(fret), note = PCBOTH[(F.open + fret) % 12];
    $("bc-art").innerHTML = art(fret, kind, fam);
    $("bc-name").textContent = nm;
    $("bc-why").innerHTML = `Index finger flat at <b>fret ${fret}</b>. The ${F.says} there is ${note.length > 1 ? "" : "the note "}<b>${note.replace("/", " or ")}</b>, so the chord is ${/^[AEF]/.test(nm) ? "an" : "a"} <b>${nm}</b>.`;
    $("bc-fingers").innerHTML = F.shapes[kind][2];
    $("bc-four").innerHTML = KINDS.map(([k, t]) => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}"><b>${nameAt(fret, k)}</b>${art(fret, k, fam)}<small>${t}</small></button>`).join("");
    document.querySelectorAll("[data-fam]").forEach(b => b.setAttribute("aria-pressed", b.dataset.fam === fam));
    const E = { frets: [0,2,2,1,0,0], fingers: [0,3,4,2,0,0], base: 1, barre: null };
    $("bc-from").innerHTML = `<figure><b>E</b>${chordSVG(E, { label: "Open E without the index finger" })}<small>Open E, index finger free</small></figure><figure><b>F</b>${art(1, "maj", "E")}<small>Slide up one fret, index across</small></figure><figure><b>G</b>${art(3, "maj", "E")}<small>Slide to fret 3</small></figure>`;
  }
  const DRILLS = [["Slide two frets", "maj:5 maj:3"], ["Major and minor", "maj:5 min:5"], ["Three-chord song in G", "maj:3 maj:8 maj:10"], ["A minor loop", "min:5 maj:1 maj:8 maj:3"]];
  function renderDrills() {
    $("bc-drills").innerHTML = DRILLS.map(([t, s]) => `<div class="bc-drill"><span>${t}</span><div>${s.split(" ").map(x => { const [k, n] = x.split(":"); return `<button type="button" class="chip" data-go="${x}">${nameAt(+n, k, "E")} <small>fret ${n}</small></button>`; }).join("")}</div></div>`).join("");
  }
  // quick test: natural notes only, always the first family
  let ask = null, right = 0, tries = 0;
  function newQ() {
    const pool = [1, 3, 5, 7, 8, 10]; let n; do n = pool[Math.floor(Math.random() * pool.length)]; while (ask && n === ask.n);
    ask = { n, k: Math.random() < .5 ? "maj" : "min", done: false };
    $("bc-ask").textContent = nameAt(ask.n, ask.k, "E") + "?";
    $("bc-opts").innerHTML = pool.map(x => `<button type="button" class="chip" data-ans="${x}">Fret ${x}</button>`).join("");
  }
  const show = (n, k, f = fam) => { fret = n; kind = k; fam = f; render(true); };
  $("barre").addEventListener("click", e => {
    const t = s => e.target.closest(s); let b;
    if (b = t("[data-fret]")) { fret = +b.dataset.fret; render(); hear(shapeAt(fret)); }
    else if (b = t("[data-kind]")) { kind = b.dataset.kind; render(); hear(shapeAt(fret)); }
    else if (b = t("[data-fam]")) { fam = b.dataset.fam; render(); }
    else if (t("#bc-hear")) hear(shapeAt(fret));
    else if (b = t("button[data-go]")) { const [k, n] = b.dataset.go.split(":"); show(+n, k, "E"); hear(shapeAt(+n)); $("bc-kinds").scrollIntoView({ block: "center", behavior: "smooth" }); }
    else if ((b = t("[data-ans]")) && !ask.done) {
      const ok = +b.dataset.ans === ask.n; tries++; if (ok) right++; ask.done = true;
      const nm = nameAt(ask.n, ask.k, "E");
      $("bc-res").textContent = (ok ? "Yes. " : "Not quite. ") + `${nm} is at fret ${ask.n}` + (ask.k === "min" ? ", with the middle finger lifted." : ", with all four fingers down.");
      $("bc-opts").innerHTML = `<button type="button" class="btn small" data-next>Next one</button>`;
      $("bc-score").textContent = `${right} right out of ${tries}`;
    } else if (t("[data-next]")) { newQ(); $("bc-res").textContent = ""; }
  });
  document.querySelectorAll("button[data-hand]").forEach(b => b.addEventListener("click", () => render(true)));
  new MutationObserver(() => { if (!$("barre").hidden) render(true); }).observe($("barre"), { attributes: true, attributeFilter: ["hidden"] });
  render(true); renderDrills(); newQ();
  window.barreCheck = () => Object.keys(FAM).flatMap(f => KINDS.flatMap(([k]) => [...Array(12).keys()].map(i => ({ f, k, n: i + 1, name: nameAt(i + 1, k, f), root: rootAt(f, i + 1), v: shapeAt(i + 1, k, f) }))));
})();
