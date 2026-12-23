/* Motor de lecciones de LitFader, copiado de litmir/index.html con tools/motor.py */
let lang = "es";
const app = document.getElementById("app");
const audioUrl = p => p;
async function getText(u){ const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.text(); }
const store = {
  get(k,d){try{const v=localStorage.getItem("lm:"+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem("lm:"+k,JSON.stringify(v))}catch(e){} }
};

const t = k => ({notFound:"—", back:"←"})[k] || k;

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function inline(s){ return esc(s).replace(/\[([^\]]+)\]\(((?:#|https?:\/\/|[\w.\/-])[^)\s]*)\)/g,'<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*\{([^}]+)\}/g,'<strong class="gloss" tabindex="0" data-tr="$2">$1</strong>').replace(/_{2,}/g,"\u0001").replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/(^|[^*])\*(?!\s)(.+?)\*/g,"$1<em>$2</em>").replace(/(^|\W)_(?!\s)(.+?)_(?=\W|$)/g,"$1<em>$2</em>").replace(/\u0001/g,'<span class="blank"></span>'); }
function renderText(md){
  return md.replace(/\r/g,"").split(/\n\s*\n/).map(b => b.trim()).filter(b => b && !/^<!--\s*pagebreak\s*-->$/i.test(b)).map(b => {
    if (/^(\*\s*){3,}$|^(-\s*){3,}$|^⁂$/.test(b)) return "<hr>";
    let lk = b.match(/^\[!\[([^\]]*)\]\(([^)\s]+)\)\]\(((?:#|https?:\/\/)[^)\s]*)\)$/);
    if (lk) return `<figure class="linked"><a href="${esc(lk[3])}"><img src="${esc(lk[2])}" alt="${esc(lk[1])}" loading="lazy"></a></figure>`;
    const gm = b.match(/^:::\s*gallery(?:\s+([a-z-]+))?\s*\n/i);
    if (gm) { const items = b.split("\n").slice(1).map(r => r.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)).filter(Boolean);
      return `<div class="gallery${gm[1] ? " " + esc(gm[1]) : ""}">${items.map(x => `<figure><a href="${esc(x[2])}" target="_blank" rel="noopener"><img src="${esc(x[2])}" alt="${esc(x[1])}" loading="lazy"></a>${x[1] ? `<figcaption>${inline(x[1])}</figcaption>` : ""}</figure>`).join("")}</div>`; }
    const ddm = b.match(/^:::\s*(arrastrar|unir)\s*\n([\s\S]*)$/i);
    if (ddm) return ddHTML(ddm[1].toLowerCase(), ddm[2]);
    const au = b.match(/^!audio\[([^\]]*)\]\(([^)\s]+)\)$/);
    /* !audio[título](carpeta/#N): canción guardada en N trozos (000.part…) en el repositorio de audio; se arma al tocar ▶ */
    const auP = au && au[2].match(/^(.+?)\/?#(\d+)$/);
    if (auP) return `<figure class="audio au-parts" data-folder="${esc(auP[1])}" data-n="${auP[2]}"><button type="button" class="au-go">▶ <span>${au[1] ? inline(au[1]) : "♪"}</span></button><audio controls preload="none" hidden></audio><small class="au-st" aria-live="polite"></small></figure>`;
    if (au) return `<figure class="audio"><audio controls preload="none" src="${esc(audioUrl(au[2]))}"></audio>${au[1] ? `<figcaption>${inline(au[1])}</figcaption>` : ""}</figure>`;
    let m = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    /* ![m|Подпись](src) — картинка среднего размера с подписью; ![w|Подпись](src) — широкая с подписью */
    const mcap = m && m[1].match(/^([mw])\|(.+)$/);
    if (mcap) return `<figure class="${mcap[1] === "m" ? "mid" : "wide"} cap"><img src="${esc(m[2])}" alt="${esc(mcap[2])}" loading="lazy"><figcaption>${inline(mcap[2])}</figcaption></figure>`;
    if (m) return m[1] === "m" ? `<figure class="mid"><img src="${esc(m[2])}" alt="" loading="lazy"></figure>` : `<figure><img src="${esc(m[2])}" alt="${esc(m[1])}" loading="lazy"></figure>`;
    if (/^##\s/.test(b)) return "<h2>" + inline(b.replace(/^#+\s*/,"")) + "</h2>";
    if (/^#{3,6}\s/.test(b)) return "<h3>" + inline(b.replace(/^#+\s*/,"")) + "</h3>";
    if (/^\|/.test(b)) { const rows = b.split("\n").filter(r => !/^\|[\s|:-]+\|?$/.test(r)).map(r => r.replace(/^\||\|$/g,"").split("|").map(c => inline(c.trim())));
      return '<div class="tbl"><table>' + rows.map((r,i) => "<tr>" + r.map(c => i ? "<td>"+c+"</td>" : "<th>"+c+"</th>").join("") + "</tr>").join("") + "</table></div>"; }
    if (/^- /.test(b) && b.split("\n").every(r => /^- /.test(r))) return "<ul>" + b.split("\n").map(r => "<li>" + inline(r.slice(2)) + "</li>").join("") + "</ul>";
    if (/^>/.test(b)) return "<blockquote><p>" + inline(b.replace(/^>\s?/gm,"")).replace(/\n/g,"<br>") + "</p></blockquote>";
    const psy = b.match(/^([\s\S]*?)\s*\[\[@([A-Z])\s+([^|\]]+)\|@([A-Z])\s+([^\]]+)\]\]\s*$/);
    if (psy) return `<div class="psy"><p class="psyq">${inline(psy[1])}</p><div class="psyb"><button type="button" data-k="${psy[2]}" aria-pressed="false">${inline(psy[3].trim())}</button><button type="button" data-k="${psy[4]}" aria-pressed="false">${inline(psy[5].trim())}</button></div></div>`;
    const psyr = b.match(/^\{=([A-Z])\}\s*([\s\S]+)$/);
    if (psyr) return `<div class="psyr" data-k="${psyr[1]}" hidden><p>${inline(psyr[2]).replace(/\n/g,"<br>")}</p></div>`;
    const bd = b.match(/^([\s\S]*?)\s*\[\[=\s*([^\]]+?)\s*=>\s*([^\]]+?)\s*\]\]\s*$/);
    if (bd) { const tiles = bd[2].split("/").map(w => w.trim()).filter(Boolean), alts = bd[3].split("|").map(w => w.trim()).filter(Boolean);
      return `<div class="bd" data-alts="${esc(alts.join("|"))}">${bd[1].trim() ? `<span class="vfq">${inline(bd[1].trim())}</span>` : ""}<div class="bdline"></div><div class="bdbank">${tiles.map((w,i) => `<button type="button" class="bdt" data-i="${i}">${esc(w)}</button>`).join("")}</div></div>`; }
    const tx = b.match(/^([\s\S]*?)\s*\[\[~\s*([^\]]+?)\s*\]\]\s*$/);
    if (tx) { const alts = tx[2].split("|").map(w => w.trim()).filter(Boolean);
      return `<div class="tx" data-alts="${esc(alts.join("|"))}"><span class="vfq">${inline(tx[1].trim())}</span><input type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></div>`; }
    const mc = b.match(/^([\s\S]*?)\s*\[\[([^\]]*\|[^\]]*)\]\]([\s\S]*)$/);
    if (mc) { const ops = mc[2].split("|"); const a = ops.findIndex(o => o.trim().startsWith("*"));
      const q = mc[3].trim() ? inline(mc[1]) + " ＿＿＿ " + inline(mc[3].trim()) : inline(mc[1]);
      return `<p class="mc" data-a="${a}"><span class="vfq">${q}</span><select aria-label="Respuesta"><option value="" selected disabled>${({pt:"— escolha —",it:"— scegli —",en:"— choose —",ru:"— выбери —",fr:"— choisis —"})[lang] || "— elige —"}</option>${ops.map((o,i) => `<option value="${i}">${esc(o.trim().replace(/^\*/,""))}</option>`).join("")}</select></p>`; }
    const vf = b.match(/^([\s\S]*?)\s*\(\s*V\s*\/\s*F\s*\)\s*\{([VF])\}\s*$/);
    if (vf) return `<p class="vf" data-a="${vf[2]}"><span class="vfq">${inline(vf[1])}</span><span class="vfb"><button type="button" data-v="V" aria-pressed="false">V</button><button type="button" data-v="F" aria-pressed="false">F</button></span></p>`;
    return "<p>" + inline(b).replace(/\n/g,"<br>") + "</p>";
  }).join("\n");
}

/* Interactive true/false exercises: lines "a) … ( V / F ){F}" */
const QUIZ_T = {ld:["Kontroli","korrekt","Proba snova"], es:["Comprobar","correctas","Volver a intentar"], it:["Verifica","corrette","Riprova"], en:["Check","correct","Try again"], ru:["Проверить","правильно","Ещё раз"], pt:["Verificar","corretas","Tentar de novo"], fr:["Vérifier","correctes","Réessayer"], de:["Prüfen","richtig","Nochmal"], cs:["Zkontrolovat","správně","Zkusit znovu"], pl:["Sprawdź","poprawnie","Spróbuj ponownie"], sr:["Провери","тачно","Покушај поново"], bg:["Провери","вярно","Опитай пак"], eo:["Kontroli","ĝustaj","Reprovi"], tr:["Kontrol et","doğru","Tekrar dene"], ia:["Verificar","correcte","Reprobar"], isv:["Provjerj","pravilno","Poprobuj opet"], la:["Proba","recta","Iterum"], sw:["Angalia","sahihi","Jaribu tena"], vec:["Controla","giuste","Prova ancora"]};
/* Word-order ("[[= a / b / c => Answer]]") and typed ("[[~ Answer|Alt]]") exercises share the check button with V/F and selects */
const EX_T = {it:["Tocca le parole nell'ordine giusto","Scrivi qui…","Risposta giusta:"], es:["Toca las palabras en el orden correcto","Escribe aquí…","Respuesta correcta:"], en:["Tap the words in the right order","Type here…","Correct answer:"], ru:["Нажимай на слова в правильном порядке","Пиши здесь…","Правильный ответ:"], pt:["Toque as palavras na ordem certa","Escreva aqui…","Resposta certa:"], fr:["Touche les mots dans le bon ordre","Écris ici…","Bonne réponse :"], de:["Tippe die Wörter in der richtigen Reihenfolge","Hier schreiben…","Richtige Antwort:"]};
const exNorm = v => String(v || "").normalize("NFC").toLowerCase().replace(/[’‘`´]/g,"'").replace(/[.,!?¿¡«»"“”„—–…;:()]/g," ").replace(/\s+/g," ").trim();
const exBare = v => exNorm(v).normalize("NFD").replace(/[̀-ͯ]/g,"");
function exRight(p){
  if (!p.dataset.alts) return p.dataset.sel === p.dataset.a ? 1 : 0;
  const v = p.dataset.sel || "", alts = p.dataset.alts.split("|");
  if (!exNorm(v)) return 0;
  if (alts.some(a => exNorm(a) === exNorm(v))) return 1;
  return p.classList.contains("tx") && alts.some(a => exBare(a) === exBare(v)) ? 0.5 : 0;
}
function exMark(p, r, label){
  p.classList.toggle("ok", r > 0); p.classList.toggle("bad", r === 0);
  let f = p.querySelector(".exfix");
  if (p.dataset.alts && r < 1){ if (!f){ f = document.createElement("div"); f.className = "exfix"; p.appendChild(f); } f.innerHTML = esc(label) + " <b>" + esc(p.dataset.alts.split("|")[0]) + "</b>"; }
  else if (f) f.remove();
}
function exUnmark(p){ p.classList.remove("ok","bad"); const f = p.querySelector(".exfix"); if (f) f.remove(); }
function exClear(p){
  delete p.dataset.sel; exUnmark(p);
  p.querySelectorAll("button[data-v]").forEach(x => x.setAttribute("aria-pressed","false"));
  const sel = p.querySelector("select"); if (sel) sel.selectedIndex = 0;
  const inp = p.querySelector("input"); if (inp) inp.value = "";
  const bank = p.querySelector(".bdbank");
  if (bank) [...p.querySelectorAll(".bdt")].sort((a,b) => a.dataset.i - b.dataset.i).forEach(t => bank.appendChild(t));
}
function exBind(p, changed, enter){
  p.querySelectorAll("button[data-v]").forEach(b => b.onclick = () => {
    changed(); p.dataset.sel = b.dataset.v;
    p.querySelectorAll("button[data-v]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  });
  const sel = p.querySelector("select"); if (sel) sel.onchange = () => { changed(); p.dataset.sel = sel.value; };
  const inp = p.querySelector("input");
  if (inp){ inp.oninput = () => { changed(); p.dataset.sel = inp.value; }; inp.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); enter(); } }; }
  const line = p.querySelector(".bdline"), bank = p.querySelector(".bdbank");
  if (line && bank) p.onclick = e => {
    const t = e.target.closest(".bdt"); if (!t || t.disabled) return;
    changed();
    if (t.parentNode === bank) line.appendChild(t);
    else { const after = [...bank.children].find(x => +x.dataset.i > +t.dataset.i); bank.insertBefore(t, after || null); }
    p.dataset.sel = [...line.children].map(x => x.textContent).join(" ");
  };
}
function setupQuizzes(root, lang){
  const T = QUIZ_T[lang] || QUIZ_T.es;
  const items = [...root.querySelectorAll("p.vf, p.mc, div.bd, div.tx")];
  const EX = EX_T[lang] || EX_T.en;
  root.querySelectorAll("div.bd .bdline").forEach(l => l.dataset.ph = EX[0]);
  root.querySelectorAll("div.tx input").forEach(i => { i.placeholder = EX[1]; if (lang) i.lang = lang; });
  const PICK = {es:"— elige —", it:"— scegli —", en:"— choose —", ru:"— выбери —", pt:"— escolha —", fr:"— choisis —", de:"— wähle —", cs:"— vyber —", pl:"— wybierz —", sr:"— изабери —", bg:"— избери —", eo:"— elektu —", tr:"— seç —", ia:"— elige —", isv:"— izberi —", la:"— elige —", sw:"— chagua —", vec:"— sièlzi —"};
  root.querySelectorAll("p.mc select").forEach(sel => { if (sel.options[0]) sel.options[0].textContent = PICK[lang] || PICK.es; });
  if (lang === "en") root.querySelectorAll('p.vf button[data-v="V"]').forEach(b => b.textContent = "T");
  if (lang === "cs") root.querySelectorAll("p.vf button[data-v]").forEach(b => { b.textContent = b.dataset.v === "V" ? "Pravda" : "Lež"; });
  if (lang === "ru") root.querySelectorAll("p.vf button[data-v]").forEach(b => { b.textContent = b.dataset.v === "V" ? "Да" : "Нет"; b.title = b.dataset.v === "V" ? "Верно" : "Неверно"; });
  const isModule = !!root.querySelector("article.chapter") && /^(?:modulo-[1-4]|test-final)[.]md$/.test(window.__activeChapterFile || "");
  if (isModule && items.length) {
    const chapter = root.querySelector("article.chapter");
    const key = "module-best:el-tren-fantasma:" + window.__activeChapterFile;
    const finalExam = window.__activeChapterFile === "test-final.md";
    const box = document.createElement("section");
    box.className = "module-score";
    box.style.cssText = "max-width:720px;margin:2em auto;padding:20px;border:1px solid var(--line);border-radius:14px;background:var(--accent-soft);text-align:center";
    box.innerHTML = '<h2 style="margin:.1em 0 .6em">' + (finalExam ? 'Evaluación final de la novela' : 'Evaluación del módulo') + '</h2><p class="module-best"></p><button type="button" class="btn module-grade">Calificar módulo</button><button type="button" class="btn ghost module-retry" style="margin-left:10px" hidden>Repetir examen</button><p class="module-result" role="status" aria-live="polite"></p><p><a href="#/el-tren-fantasma/progreso">Ver mi progreso completo →</a></p>';
    chapter.appendChild(box);
    const bestEl = box.querySelector(".module-best"), result = box.querySelector(".module-result");
    const grade = box.querySelector(".module-grade"), retry = box.querySelector(".module-retry");
    const best = () => { const v = store.get(key, null); bestEl.textContent = v === null ? "Todavía no hay una calificación guardada." : "Mejor nota: " + v + " / 100"; };
    best();
    items.forEach(p => exBind(p, () => exUnmark(p), () => {}));
    grade.onclick = () => {
      const answered = items.filter(p => p.dataset.sel !== undefined && p.dataset.sel !== "").length;
      if (answered < items.length) { result.textContent = "Respondé todas las preguntas antes de calificar (" + answered + " de " + items.length + ")."; return; }
      const correct = items.reduce((count,p) => {
        const r = exRight(p); exMark(p, r, EX[2]);
        return count + (r ? 1 : 0);
      }, 0);
      const score = Math.round(100 * correct / items.length);
      const previous = store.get(key, null);
      if (previous === null || score > previous) store.set(key, score);
      best();
      result.textContent = "Resultado: " + score + " / 100 · " + correct + " de " + items.length + " respuestas correctas." + (finalExam ? (score >= 70 ? " ¡Aprobado!" : " Necesitás 70 puntos para aprobar.") : "");
      grade.hidden = true; retry.hidden = false;
      items.forEach(p => { p.querySelectorAll("button,select,input").forEach(el => el.disabled = true); });
    };
    retry.onclick = () => {
      items.forEach(p => { exClear(p); p.querySelectorAll("button,select,input").forEach(el => el.disabled = false); });
      result.textContent = ""; grade.hidden = false; retry.hidden = true;
      box.scrollIntoView({behavior:"smooth",block:"nearest"});
    };
    return;
  }
  const groups = [];
  items.forEach(p => { const prev = p.previousElementSibling; if (prev && prev.matches("p.vf, p.mc, div.bd, div.tx") && groups.length) groups[groups.length-1].push(p); else groups.push([p]); });
  groups.forEach(g => {
    const bar = document.createElement("div"); bar.className = "vfcheck";
    bar.innerHTML = `<button type="button" class="vfgo">${T[0]}</button><span class="vfres" aria-live="polite"></span>`;
    g[g.length-1].after(bar);
    const res = bar.querySelector(".vfres"), go = bar.querySelector(".vfgo");
    let checked = false;
    const reset = () => { checked = false; g.forEach(exUnmark); res.textContent = ""; go.textContent = T[0]; };
    g.forEach(p => exBind(p, () => { if (checked) reset(); }, () => { if (!checked) go.click(); }));
    go.onclick = () => {
      if (checked) { g.forEach(exClear); reset(); return; }
      let ok = 0;
      g.forEach(p => { const r = exRight(p); if (r) ok++; exMark(p, r, EX[2]); });
      res.textContent = `${ok} / ${g.length} ${T[1]}`; go.textContent = T[2]; checked = true;
    };
  });
}

/* Drag-and-drop exercises (blocks ":::arrastrar" and ":::unir").
   :::arrastrar — each line is a sentence with gaps [[word]]; optional line "+ extra, extra" adds distractors to the bank.
   :::unir — each line "term = definition": drag the term onto its definition.
   Works with the mouse (drag and drop) and with taps (tap a word, then tap the gap). */
const DD_T = {es:["Arrastra cada palabra a su lugar. También puedes tocar una palabra y después el hueco.","Arrastra cada palabra hasta su definición. También puedes tocar una palabra y después la definición.","Comprobar","correctas","Corregir los errores","¡Perfecto!"],
  it:["Trascina ogni parola al suo posto (oppure tocca la parola e poi lo spazio).","Trascina ogni parola sulla sua definizione.","Verifica","corrette","Correggi gli errori","Perfetto!"],
  en:["Drag each word into place (or tap a word, then the gap).","Drag each word onto its definition.","Check","correct","Fix the mistakes","Perfect!"],
  ru:["Перетащите слова на место (или нажмите на слово, а потом на пропуск).","Перетащите слово к его определению.","Проверить","правильно","Исправить ошибки","Отлично!"]};
function ddHTML(kind, body){
  const lines = body.split("\n").map(s => s.trim()).filter(s => s && s !== ":::");
  const extra = [], rows = [], words = [];
  lines.forEach(l => {
    if (/^\+\s*/.test(l)) { extra.push(...l.replace(/^\+\s*/, "").split(",").map(s => s.trim()).filter(Boolean)); return; }
    if (kind === "unir") { const m = l.match(/^(.+?)\s+=\s+(.+)$/); if (!m) return; words.push(m[1].trim());
      rows.push(`<div class="ddrow"><span class="dds" role="button" tabindex="0" data-a="${esc(m[1].trim())}"></span><span class="dddef">${inline(m[2].trim())}</span></div>`); return; }
    let html = "", last = 0; const re = /\[\[([^\]]+)\]\]/g; let m;
    while ((m = re.exec(l))) { html += inline(l.slice(last, m.index)) + `<span class="dds" role="button" tabindex="0" data-a="${esc(m[1].trim())}"></span>`; words.push(m[1].trim()); last = re.lastIndex; }
    rows.push(`<p class="ddline">${html + inline(l.slice(last))}</p>`);
  });
  const bank = [...words, ...extra];
  for (let i = bank.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bank[i], bank[j]] = [bank[j], bank[i]]; }
  return `<div class="dd dd-${kind}"><p class="ddhint"></p><div class="ddbank">${bank.map((w, i) => `<button type="button" class="ddc" draggable="true" data-id="${i}">${esc(w)}</button>`).join("")}</div><div class="ddbody">${rows.join("")}</div><div class="vfcheck"><button type="button" class="vfgo"></button><span class="vfres" aria-live="polite"></span></div></div>`;
}
function setupDD(root, lang){
  const T = DD_T[lang] || DD_T.es, nm = s => String(s).normalize("NFC").toLowerCase().trim();
  root.querySelectorAll("div.dd").forEach(box => {
    const bank = box.querySelector(".ddbank"), go = box.querySelector(".vfgo"), res = box.querySelector(".vfres");
    const slots = [...box.querySelectorAll(".dds")];
    box.querySelector(".ddhint").textContent = box.classList.contains("dd-unir") ? T[1] : T[0];
    go.textContent = T[2];
    let picked = null, armed = null, checked = false;
    const clearMarks = () => { if (!checked) return; checked = false; slots.forEach(s => s.classList.remove("ok", "bad")); box.classList.remove("done"); res.textContent = ""; go.textContent = T[2]; };
    const pick = c => { if (picked) picked.classList.remove("on"); picked = c && c !== picked ? c : null; if (picked) picked.classList.add("on"); };
    const arm = s => { if (armed) armed.classList.remove("armed"); armed = s && s !== armed ? s : null; if (armed) armed.classList.add("armed"); };
    const toBank = c => { const after = [...bank.children].find(x => +x.dataset.id > +c.dataset.id); bank.insertBefore(c, after || null); };
    const place = (c, s) => { clearMarks(); const old = s.querySelector(".ddc"); if (old && old !== c) toBank(old); s.appendChild(c); c.classList.remove("on"); picked = null; arm(null); };
    box.addEventListener("click", e => {
      const c = e.target.closest(".ddc"), s = e.target.closest(".dds");
      if (c && c.parentNode === bank) { if (armed) place(c, armed); else pick(c); return; }
      if (s) { if (picked) { place(picked, s); return; } const inside = s.querySelector(".ddc"); if (inside) { clearMarks(); toBank(inside); return; } arm(s); }
    });
    box.addEventListener("keydown", e => { const s = e.target.closest(".dds"); if (s && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); s.click(); } });
    let dragged = null;
    box.addEventListener("dragstart", e => { const c = e.target.closest(".ddc"); if (!c) return; dragged = c; c.classList.add("drag"); try { e.dataTransfer.setData("text/plain", c.textContent); e.dataTransfer.effectAllowed = "move"; } catch(x) {} });
    box.addEventListener("dragend", () => { if (dragged) dragged.classList.remove("drag"); dragged = null; box.querySelectorAll(".over").forEach(x => x.classList.remove("over")); });
    box.addEventListener("dragover", e => { if (!dragged) return; const t = e.target.closest(".dds, .ddbank"); if (!t) return; e.preventDefault(); box.querySelectorAll(".over").forEach(x => x !== t && x.classList.remove("over")); t.classList.add("over"); });
    box.addEventListener("dragleave", e => { const t = e.target.closest(".dds, .ddbank"); if (t && !t.contains(e.relatedTarget)) t.classList.remove("over"); });
    box.addEventListener("drop", e => { if (!dragged) return; const t = e.target.closest(".dds, .ddbank"); if (!t) return; e.preventDefault(); t.classList.remove("over");
      if (t.classList.contains("ddbank")) { clearMarks(); toBank(dragged); } else place(dragged, t); });
    go.onclick = () => {
      if (checked) { slots.forEach(s => { if (s.classList.contains("bad")) { const c = s.querySelector(".ddc"); if (c) toBank(c); } }); clearMarks(); return; }
      let ok = 0;
      slots.forEach(s => { const c = s.querySelector(".ddc"), r = !!c && nm(c.textContent) === nm(s.dataset.a); s.classList.toggle("ok", r); s.classList.toggle("bad", !r); if (r) ok++; });
      checked = true; const all = ok === slots.length; box.classList.toggle("done", all);
      res.textContent = `${ok} / ${slots.length} ${T[3]}` + (all ? " · " + T[5] : ""); go.textContent = all ? T[2] : T[4];
      if (all) go.disabled = true;
    };
  });
}


const LESSON_T = {
  start:"Empezar", check:"Comprobar", next:"Continuar", skip:"No lo sé", retry:"Intentar de nuevo", again:"Repetir el test",
  back:"Volver a la novela", great:["¡Excelente!","¡Muy bien!","¡Correcto!","¡Perfecto!","¡Así se hace!"],
  wrong:"Respuesta correcta:", almost:"¡Casi! Fíjate en los acentos:", done:"¡Test completado!", lost:"Te quedaste sin corazones",
  lostP:"No pasa nada: cada error es una palabra nueva que ya conoces un poco mejor.", xp:"XP total", acc:"Precisión", time:"Tiempo",
  ex:n=>n+" ejercicios", min:"≈ 5 minutos", hearts:"corazones", best:"Tu mejor resultado", tap:"Toca las palabras en orden",
  type:"Escribe aquí…", perfect:"¡Sin un solo error! Eres increíble.", good:"¡Muy buen trabajo!",
  ok:"¡Bien hecho! Repite el test para mejorar tu precisión.", sound:"Sonido", listen:"Escuchar", meaning:"Significa:",
  yes:"Verdadero", no:"Falso", score:"Puntaje", level:"Tu nivel de comprensión"
};

const TULIP = (mood="happy") => `<svg class="tulip ${mood}" viewBox="0 0 120 140" aria-hidden="true">
  <path d="M60 128 C60 104 60 92 60 78" stroke="#4f8a3a" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="M60 112 C44 108 34 96 32 84 C46 86 56 96 60 108Z" fill="#6aa84f"/>
  <path d="M61 104 C76 100 86 90 89 78 C75 80 65 90 61 100Z" fill="#5c9a44"/>
  <path d="M28 40 C26 66 40 82 60 82 C80 82 94 66 92 40 C84 48 76 50 72 40 C68 30 64 22 60 18 C56 22 52 30 48 40 C44 50 36 48 28 40Z" fill="#c8312f"/>
  <path d="M48 40 C52 30 56 22 60 18 C64 22 68 30 72 40 C66 46 54 46 48 40Z" fill="#e0483f"/>
  <path d="M34 56 C40 60 44 60 48 56" stroke="#a3221f" stroke-width="2" fill="none" opacity=".5"/>
  <g class="face">
    <ellipse cx="50" cy="58" rx="4.2" ry="${mood==="sad"?3.4:5}" fill="#2a1a12"/>
    <ellipse cx="70" cy="58" rx="4.2" ry="${mood==="sad"?3.4:5}" fill="#2a1a12"/>
    <circle cx="51.4" cy="56.2" r="1.4" fill="#fff"/><circle cx="71.4" cy="56.2" r="1.4" fill="#fff"/>
    <ellipse cx="42" cy="66" rx="4" ry="2.4" fill="#ff8a7a" opacity=".7"/><ellipse cx="78" cy="66" rx="4" ry="2.4" fill="#ff8a7a" opacity=".7"/>
    ${mood==="sad" ? `<path d="M53 72 Q60 66 67 72" stroke="#2a1a12" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
                   : `<path d="M52 67 Q60 76 68 67" stroke="#2a1a12" stroke-width="2.6" fill="#7a1b18" stroke-linecap="round"/>`}
  </g>
</svg>`;

const DRAGON = (mood="happy") => `<svg class="tulip ${mood}" viewBox="0 0 120 140" aria-hidden="true">
  <path d="M84 112 C104 114 112 100 106 90 C102 98 94 100 88 98" fill="#3f8f5a"/>
  <path d="M30 70 C14 58 10 44 14 34 C22 44 30 46 38 50Z" fill="#7fc79a"/><path d="M90 70 C106 58 110 44 106 34 C98 44 90 46 82 50Z" fill="#7fc79a"/>
  <path d="M30 70 C18 62 15 52 16 44 C22 52 28 54 36 56Z" fill="#5fae7f"/><path d="M90 70 C102 62 105 52 104 44 C98 52 92 54 84 56Z" fill="#5fae7f"/>
  <ellipse cx="60" cy="96" rx="30" ry="32" fill="#4e9f6b"/>
  <ellipse cx="60" cy="104" rx="19" ry="21" fill="#f3e3b0"/>
  <path d="M46 92 h28 M45 102 h30 M47 112 h26" stroke="#e2cc8a" stroke-width="2" stroke-linecap="round"/>
  <ellipse cx="44" cy="128" rx="9" ry="5" fill="#3f8f5a"/><ellipse cx="76" cy="128" rx="9" ry="5" fill="#3f8f5a"/>
  <path d="M40 30 L34 12 L48 24Z" fill="#e0a82e"/><path d="M80 30 L86 12 L72 24Z" fill="#e0a82e"/>
  <path d="M60 18 L56 8 L64 8Z" fill="#c8312f"/><path d="M60 24 L55 15 L65 15Z" fill="#c8312f"/>
  <ellipse cx="60" cy="50" rx="30" ry="27" fill="#5fb07c"/>
  <ellipse cx="60" cy="62" rx="16" ry="10" fill="#7fc79a"/>
  <circle cx="54" cy="62" r="1.8" fill="#2f6b45"/><circle cx="66" cy="62" r="1.8" fill="#2f6b45"/>
  <g class="face">
    <ellipse cx="47" cy="46" rx="5" ry="${mood==="sad"?3.6:6}" fill="#1f2a22"/><ellipse cx="73" cy="46" rx="5" ry="${mood==="sad"?3.6:6}" fill="#1f2a22"/>
    <circle cx="48.6" cy="43.6" r="1.8" fill="#fff"/><circle cx="74.6" cy="43.6" r="1.8" fill="#fff"/>
    <ellipse cx="38" cy="56" rx="4.5" ry="2.6" fill="#ff9d8a" opacity=".65"/><ellipse cx="82" cy="56" rx="4.5" ry="2.6" fill="#ff9d8a" opacity=".65"/>
    ${mood==="sad" ? `<path d="M53 72 Q60 67 67 72" stroke="#1f2a22" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
                   : `<path d="M52 68 Q60 76 68 68" stroke="#1f2a22" stroke-width="2.4" fill="#a3322b" stroke-linecap="round"/>`}
  </g>
</svg>`;

const sfx = {
  ctx:null,
  on(){ return store.get("sfx", true); },
  tone(f, t0, d, type="sine", g=.08){
    if (!this.on()) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx, o = c.createOscillator(), v = c.createGain(), s = c.currentTime + t0;
      o.type = type; o.frequency.setValueAtTime(f, s);
      v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(g, s + .015); v.gain.exponentialRampToValueAtTime(.0001, s + d);
      o.connect(v).connect(c.destination); o.start(s); o.stop(s + d + .05);
    } catch(e) {}
  },
  ok(){ this.tone(660,0,.14,"triangle"); this.tone(990,.09,.22,"triangle"); },
  bad(){ this.tone(220,0,.18,"sawtooth",.05); this.tone(185,.12,.24,"sawtooth",.05); },
  tap(){ this.tone(520,0,.06,"sine",.04); },
  win(){ [523,659,784,1047].forEach((f,i) => this.tone(f, i*.11, .3, "triangle", .07)); }
};

const voice = {
  list:[],
  load(){ try { this.list = speechSynthesis.getVoices(); } catch(e) {} },
  has(lang){ return this.list.some(v => v.lang && v.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase())); },
  say(text, lang){
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = .9;
      const v = this.list.find(v => v.lang && v.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase())); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch(e) {}
  }
};
if ("speechSynthesis" in window) { voice.load(); speechSynthesis.onvoiceschanged = () => voice.load(); }

function latToCyr(s){
  const d = [["dž","џ"],["Dž","Џ"],["DŽ","Џ"],["lj","љ"],["Lj","Љ"],["LJ","Љ"],["nj","њ"],["Nj","Њ"],["NJ","Њ"],["dj","ђ"],["Dj","Ђ"]];
  d.forEach(([a,b]) => { s = s.split(a).join(b); });
  const m = {a:"а",b:"б",c:"ц",č:"ч",ć:"ћ",d:"д",đ:"ђ",e:"е",f:"ф",g:"г",h:"х",i:"и",j:"ј",k:"к",l:"л",m:"м",n:"н",o:"о",p:"п",r:"р",s:"с",š:"ш",t:"т",u:"у",v:"в",z:"з",ž:"ж"};
  return s.replace(/[a-zčćđšž]/gi, ch => { const lo = ch.toLowerCase(), c = m[lo]; return c ? (ch === lo ? c : c.toUpperCase()) : ch; });
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/[.,!?;:„“"«»¿¡…]/g, "").replace(/\s+/g, " ").trim();
const plain = s => norm(s).normalize("NFD").replace(/[̀-ͯ]/g, "");

async function lesson(n, i, c, o = {}){
  const BASE = o.base || `novels/${n.slug}/`, BACK = o.back || `#/${n.slug}`, BACKT = o.backTitle || n.title, KEY = o.key || n.slug;
  const src = p => /^(data:|(novels|learn|characters)\/)/.test(p) ? p : BASE + p;
  let data;
  try { data = o.data ? o.data() : JSON.parse(await getText(BASE + c.file)); }
  catch(e) { app.innerHTML = `<div class="empty">${esc(t("notFound"))}</div>`; return; }
  const T = Object.assign({}, LESSON_T, data.ui || {}), SPK = data.speak || "cs-CZ", LL = SPK.slice(0, 2);
  if (typeof T.ex === "string") { const f = T.ex; T.ex = k => f.replace("{n}", k); }
  const M = (mood) => (data.mascot === "dragon" ? DRAGON : TULIP)(mood);
  const tr = v => data.translit === "sr" ? latToCyr(v) : v;
  let total = data.exercises.length; const maxHearts = data.hearts || 5;
  const key = "quiz:" + KEY;
  document.title = (data.title || c.title) + " · " + n.title;
  if (!o.key) store.set("last:" + n.slug, i);
  window.scrollTo(0, 0);

  let S;
  const canSpeak = () => "speechSynthesis" in window && voice.has(SPK);
  const spk = (text, cls="") => canSpeak() ? `<button class="ls-say ${cls}" data-say="${esc(text)}" aria-label="${T.listen}" title="${T.listen}">🔊</button>` : "";

  function intro(){
    const best = store.get(key, null);
    app.innerHTML = `<section class="ls ls-intro">
      ${data.hero ? `<div class="ls-hero"><img src="${esc(src(data.hero))}" alt=""><div class="ls-mascot bounce">${M()}</div></div>` : `<div class="ls-mascot bounce">${M()}</div>`}
      <div class="ls-kicker">${esc(c.label || "Test")}</div>
      <h1>${esc(data.title || c.title)}</h1>
      <p class="ls-sub">${esc(data.subtitle || "")}</p>
      <div class="ls-chips"><span>📚 ${T.ex(total)}</span>${data.exam ? `<span>🎯 ${T.score}</span>` : `<span>❤️ ${maxHearts} ${T.hearts}</span>`}<span>⏱ ${T.min}</span></div>
      ${best ? `<div class="ls-best">🏆 ${T.best}: <b>${data.exam ? best.score + " / " + total : best.xp + " XP"}</b> · ${best.acc}%</div>` : ""}
      <button class="ls-btn go" id="lsStart">${T.start}</button>
      <a class="ls-link" href="${BACK}">← ${esc(BACKT)}</a>
    </section>`;
    document.getElementById("lsStart").onclick = begin;
  }

  function begin(){
    if (o.data && S) { data = o.data(); total = data.exercises.length; }
    S = { queue: data.exercises.map((e, k) => ({...e, k})), hearts: maxHearts, solved: new Set(), firstTry: new Set(), missed: new Set(), xp: 0, t0: Date.now(), streak: 0 };
    frame(); next();
  }

  function frame(){
    app.innerHTML = `<section class="ls ls-play">
      <div class="ls-top">
        <a class="ls-x" href="${BACK}" aria-label="${esc(t("back"))}">✕</a>
        <div class="ls-bar"><div class="ls-fill" id="lsFill"></div></div>
        ${data.exam ? "" : `<div class="ls-hearts" id="lsHearts">❤️ <b>${S.hearts}</b></div>`}
        <button class="ls-snd" id="lsSnd" aria-label="${T.sound}" title="${T.sound}">${sfx.on() ? "🔔" : "🔕"}</button>
      </div>
      <div class="ls-stage" id="lsStage"></div>
      <div class="ls-foot" id="lsFoot"><div class="ls-foot-in">
        <div class="ls-msg" id="lsMsg"></div>
        <button class="ls-btn ghost" id="lsSkip">${T.skip}</button>
        <button class="ls-btn go" id="lsCheck" disabled>${T.check}</button>
      </div></div>
    </section>`;
    document.getElementById("lsSnd").onclick = e => { store.set("sfx", !sfx.on()); e.currentTarget.textContent = sfx.on() ? "🔔" : "🔕"; };
  }

  function progress(){
    document.getElementById("lsFill").style.width = (S.solved.size / total * 100) + "%";
    const h = document.getElementById("lsHearts"); if (h) h.innerHTML = `❤️ <b>${S.hearts}</b>`;
  }

  let cur, answerFn, ready;
  function next(){
    progress();
    if (S.hearts <= 0) return gameover();
    if (!S.queue.length) return finish();
    cur = S.queue.shift();
    const stage = document.getElementById("lsStage"), foot = document.getElementById("lsFoot");
    foot.className = "ls-foot"; document.getElementById("lsMsg").innerHTML = "";
    const check = document.getElementById("lsCheck"), skip = document.getElementById("lsSkip");
    check.textContent = T.check; check.disabled = true; skip.style.display = cur.type === "match" ? "none" : "";
    ready = v => { check.disabled = !v; };
    stage.classList.remove("in"); void stage.offsetWidth; stage.classList.add("in");
    stage.innerHTML = render(cur, stage);
    bind(cur, stage);
    stage.querySelectorAll("[data-say]").forEach(b => b.onclick = ev => { ev.stopPropagation(); voice.say(b.dataset.say, SPK); });
    check.onclick = () => grade(answerFn());
    skip.onclick = () => grade({ ok:false });
  }

  function render(e){
    const head = `<h2 class="ls-q">${esc(e.prompt)}</h2>` + (e.img ? `<figure class="ls-img"><img src="${esc(src(e.img))}" alt=""></figure>` : "");
    if (e.type === "picture") {
      e._opts = shuffle(e.options.map((o, k) => ({...o, k})));
      return `<h2 class="ls-q">${esc(e.prompt)} <span class="ls-target">«${esc(e.word)}»</span></h2>
        <div class="ls-pics">${e._opts.map((x, j) => `<button class="ls-opt pic" data-k="${x.k}"><img src="${esc(src(x.img))}" alt="" loading="eager"><span lang="sr"><kbd>${j+1}</kbd>${esc(x.word)}</span></button>`).join("")}</div>`;
    }
    if (e.type === "choice" || e.type === "reverse") {
      e._opts = shuffle(e.options.map((o, k) => ({o, k})));
      const word = e.type === "choice" && !e.word ? "" : e.type === "choice" ? `<div class="ls-word">${spk(e.word)}<span lang="${LL}">${esc(e.word)}</span></div>` : `<div class="ls-word es">«${esc(e.word)}»</div>`;
      return head + word + `<div class="ls-grid">${e._opts.map((x, j) => `<button class="ls-opt" data-k="${x.k}"><kbd>${j+1}</kbd><span ${e.type==="reverse"?`lang="${LL}"`:""}>${esc(x.o)}</span></button>`).join("")}</div>`;
    }
    if (e.type === "story") {
      e._opts = shuffle(e.options.map((o, k) => ({o, k})));
      return head + `<div class="ls-bubble-row"><div class="ls-mini">${M()}</div><div class="ls-bubble"><div lang="${LL}" class="ls-cz">${spk(e.question,"sm")}${esc(e.question)}</div>${e.es ? `<div class="ls-es">${esc(e.es)}</div>` : ""}</div></div>
        <div class="ls-list">${e._opts.map((x, j) => `<button class="ls-opt row" data-k="${x.k}"><kbd>${j+1}</kbd><span lang="${LL}">${esc(x.o)}</span></button>`).join("")}</div>`;
    }
    if (e.type === "tf") {
      return head + `<div class="ls-bubble-row"><div class="ls-mini">${M()}</div><div class="ls-bubble"><div class="ls-cz">${esc(e.statement)}</div></div></div>
        <div class="ls-grid">${[[1, T.yes], [0, T.no]].map(([k, w], j) => `<button class="ls-opt" data-k="${k}"><kbd>${j+1}</kbd><span>${w}</span></button>`).join("")}</div>`;
    }
    if (e.type === "fill") {
      e._opts = shuffle(e.options.map((o, k) => ({o, k})));
      return head + `<div class="ls-sentence" lang="${LL}">${esc(e.before)} <span class="ls-blank" id="lsBlank">&nbsp;</span> ${esc(e.after)}</div>
        <div class="ls-bank">${e._opts.map((x, j) => `<button class="ls-chip" data-k="${x.k}">${esc(x.o)}</button>`).join("")}</div>`;
    }
    if (e.type === "build") {
      e._bank = shuffle([...e.answer, ...(e.extra || [])].map((w, k) => ({w, k})));
      return head + `<div class="ls-bubble-row"><div class="ls-mini">${M()}</div><div class="ls-bubble"><div class="ls-es big">${esc(e.es)}</div></div></div>
        <div class="ls-answer" id="lsAns" aria-label="${T.tap}"></div>
        <div class="ls-bank" id="lsBank">${e._bank.map(x => `<button class="ls-chip" data-k="${x.k}" lang="${LL}">${esc(x.w)}</button>`).join("")}</div>`;
    }
    if (e.type === "write") {
      const letters = data.keyboard || "á č ď é ě í ň ó ř š ť ú ů ý ž".split(" ");
      return head + `<div class="ls-bubble-row"><div class="ls-mini">${M()}</div><div class="ls-bubble"><div class="ls-es big">«${esc(e.es)}»</div>${e.hint ? `<div class="ls-es">${esc(e.hint)}</div>` : ""}</div></div>
        <input class="ls-input" id="lsIn" lang="${LL}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T.type}">
        <div class="ls-keys">${letters.map(l => `<button class="ls-key" data-l="${l}">${l}</button>`).join("")}</div>`;
    }
    if (e.type === "match") {
      const L = shuffle(e.pairs.map((p, k) => ({w:p[0], k}))), R = shuffle(e.pairs.map((p, k) => ({w:p[1], k})));
      return head + `<div class="ls-match"><div>${L.map(x => `<button class="ls-opt m" data-side="l" data-k="${x.k}" lang="${LL}">${esc(x.w)}</button>`).join("")}</div>
        <div>${R.map(x => `<button class="ls-opt m" data-side="r" data-k="${x.k}">${esc(x.w)}</button>`).join("")}</div></div>`;
    }
    return "";
  }

  function bind(e, stage){
    if (["choice","reverse","story","picture","tf"].includes(e.type)) {
      let sel = null;
      const opts = [...stage.querySelectorAll(".ls-opt")];
      opts.forEach(b => b.onclick = () => {
        opts.forEach(x => x.classList.toggle("sel", x === b)); sel = +b.dataset.k; sfx.tap(); ready(true);
        if (e.type === "reverse" && canSpeak()) voice.say(b.textContent.replace(/^\d/, ""), SPK);
      });
      answerFn = () => ({ ok: sel === want(e), sel: opts.find(x => +x.dataset.k === sel) });
      keyPick = k => opts[k] && opts[k].click();
      if (e.type === "choice" && canSpeak()) setTimeout(() => voice.say(e.word, SPK), 250);
    }
    if (e.type === "fill") {
      let sel = null; const blank = stage.querySelector("#lsBlank"); const chips = [...stage.querySelectorAll(".ls-chip")];
      chips.forEach(b => b.onclick = () => { chips.forEach(x => x.classList.toggle("used", x === b)); sel = +b.dataset.k; blank.textContent = b.textContent; blank.classList.add("on"); sfx.tap(); ready(true); });
      blank.onclick = () => { sel = null; blank.innerHTML = "&nbsp;"; blank.classList.remove("on"); chips.forEach(x => x.classList.remove("used")); ready(false); };
      answerFn = () => ({ ok: sel === e.answer });
      keyPick = k => chips[k] && chips[k].click();
    }
    if (e.type === "build") {
      const ans = stage.querySelector("#lsAns"), bank = stage.querySelector("#lsBank"); let picked = [];
      const redraw = () => {
        ans.innerHTML = picked.map((k, j) => `<button class="ls-chip in" data-j="${j}" lang="${LL}">${esc(e._bank.find(x => x.k === k).w)}</button>`).join("");
        bank.querySelectorAll(".ls-chip").forEach(b => b.classList.toggle("used", picked.includes(+b.dataset.k)));
        ans.querySelectorAll(".ls-chip").forEach(b => b.onclick = () => { picked.splice(+b.dataset.j, 1); sfx.tap(); redraw(); });
        ready(picked.length > 0);
      };
      bank.querySelectorAll(".ls-chip").forEach(b => b.onclick = () => { const k = +b.dataset.k; if (picked.includes(k)) return; picked.push(k); sfx.tap(); redraw(); });
      answerFn = () => {
        const said = picked.map(k => e._bank.find(x => x.k === k).w).join(" ");
        return { ok: norm(said) === norm(e.answer.join(" ")) };
      };
      keyPick = null;
    }
    if (e.type === "write") {
      const inp = stage.querySelector("#lsIn");
      inp.oninput = () => ready(inp.value.trim().length > 0);
      stage.querySelectorAll(".ls-key").forEach(b => b.onclick = () => {
        const s = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? s;
        inp.value = inp.value.slice(0, s) + b.dataset.l + inp.value.slice(en); inp.focus(); inp.setSelectionRange(s + 1, s + 1); ready(true);
      });
      setTimeout(() => inp.focus(), 60);
      answerFn = () => {
        const v = tr(inp.value);
        if (e.answers.some(a => norm(a) === norm(v))) return { ok:true };
        if (e.answers.some(a => plain(a) === plain(v))) return { ok:true, almost:true };
        return { ok:false };
      };
      keyPick = null;
    }
    if (e.type === "match") {
      let left = null, right = null, done = 0, slips = 0;
      const btns = [...stage.querySelectorAll(".ls-opt.m")];
      const tryPair = () => {
        if (left == null || right == null) return;
        const a = btns.find(b => b.dataset.side === "l" && +b.dataset.k === left), b = btns.find(x => x.dataset.side === "r" && +x.dataset.k === right);
        if (left === right) {
          [a, b].forEach(x => { x.classList.remove("sel"); x.classList.add("good"); x.disabled = true; }); sfx.ok(); done++;
          if (canSpeak()) voice.say(a.textContent, SPK);
          if (done === e.pairs.length) setTimeout(() => grade({ ok:true, slips }), 350);
        } else {
          [a, b].forEach(x => { x.classList.remove("sel"); x.classList.add("nope"); setTimeout(() => x.classList.remove("nope"), 450); }); sfx.bad(); slips++;
        }
        left = right = null;
      };
      btns.forEach(b => b.onclick = () => {
        const side = b.dataset.side, k = +b.dataset.k;
        btns.filter(x => x.dataset.side === side).forEach(x => x.classList.toggle("sel", x === b));
        if (side === "l") left = k; else right = k; sfx.tap(); tryPair();
      });
      answerFn = () => ({ ok:true }); keyPick = null;
    }
  }

  const want = e => e.type === "tf" ? +e.answer : e.answer;
  let keyPick = null, graded = false;
  function grade(res){
    if (graded) return; graded = true;
    const foot = document.getElementById("lsFoot"), msg = document.getElementById("lsMsg"), check = document.getElementById("lsCheck");
    document.getElementById("lsSkip").style.display = "none";
    const stage = document.getElementById("lsStage");
    stage.querySelectorAll("button, input").forEach(x => { if (!x.classList.contains("ls-say")) x.disabled = true; });
    const e = cur;
    if (res.ok) {
      S.solved.add(e.k);
      const first = !S.missed.has(e.k) && !(res.slips > 0);
      if (first) { S.firstTry.add(e.k); S.xp += 10; S.streak++; } else { S.xp += 5; S.streak = 0; }
      sfx.ok(); foot.className = "ls-foot ok";
      const praise = T.great[Math.floor(Math.random() * T.great.length)];
      let extra = "";
      if (res.almost) extra = `<div>${T.almost} <b lang="${LL}">${esc(e.answers[0])}</b></div>`;
      else if (e.type === "fill" || e.type === "story") extra = e.es && e.type === "fill" ? `<div class="tr">${esc(e.es)}</div>` : "";
      if (e.why) extra += `<div class="tr">${esc(e.why)}</div>`;
      msg.innerHTML = `<div class="ls-verdict">✔ ${praise}${S.streak >= 3 ? ` <span class="ls-streak">🔥 ${S.streak}</span>` : ""}</div>${extra}`;
      if (res.sel) { res.sel.classList.remove("sel"); res.sel.classList.add("good"); }
    } else {
      S.missed.add(e.k); S.streak = 0;
      if (data.exam) S.solved.add(e.k); else { S.hearts--; S.queue.push(e); }
      sfx.bad(); foot.className = "ls-foot bad";
      const h = document.getElementById("lsHearts"); if (h) { h.classList.remove("hit"); void h.offsetWidth; h.classList.add("hit"); }
      msg.innerHTML = `<div class="ls-verdict">✘ ${T.wrong}</div><div class="sol" lang="${LL}">${esc(solution(e))}</div>${e.type === "fill" && e.es ? `<div class="tr">${esc(e.es)}</div>` : ""}${e.why ? `<div class="tr">${esc(e.why)}</div>` : ""}`;
      if (res.sel) { res.sel.classList.remove("sel"); res.sel.classList.add("bad"); }
      stage.querySelectorAll(".ls-opt[data-k]").forEach(b => { if (+b.dataset.k === want(e) && !b.classList.contains("m")) b.classList.add("good"); });
    }
    progress();
    check.disabled = false; check.textContent = T.next;
    check.onclick = () => { graded = false; next(); };
    check.focus({ preventScroll:true });
  }

  function solution(e){
    if (e.type === "build") return e.answer.join(" ") + ".";
    if (e.type === "write") return e.answers[0];
    if (e.type === "picture") return e.options[e.answer].word;
    if (e.type === "tf") return e.answer ? T.yes : T.no;
    if (e.type === "fill") return `${e.before} ${e.options[e.answer]} ${e.after}`;
    return e.options[e.answer];
  }

  function finish(){
    const secs = Math.round((Date.now() - S.t0) / 1000), acc = Math.round(S.firstTry.size / total * 100);
    const perfect = S.missed.size === 0; if (perfect) S.xp += 20;
    const best = store.get(key, null), score = S.firstTry.size;
    if (!best || S.xp > best.xp || (S.xp === best.xp && acc > best.acc)) store.set(key, { xp:S.xp, acc, score });
    const d = store.get("done:" + KEY, []); if (!d.includes(i)) { d.push(i); store.set("done:" + KEY, d); }
    sfx.win();
    const lvl = data.exam && (data.levels || []).find(l => acc >= l.min);
    const line = lvl ? lvl.text : perfect ? (data.perfect || T.perfect) : acc >= 70 ? (data.good || T.good) : T.ok;
    app.innerHTML = `<section class="ls ls-end">
      <canvas id="lsConfetti" aria-hidden="true"></canvas>
      <div class="ls-mascot jump">${M()}</div>
      <h1>${T.done}</h1>${lvl ? `<div class="ls-kicker">${T.level}</div><h2 class="ls-q">${esc(lvl.title)}</h2>` : ""}<p class="ls-sub">${esc(line)}</p>
      <div class="ls-stats">
        ${data.exam ? `<div class="ls-stat xp"><div class="h">${T.score}</div><div class="v">✔ ${score} / ${total}</div></div>`
                    : `<div class="ls-stat xp"><div class="h">${T.xp}</div><div class="v">⚡ ${S.xp}</div></div>`}
        <div class="ls-stat acc"><div class="h">${T.acc}</div><div class="v">🎯 ${acc}%</div></div>
        <div class="ls-stat tm"><div class="h">${T.time}</div><div class="v">⏱ ${Math.floor(secs/60)}:${String(secs%60).padStart(2,"0")}</div></div>
      </div>
      <button class="ls-btn go" id="lsAgain">${T.again}</button>
      <a class="ls-link" href="${BACK}">${T.back}</a>
    </section>`;
    document.getElementById("lsAgain").onclick = begin;
    confetti(document.getElementById("lsConfetti"));
  }

  function gameover(){
    app.innerHTML = `<section class="ls ls-end lost">
      <div class="ls-mascot">${M("sad")}</div>
      <h1>${T.lost}</h1><p class="ls-sub">${T.lostP}</p>
      <div class="ls-stats"><div class="ls-stat acc"><div class="h">✔</div><div class="v">${S.solved.size} / ${total}</div></div></div>
      <button class="ls-btn go" id="lsAgain">${T.retry}</button>
      <a class="ls-link" href="${BACK}">${T.back}</a>
    </section>`;
    document.getElementById("lsAgain").onclick = begin;
  }

  document.onkeydown = ev => {
    if (!document.querySelector(".ls-play")) return;
    if (ev.key === "Enter") { const b = document.getElementById("lsCheck"); if (b && !b.disabled) { ev.preventDefault(); b.click(); } return; }
    if (!graded && keyPick && /^[1-9]$/.test(ev.key) && document.activeElement.tagName !== "INPUT") keyPick(+ev.key - 1);
  };
  intro();
}

function confetti(cv){
  if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = cv.getContext("2d"), dpr = devicePixelRatio || 1;
  const size = () => { cv.width = cv.offsetWidth * dpr; cv.height = cv.offsetHeight * dpr; };
  size();
  const cols = ["#c8312f","#e0b04a","#4f8a3a","#3b6fb6","#8c2f2f","#f28b82"];
  const P = Array.from({length:140}, () => ({ x:Math.random()*cv.width, y:-Math.random()*cv.height*.6, r:(4+Math.random()*6)*dpr,
    vx:(Math.random()-.5)*2*dpr, vy:(2+Math.random()*3)*dpr, a:Math.random()*6, va:(Math.random()-.5)*.25, c:cols[Math.floor(Math.random()*cols.length)], s:Math.random()<.5 }));
  let f = 0;
  (function tick(){
    if (!document.body.contains(cv)) return;
    ctx.clearRect(0,0,cv.width,cv.height);
    P.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += p.va; p.vy += .03*dpr;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.fillStyle = p.c;
      if (p.s) ctx.fillRect(-p.r/2,-p.r/4,p.r,p.r/2); else { ctx.beginPath(); ctx.arc(0,0,p.r/2.4,0,7); ctx.fill(); }
      ctx.restore(); });
    if (++f < 260) requestAnimationFrame(tick); else ctx.clearRect(0,0,cv.width,cv.height);
  })();
}



/* Glosses: **palabra**{перевод} shows the translation on hover, focus or tap */
(function(){
  let tip = null, cur = null, shownAt = 0, ptr = false;
  function show(el){
    if (!tip){ tip = document.createElement("div"); tip.id = "glossTip"; tip.setAttribute("role","tooltip"); document.body.appendChild(tip); }
    if (cur !== el) shownAt = Date.now(); cur = el; const pr = el.dataset.tr.split("|");
    const pk = el.closest("[data-pick]");
    if (pk && pr.length > 1){ const gl = pk.dataset.gl.split(","), i = Math.max(0, gl.indexOf(pk.dataset.pick)); tip.textContent = (pr[i] || pr[0]).trim(); }
    else if (pr.length > 1){ tip.innerHTML = ""; const art = el.closest("[data-gl]"), gl = art ? art.dataset.gl.split(",") : ["RU","EN","SR"];
      pr.map((v,i) => { const m = v.match(/^\s*([A-Z]{2,3}):\s*([\s\S]*)$/); return m ? [m[1], m[2]] : [gl[i] || "", v]; }).filter(([,v]) => v && v.trim()).forEach(([k,v]) => { const d = document.createElement("div"); const b = document.createElement("b"); b.textContent = k; d.append(b, " " + v.trim()); tip.appendChild(d); }); }
    else tip.textContent = el.dataset.tr;
    tip.classList.add("on");
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = r.left + r.width/2 - w/2; x = Math.max(12, Math.min(x, innerWidth - w - 12));
    let y = r.top - h - 8; if (y < 70) y = r.bottom + 8;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hide(){ if (tip) tip.classList.remove("on"); cur = null; }
  const g = e => e.target.closest && e.target.closest(".gloss");
  document.addEventListener("pointerover", e => { if (e.pointerType !== "mouse") return; const el = g(e); if (el) show(el); });
  document.addEventListener("pointerout", e => { if (e.pointerType === "mouse" && g(e) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".gloss") === cur)) hide(); });
  document.addEventListener("pointerdown", () => { ptr = true; setTimeout(() => ptr = false, 500); }, true);
  document.addEventListener("focusin", e => { const el = g(e); if (el && !ptr) show(el); });
  document.addEventListener("focusout", e => { if (g(e)) hide(); });
  document.addEventListener("click", e => { const el = g(e); if (el){ if (cur === el && tip.classList.contains("on") && Date.now() - shownAt > 350) hide(); else show(el); } else hide(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
  addEventListener("scroll", hide, {passive:true});
  addEventListener("resize", hide);
})();
