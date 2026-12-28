// ---- Lessons ----
(() => {
  const semi = l => parseLabel(l).semis, MAJ = ["1","2","3","4","5","6","7"], MIN = ["1","2","b3","4","5","b6","b7"];
  const play = (root, labels, together) => { const base = 48 + pcOf(root); let last = -1; const m = labels.map(l => { let x = semi(l); while (x <= last) x += 12; return last = x; }); m.forEach((x, i) => playTone(base + x, together ? 0 : i * .3, together ? 1.8 : .9)); };
  // 12 boxes starting from a note, with some lit
  const strip = (root, labels, showNum) => { const on = new Map(labels.map(l => [semi(l), l])); return `<div class="twelve">${Array.from({ length: 12 }, (_, i) => `<span class="${on.has(i) ? "on" : ""}">${on.has(i) ? spell(root, on.get(i)) : PCNAME[(pcOf(root) + i) % 12]}${showNum ? `<small>${on.get(i) || "&nbsp;"}</small>` : ""}</span>`).join("")}</div>`; };
  const picks = (list, cur) => `<div class="les-picks">${list.map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join("")}</div>`;
  const hearBtn = `<button type="button" class="btn small" data-hear>Hear it</button>`;
  const same = a => a.map(x => [x, x]);
  const shape = (root, type) => `<figure>${chordSVG(chordVoicings(root, type)[0], { label: chordName(root, type) })}<figcaption>${chordName(root, type)}</figcaption></figure>`;
  // one string as a row of buttons
  const neck = (open, cur) => { const f = [...Array(13).keys()]; if (hand === "left") f.reverse(); return `<div class="neck">${f.map(x => `<button type="button" data-v="${x}" class="${x === +cur ? "on" : x % 12 === cur % 12 ? "same" : ""}">${PCNAME[(open + x) % 12]}<small>${x || "open"}</small></button>`).join("")}</div>`; };
  const GAPS = ["the same note", "one fret. The smallest step there is", "two frets. The usual step in a scale", "a minor 3rd. This gap makes a chord sound sad", "a major 3rd. This gap makes a chord sound happy", "a 4th", "a tritone. The tense one", "a 5th. The strong gap inside a power chord", "a minor 6th", "a major 6th", "a minor 7th (b7)", "a major 7th", "an octave. The same note, higher"];

  const LESSONS = [
    { t: "There are only 12 notes", say: "Every song you know is made from the same 12 notes. Each fret is one note further along. After 12 you are back where you started, just higher.",
      try: "This is your thickest string. Tap a fret.", v: "0",
      draw: v => neck(4, v) + `<p>${v === "0" ? "Open string: E. Fret 12 is outlined because it is E too." : v === "12" ? "E again. You have passed all 12 notes and come home, one octave higher." : `Fret ${v}: ${PCBOTH[(4 + +v) % 12]}. That is ${v} ${v === "1" ? "note" : "notes"} up from E.`}</p>`,
      hear: v => playTone(40 + +v, 0, 1.4), tapHear: true,
      more: "Some frets have two names, like C# and Db. It is one sound with two spellings.",
      q: "You are on E. What is one fret higher?", o: ["F#", "F", "Eb"], a: "F", yes: "E goes straight to F with nothing in between. B to C does the same.", no: "Look at the string above. What is on fret 1?" },
    { t: "Counting frets", say: "Music is about the distance between notes, more than the notes themselves. Guitarists measure it in frets. Each distance has its own sound, wherever you play it.",
      try: "This is the A string. Tap a fret to hear it after the open string.", v: "3",
      draw: v => neck(9, v) + `<p><b>A to ${PCBOTH[(9 + +v) % 12]}</b>: ${v === "0" ? "" : v + (v === "1" ? " fret, " : " frets, ")}${v === "1" ? "the smallest step there is" : v === "2" ? "the usual step in a scale" : GAPS[+v]}.</p>`,
      hear: v => { playTone(45, 0, .9); playTone(45 + +v, .5, 1.4); }, tapHear: true,
      more: "Compare fret 3 and fret 4. That one-fret difference is what separates sad from happy.",
      q: "How many frets from A up to C?", o: ["2", "3", "4"], a: "3", yes: "A, A#, B, C: three steps.", no: "Count the frets on the string above, starting after the open A." },
    { t: "The major scale: 7 of the 12", say: "Most songs don't use all 12 notes. They pick 7. The major scale always picks them with the same steps: 2, 2, 1, 2, 2, 2, 1 frets. That is the do-re-mi you already know.",
      try: "Change the starting note. The lit boxes never move.", v: "C",
      draw: v => picks(same(["C", "G", "D", "A", "E", "F"]), v) + strip(v, MAJ, true) + `<p><b>${v} major:</b> ${MAJ.map(l => spell(v, l)).join(" ")}</p>` + hearBtn,
      hear: v => play(v, [...MAJ, "1"]),
      more: "The numbers under the boxes matter most. Musicians say \"the 5\" instead of \"G\", because the number works in every key.",
      q: "In C major, what is number 5?", o: ["F", "G", "A"], a: "G", yes: "C D E F G. G is the fifth one.", no: "Set the scale to C and find the box with 5 under it." },
    { t: "Making a chord", say: "Take the 7 notes of a scale. Start on one, skip one, take one, skip one, take one. Those three notes are a chord.",
      try: "Tap any note of C major to build a chord from it.", v: "0",
      draw: v => { const i = +v, use = [0, 2, 4].map(k => (i + k) % 7), c = keyChords("C", "major")[i]; return `<div class="les-row7">${MAJ.map((l, k) => `<button type="button" data-v="${k}" class="${use.includes(k) ? "on" : ""}">${spell("C", l)}</button>`).join("")}</div><p><b>${chordName(c.root, c.tri)}</b> = ${use.map(k => spell("C", MAJ[k])).join(" + ")}</p>` + hearBtn; },
      hear: v => { const n = [0, 2, 4].map(k => { const x = +v + k; return 48 + semi(MAJ[x % 7]) + (x > 6 ? 12 : 0); }); n.forEach((m, i) => playTone(m, i * .3, .9)); n.forEach(m => playTone(m, 1.05, 1.8)); }, tapHear: true,
      more: "You strum five or six strings but a basic chord has only three notes. The rest are the same notes again, higher or lower.",
      q: "Start on G and skip as you go: G, B and ...?", o: ["C", "D", "E"], a: "D", yes: "G, skip A, B, skip C, D. That is a G chord.", no: "After B, skip C." },
    { t: "Major to minor", say: "Happy and sad chords are nearly the same. Take the middle note of a major chord and move it down one fret. Now it is minor.",
      try: "Pick a chord and compare the two shapes.", v: "E",
      draw: v => picks(same(["E", "A", "D"]), v) + `<div class="les-shapes">${shape(v, "maj")}${shape(v, "min")}</div><p>Middle note: <b>${spell(v, "3")}</b> in ${v}, <b>${spell(v, "b3")}</b> in ${v}m. The other two notes stay.</p>` + hearBtn,
      hear: v => { const b = 48 + pcOf(v); [0, 4, 7].forEach(s => playTone(b + s, 0, 1.2)); [0, 3, 7].forEach(s => playTone(b + s, 1.3, 1.6)); },
      more: "With E you can see it on the neck: lift your index finger and E becomes Em.",
      q: "E major is E, G#, B. What is E minor?", o: ["E G B", "E A B", "E G# C"], a: "E G B", yes: "G# moved down one fret to G. Nothing else changed.", no: "Only the middle note moves, and only by one fret." },
    { t: "Adding a 7th", say: "Keep skipping and you get a fourth note, the 7th. There are two kinds, one fret apart, and they feel very different.",
      try: "Switch between them and listen to the last note.", v: "maj",
      draw: v => picks([["maj", "C"], ["7", "C7"], ["maj7", "Cmaj7"]], v) + strip("C", TYPE[v].f, true) + `<div class="les-shapes">${shape("C", v)}</div><p>${{ maj: "Plain C. Settled and bright.", 7: "C7 adds Bb, the lowered 7. Bluesy, and it wants to go somewhere, usually to F.", maj7: "Cmaj7 adds B, the normal 7. Soft and dreamy." }[v]}</p>` + hearBtn,
      hear: v => { play("C", TYPE[v].f); TYPE[v].f.forEach(l => playTone(48 + semi(l), 1.35, 1.8)); }, tapHear: true,
      more: "Names make sense now. 7 means the lowered one, maj7 means the normal one.",
      q: "C, E, G and B together is which chord?", o: ["C7", "Cmaj7", "Cm"], a: "Cmaj7", yes: "B is the normal 7th of C, so it is maj7.", no: "Is B the normal 7 or the lowered one? Check the boxes above." },
    { t: "The slider: every chord at once", say: "You now know the trick. Every chord is a pattern of holes over the same 12 notes. The slider puts all the patterns under each other, so you can see what each one changes.",
      try: "Choose a note, then open the slider and tap a few rows.", v: "G",
      draw: v => picks(same(["G", "C", "F", "A"]), v) + ["maj", "7", "maj7", "min"].map(t => `<div class="les-mini"><b>${chordName(v, t)}</b>${strip(v, TYPE[t].f)}</div>`).join("") + `<button type="button" class="btn small" data-slider>Open the slider on ${v}</button>`,
      more: "Look down the rows and notice how little changes from one to the next.",
      q: "G is G, B, D. What does G7 add?", o: ["E", "F", "F#"], a: "F", yes: "F is the lowered 7 of G. F# would make it Gmaj7.", no: "Set the note to G above and compare the first two rows." },
    { t: "Chords that belong together", say: "Build a chord on each of the 7 notes of a scale and you get 7 chords that fit together. That family is called a key. It is why the same few chords keep turning up in songs.",
      try: "Pick a key.", v: "G",
      draw: v => picks(same(["C", "G", "D", "A", "E"]), v) + `<div class="les-fam">${keyChords(v, "major").map(c => `<button type="button" class="sr-chord" data-chord="${chordName(c.root, c.tri)}"><small>${c.numeral}</small><b>${chordName(c.root, c.tri)}</b></button>`).join("")}</div>` + hearBtn,
      hear: v => keyChords(v, "major").forEach((c, i) => TYPE[c.tri].f.forEach(l => playTone(48 + pcOf(v) + semi(MAJ[i]) + semi(l), i * .6, .8))),
      more: "Big numerals are major and small ones are minor. It is always the same order: major, minor, minor, major, major, minor, diminished. You can ignore the diminished one for now.",
      q: "Which of these is not in the key of G?", o: ["C", "Em", "F"], a: "F", yes: "G has F# in it, not F, so a plain F chord sounds like a visitor.", no: "That one is in the family. Set the key to G and look." },
    { t: "Songs by number", say: "Because every key works the same way, you can write a song as numbers. I, IV and V are chords 1, 4 and 5 of any key. Learn the numbers once and you can play the song in any key.",
      try: "Pick a key and see the same two songs change.", v: "G",
      draw: v => { const k = keyChords(v, "major"), row = (t, n) => `<div class="les-prog"><span class="muted">${t}</span><div class="sr-prog-row">${n.map(x => `<span class="sr-pchip"><small>${k[x - 1].numeral}</small><b>${chordName(k[x - 1].root, k[x - 1].tri)}</b></span>`).join("")}</div></div>`; return picks(same(["C", "G", "D", "A"]), v) + row("Three-chord song", [1, 4, 5, 1]) + row("Pop loop", [1, 5, 6, 4]) + hearBtn; },
      hear: v => [1, 5, 6, 4].forEach((n, i) => { const c = keyChords(v, "major")[n - 1]; TYPE[c.tri].f.forEach(l => playTone(48 + pcOf(v) + semi(MAJ[n - 1]) + semi(l), i * .9, 1.1)); }),
      more: "Song too high to sing? Keep the numbers and move to another key.",
      q: "I, IV, V in C is C, F, G. What is it in G?", o: ["G C D", "G A B", "G D E"], a: "G C D", yes: "Count along G major: G is 1, C is 4 and D is 5.", no: "Count along the scale: G A B C D. Which are 1, 4 and 5?" },
    { t: "The pentatonic: 5 notes for solos", say: "Take the 7 notes of A minor and drop the two that cause clashes, B and F. The 5 left are A, C, D, E and G. That is the A minor pentatonic, the scale for solos and noodling.",
      try: "Switch between 7 notes and 5.", v: "5",
      draw: v => { const f = v === "5" ? ["1", "b3", "4", "5", "b7"] : MIN; return picks([["7", "A minor, 7 notes"], ["5", "Pentatonic, 5 notes"]], v) + strip("A", f, true) + `<p>${f.map(l => spell("A", l)).join(" ")}</p>` + hearBtn + ` <button type="button" class="btn small ghost" data-go2="pentatonics">Play it: Box 1</button>`; },
      hear: v => play("A", v === "5" ? ["1", "b3", "4", "5", "b7", "1"] : [...MIN, "1"]),
      more: "Finish your phrases on A, the home note, and they will sound complete.",
      q: "C major pentatonic has the same 5 notes as which scale?", o: ["A minor pentatonic", "C minor pentatonic", "G minor pentatonic"], a: "A minor pentatonic", yes: "Same notes, different home. That is why one shape gives you two scales.", no: "C, D, E, G and A. Which scale above uses exactly those?" },
  ];

  let cur = 0, done = [], val = LESSONS.map(l => l.v);
  try { const s = JSON.parse(localStorage.getItem("ct-lessons") || "{}"); if (Array.isArray(s.done)) done = s.done; if (LESSONS[s.cur]) cur = s.cur; } catch (e) {}
  const save = () => { try { localStorage.setItem("ct-lessons", JSON.stringify({ cur, done })); } catch (e) {} };
  const list = () => { $("les-list").innerHTML = LESSONS.map((l, i) => `<li><button type="button" data-l="${i}"${i === cur ? ' aria-current="true"' : ""}><span class="n">${done.includes(i) ? "✓" : i + 1}</span>${l.t}${done.includes(i) ? '<span class="sr-only"> (done)</span>' : ""}</button></li>`).join(""); const b = $("les-list").children[cur]; $("les-list").scrollLeft = b.offsetLeft - $("les-list").offsetLeft - 12; };
  const stage = () => { $("les-stage").innerHTML = LESSONS[cur].draw(val[cur]); const n = document.querySelector("#les-stage .neck"), on = n && n.querySelector(".on"); if (on) n.scrollLeft = on.offsetLeft - n.offsetLeft - n.clientWidth / 2; };
  function show() {
    const l = LESSONS[cur]; list();
    $("les").innerHTML = `<p class="muted les-n">Lesson ${cur + 1} of ${LESSONS.length}</p><h3>${l.t}</h3><p>${l.say}</p><p class="stp">Try it</p><p>${l.try}</p><div id="les-stage"></div><p class="les-more">${l.more}</p>
      <p class="stp">Check: ${l.q}</p><div class="les-picks" id="les-q">${l.o.map(o => `<button type="button" class="chip" data-o="${o}">${o}</button>`).join("")}</div><p id="les-a" role="status"></p>
      <div class="les-nav"><button type="button" class="btn ghost" id="les-prev"${cur ? "" : " disabled"}>Back</button><button type="button" class="btn" id="les-next">${cur < LESSONS.length - 1 ? "Next lesson" : "Finish"}</button></div>`;
    stage();
  }
  const open = i => { cur = i; save(); show(); if (!$("lessons").hidden) $("les").scrollIntoView({ block: "start" }); };
  $("les-list").addEventListener("click", e => { const b = e.target.closest("[data-l]"); if (b) open(+b.dataset.l); });
  $("les").addEventListener("click", e => {
    const l = LESSONS[cur], t = s => e.target.closest(s); let b;
    if (b = t("[data-o]")) {
      const ok = b.dataset.o === l.a; $("les-a").textContent = (ok ? "Yes. " : "Not quite. ") + (ok ? l.yes : l.no); $("les-a").className = ok ? "ok" : "";
      $("les-q").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
      if (ok && !done.includes(cur)) { done.push(cur); save(); list(); }
    } else if (t("[data-hear]")) l.hear(val[cur]);
    else if (t("[data-slider]")) openSlider(val[cur], "7");
    else if (b = t("[data-go2]")) goTab(b.dataset.go2);
    else if (b = t("[data-chord]")) openChord(b.dataset.chord);
    else if (b = t("#les-stage [data-v]")) { val[cur] = b.dataset.v; const n = document.querySelector("#les-stage .neck"), x = n && n.scrollLeft; stage(); if (n) document.querySelector("#les-stage .neck").scrollLeft = x; if (l.tapHear) l.hear(val[cur]); }
    else if (t("#les-prev")) open(cur - 1);
    else if (t("#les-next")) { if (cur < LESSONS.length - 1) open(cur + 1); else goTab("sliderule"); }
  });
  document.querySelectorAll("button[data-hand]").forEach(b => b.addEventListener("click", show));
  new MutationObserver(() => { if (!$("lessons").hidden) { list(); stage(); } }).observe($("lessons"), { attributes: true, attributeFilter: ["hidden"] });
  show();
})();
