// ---- Chord slider: one row of holes per chord type, one strip of notes behind all of them ----
let toneCtx = null;
// midi = note number (60 is middle C), at = seconds from now, len = seconds
function playTone(midi, at = 0, len = 1) {
  try {
    toneCtx = toneCtx || new (window.AudioContext || window.webkitAudioContext)(); toneCtx.resume();
    const o = toneCtx.createOscillator(), g = toneCtx.createGain(), t = toneCtx.currentTime + at;
    o.type = "triangle"; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(toneCtx.destination); o.start(t); o.stop(t + len + .05);
  } catch (e) { toneCtx = null; }
}
(() => {
const FAM=[["Major family",["maj","6","7","maj7","add9","9","maj9"]],["Minor family",["min","m6","m7","mmaj7","m9"]],["Tense chords",["dim","m7b5","dim7","aug"]],["Neither major nor minor",["5","sus2","sus4","7sus4"]]];
const st=l=>parseLabel(l).semis+(parseLabel(l).deg>7?12:0);
const WHY={maj:"The basic happy chord. Every other row changes or adds to this one.",min:"Take the major chord and lower the 3 by one fret. That is the only difference.","6":"Major chord plus the 6.","7":"Major chord plus a lowered 7 (b7). Bluesy, and it wants to move on.",maj7:"Major chord plus the normal 7. One fret higher than the 7 chord, and much dreamier.",add9:"Major chord plus the 9, with no 7.","9":"The 7 chord with a 9 on top.",maj9:"The maj7 chord with a 9 on top.",m6:"Minor chord plus the 6.",m7:"Minor chord plus the lowered 7 (b7). Mellow.",mmaj7:"Minor chord plus the normal 7. Mysterious.",m9:"The m7 chord with a 9 on top.",dim:"Minor chord with the 5 lowered one fret. Tense.",m7b5:"The dim chord plus a b7.",dim7:"The dim chord with the 7 lowered twice. Every note is 3 frets apart.",aug:"Major chord with the 5 raised one fret. Unsettled.","5":"Just the 1 and the 5. No 3, so it is neither happy nor sad.",sus2:"Swap the 3 for the 2. It sounds unfinished.",sus4:"Swap the 3 for the 4. It wants to fall back to major.","7sus4":"The 7 chord with the 3 swapped for the 4."};
let pos=5,sel="maj",set="main",cols=15;
const rootName=()=>ROOTS[pos];
const groups=()=>set==="main"?FAM:[...new Set(CHORD_TYPES.map(t=>t.g))].map(g=>[g,CHORD_TYPES.filter(t=>t.g===g).map(t=>t.id)]);
const paper=()=>`<div class="pap">${Array.from({length:60},(_,n)=>`<span data-n="${n}">${PCNAME[n%12]}</span>`).join("")}</div>`;
function build(){
  const g=groups();cols=Math.max(...g.flatMap(x=>x[1]).flatMap(id=>TYPE[id].f.map(st)))+1;
  $("cs-board").innerHTML=`<div class="row ruler"><span class="lab"><small>All the notes</small></span><div class="trk">${paper()}</div></div>`+g.map(([n,ids])=>`<div class="fam">${n}</div>`+ids.map(id=>{const m=new Map(TYPE[id].f.map(l=>[st(l),l]));return `<button type="button" class="row" data-id="${id}"><span class="lab"><b></b><small>${TYPE[id].name}</small></span><div class="trk">${paper()}<div class="cov">${Array.from({length:cols},(_,c)=>m.has(c)?`<i class="h${c===0?" r":""}">${m.get(c)}</i>`:"<i></i>").join("")}</div></div></button>`}).join("")).join("");
  size();draw();
}
function size(){const b=$("cs-board");if(!b.clientWidth)return;const lab=parseFloat(getComputedStyle(b).getPropertyValue("--lab")),w=b.clientWidth-(innerWidth<=620?8:16)-lab;b.style.setProperty("--n",cols);b.style.setProperty("--cw",Math.min(48,w/cols)+"px");move()}
const cw=()=>parseFloat($("cs-board").style.getPropertyValue("--cw"));
function move(x=0){$("cs-board").style.setProperty("--dx",-(12+pos)*cw()+x+"px")}
function draw(){
  const r=rootName();$("cs-key").textContent=r+(ROOT_ALT[r]?" / "+ROOT_ALT[r]:"");
  $("cs-two").textContent=ROOT_ALT[r]?`${r} and ${ROOT_ALT[r]} are the same fret with two names. Each row uses the name people normally write.`:"";
  $("cs-board").querySelectorAll(".row[data-id]").forEach(row=>{const id=row.dataset.id,nr=niceRoot(r,id),base=12+pos,names=new Map(TYPE[id].f.map(l=>{const n=spell(nr,l);return[base+st(l),n.length>2?plainName(n):n]}));
    row.querySelector("b").textContent=niceName(r,id);row.classList.toggle("sel",id===sel);
    row.querySelectorAll(".pap span").forEach(s=>{const n=+s.dataset.n;s.textContent=names.get(n)||PCNAME[n%12]})});
  const nr=niceRoot(r,sel),v=chordVoicings(r,sel)[0],f=TYPE[sel].f;
  let D=$("cs-det");if(!D){D=document.createElement("div");D.id="cs-det";D.className="det"}
  const at=$("cs-board").querySelector(`.row[data-id="${CSS.escape(sel)}"]`)||$("cs-board").querySelector(".row[data-id]");at.after(D);
  D.innerHTML=`<div>${chordSVG(v,{label:niceName(r,sel)})}</div><div><h3>${niceName(r,sel)}</h3><p class="eq">${f.map(l=>l).join(" + ")} = ${chordNotes(nr,sel).map(n=>n.name.length>2?plainName(n.name):n.name).join(" ")}</p><p>${WHY[sel]||"Made from the notes in its holes."}</p><button class="btn small" id="cs-hear">Hear it</button> <button class="btn small ghost" id="cs-more">All shapes</button></div>`;
  $("cs-more").onclick=()=>openChord(niceName(r,sel));
  $("cs-hear").onclick=()=>{f.forEach((l,i)=>playTone(48+pos+st(l),i*.28,.9));f.forEach(l=>playTone(48+pos+st(l),f.length*.28+.15,1.8))};
}
const go=n=>{pos=((n%12)+12)%12;move();draw()};
$("cs-up").onclick=()=>go(pos+1);$("cs-dn").onclick=()=>go(pos-1);
let x0=null,moved=false;const B=$("cs-board");
B.addEventListener("pointerdown",e=>{x0=e.clientX;moved=false});
addEventListener("pointermove",e=>{if(x0===null)return;const d=e.clientX-x0;if(Math.abs(d)>6){moved=true;B.classList.add("drag")}if(moved)move(Math.max(-12*cw(),Math.min(12*cw(),d)))});
const end=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;B.classList.remove("drag");if(moved)go(pos-Math.round(Math.max(-12*cw(),Math.min(12*cw(),d))/cw()))};
addEventListener("pointerup",end);addEventListener("pointercancel",()=>{x0=null;B.classList.remove("drag");move()});
B.addEventListener("click",e=>{if(moved){moved=false;return}const r=e.target.closest("[data-id]");if(r){sel=r.dataset.id;draw();$("cs-det").scrollIntoView({block:"nearest",behavior:"smooth"})}});
document.querySelectorAll("[data-csset]").forEach(b=>b.onclick=()=>{set=b.dataset.csset;document.querySelectorAll("[data-csset]").forEach(x=>x.setAttribute("aria-pressed",x===b));build()});
addEventListener("resize",size);
let mode="chords";try{mode=localStorage.getItem("ct-srmode")||"chords"}catch(e){}
function setMode(m,sync){mode=m;$("sr-chordmode").hidden=m!=="chords";$("sr-scalemode").hidden=m==="chords";document.querySelectorAll("[data-srmode]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.srmode===m));try{localStorage.setItem("ct-srmode",m)}catch(e){}
  if(sync&&m==="chords")go(pcOf(srKey));if(sync&&m!=="chords"){srSetPos(pos,false)}size();renderSlideRule(false)}
document.querySelectorAll("[data-srmode]").forEach(x=>x.onclick=()=>setMode(x.dataset.srmode,true));
document.querySelectorAll("button[data-hand]").forEach(x=>x.addEventListener("click",draw));
new MutationObserver(()=>{if(!$("sliderule").hidden)size()}).observe($("sliderule"),{attributes:true,attributeFilter:["hidden"]});
build();setMode(mode);
window.openSlider=(root,type)=>{setMode("chords");set="main";document.querySelectorAll("[data-csset]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.csset==="main"));build();if(type)sel=type;go(pcOf(root));goTab("sliderule")};
})();
