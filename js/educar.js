/* Educar: biblioteca de materiales. El diseño y el motor de lecciones vienen de Litmir (litfader.css, motor.js).
   Direcciones: #inicio · #lengua-es · #lecturas · #clases · #arte · #mis · #m-<material> · #m-<material>--<n> (abre la unidad n)
                #l-<idioma>-<unidad> (teoría) · #l-<idioma>-<unidad>-practica */
const my = { get:(k,d) => store.get("educar:"+k, d), set:(k,v) => store.set("educar:"+k, v) };
let DB = null, ui = my.get("ui", null) || LANGS.find(l => (navigator.language||"").toLowerCase().startsWith(l)) || "es";
const $ = i => document.getElementById(i), T = k => TX[ui][k], uiI = () => LANGS.indexOf(ui);
const lname = l => NAMES[l] ? NAMES[l][1 + uiI()] : l;
/* Los manuales se abren dentro de Educar cuando el sitio está en GitHub Pages; en otro lado, en su propia página */
const INSIDE = /github\.io$|^localhost$/.test(location.hostname);
const local = u => location.hostname === "localhost" ? u.replace("https://luisfader.github.io/", "/").replace("https://robertfader4-pixel.github.io/", "/r4/") : u;
const mat = id => DB.materials.find(m => m.id === id);
const desc = m => m.d[ui] || m.d["*"] || m.d.es || "";
const utitle = x => (x.ts && (ui === "ru" ? x.ts.ru : x.ts.es)) || x.t;
const usub = x => x.sub || (x.subs && (x.subs[ui] || x.subs[ui === "it" ? "es" : "en"] || x.subs.es)) || "";
const typeName = m => T(m.type + "S");
const count = m => { const n = m.units.filter(x => !x.extra).length; return !n ? "" : m.type === "lectura" ? T("chapters")(n) : m.id === "dibujo" ? T("lessons")(n) : m.id === "conroberto" ? "" : T("units")(n); };
const doneOf = m => my.get("done", {})[m.id] || [];
const favs = () => my.get("favs", []);
const ORDER = Object.keys(NAMES);

/* ── Estilos ── */
const THEMES = ["papel","sepia","dark","pizarra","cuaderno","vino","laguna"], FONTS = ["clasica","moderna","manuscrita"], VIEWS = ["portadas","lista"];
const theme = () => my.get("theme", null) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "papel");
function applyStyle(){
  const r = document.documentElement, th = theme();
  r.dataset.theme = th; r.dataset.dark = ["dark","pizarra","vino"].includes(th) ? "1" : "0";
  r.dataset.font = my.get("font", "clasica"); r.dataset.view = my.get("view", "portadas");
  const s = my.get("size", 20); r.style.setProperty("--read-size", s + "px"); r.style.setProperty("--k", s / 20);
}
function stylePop(){
  const pick = (k, list, names, cur) => `<div class="sp-row" role="group" aria-label="${esc(names.h)}"><h3>${esc(names.h)}</h3><div class="sp-opts ${k}">${list.map((v, i) =>
    `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${v === cur}">${k === "theme" ? `<i class="dot" data-th="${v}"><b>A</b></i>` : ""}<span>${esc(names.l[i])}</span></button>`).join("")}</div></div>`;
  $("stylePop").setAttribute("aria-label", T("style"));
  $("stylePop").innerHTML = `<div class="sp-head"><h2>${esc(T("style"))}</h2><button type="button" class="hm-close" id="spClose" aria-label="${esc(T("close"))}">✕</button></div>`
    + pick("theme", THEMES, {h:T("styles"), l:T("themes")}, theme())
    + pick("font", FONTS, {h:T("font"), l:T("fonts")}, my.get("font", "clasica"))
    + pick("view", VIEWS, {h:T("view"), l:T("views")}, my.get("view", "portadas"))
    + `<div class="sp-row"><h3>${esc(T("size"))}</h3><div class="sp-opts"><button type="button" data-size="-2" aria-label="A−">A−</button><button type="button" data-size="2" aria-label="A+">A+</button></div></div>`;
}
function popOpen(v){ $("stylePop").hidden = !v; $("styleBtn").setAttribute("aria-expanded", v); if (v) { stylePop(); $("spClose").focus(); } }
$("styleBtn").onclick = () => popOpen($("stylePop").hidden);
$("stylePop").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "spClose") { popOpen(false); $("styleBtn").focus(); return; }
  if (b.dataset.size) my.set("size", Math.min(28, Math.max(16, my.get("size", 20) + +b.dataset.size)));
  else { my.set(b.dataset.k, b.dataset.v); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); }
  applyStyle();
});
document.addEventListener("click", e => { if (!$("stylePop").hidden && !e.target.closest("#stylePop,#styleBtn")) popOpen(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("stylePop").hidden) popOpen(false); else if (!wideNav.matches) navOpen(false); } });

/* ── Cabecera y menú lateral ── */
function chrome(){
  document.documentElement.lang = ui; lang = ui;
  $("langs").innerHTML = LANGS.map(l => `<button type="button" data-l="${l}" aria-pressed="${l === ui}" title="${esc(NAMES[l][0])}">${l.toUpperCase()}</button>`).join("");
  $("styleBtn").innerHTML = `<span aria-hidden="true" class="pal"></span><span class="lbl">${esc(T("style"))}</span>`; $("styleBtn").setAttribute("aria-label", T("style"));
  $("foot").innerHTML = `<div>${esc(T("foot"))}</div><p><a href="https://luisfader.github.io/litmir/">LitFader</a> · <a href="https://robertfader4-pixel.github.io/luisrfader/">${esc(T("portal"))}</a></p>`;
}
$("langs").onclick = e => { const l = e.target.dataset.l; if (!l) return; ui = l; my.set("ui", l); chrome(); if (!$("stylePop").hidden) stylePop(); route(true); };
const wideNav = matchMedia("(min-width:1180px)");
function navOpen(v){ document.body.classList.toggle("snav-open", !!v); $("snavBtn").setAttribute("aria-expanded", !!v); }
$("snavBtn").onclick = () => { const v = !document.body.classList.contains("snav-open"); navOpen(v); if (wideNav.matches) my.set("snav", v); };
$("snavBack").onclick = () => navOpen(false);
$("siteNav").addEventListener("click", e => { if (e.target.closest("a") && !wideNav.matches) navOpen(false); });
const syncNav = () => navOpen(wideNav.matches && my.get("snav", true)); wideNav.addEventListener("change", syncNav); syncNav();
const langsWith = () => ORDER.filter(l => DB.materials.some(m => m.lang === l) || DB.courses.some(c => c.lang === l));
function sideNav(cur){
  const a = (h, i, l) => `<a href="#${h}"${h === cur ? ' aria-current="page"' : ""}><span class="i">${i}</span><span>${esc(l)}</span></a>`;
  $("siteNav").innerHTML = `<h2>${esc(T("sections"))}</h2>${a("inicio","📚",T("home"))}
    <h2>${esc(T("langsH"))}</h2>${langsWith().map(l => a("lengua-" + l, `<b class="lc">${l === "isv" ? "IS" : l.toUpperCase()}</b>`, lname(l))).join("")}
    <h2>${esc(T("moreH"))}</h2>${a("lecturas","📖",T("readings"))}${a("clases","✎",T("classes"))}${a("arte","🎨",T("art"))}${a("mis","★",T("mine"))}`;
}

/* ── Tarjetas ── */
const PAL = ["#7a2e2e","#2f4a5c","#4b5b35","#5a3b5f","#8a5a24","#2e4f4a","#3d3a6b","#6b3a2a"];
function cover(m, big){
  if (m.cover) return `<div class="cover${m.wide ? " w" : ""}"><img src="${esc(m.cover)}" alt=""${big ? "" : ' loading="lazy"'}>${m.wide ? `<div class="cw">${esc(m.title)}</div>` : ""}${m.adult ? '<span class="badge18">18+</span>' : ""}</div>`;
  let h = 0; for (const c of m.id) h = (h*31 + c.charCodeAt(0)) >>> 0;
  return `<div class="cover gen" style="background:${PAL[h % PAL.length]}"><div class="ct">${esc(m.title)}</div><div class="ca">Luis Fader</div></div>`;
}
function card(m){
  const n = m.units.filter(x => !x.extra).length, d = doneOf(m).length, pct = n ? Math.min(100, Math.round(d / n * 100)) : 0;
  return `<a class="card" href="#m-${m.id}">${cover(m)}<div class="cb"><h3>${esc(m.title)}</h3>
    <div class="meta">${m.lang === "arte" ? "" : `<span>${esc(lname(m.lang))}</span>`}<span>${esc(typeName(m))}</span>${m.level ? `<span class="pill study">${esc(m.level)}</span>` : ""}${count(m) ? `<span>${esc(count(m))}</span>` : ""}</div>
    <p class="cd">${esc(desc(m))}</p>${d && n ? `<div class="rbar sm"><i style="width:${pct}%"></i></div>` : ""}</div></a>`;
}
const cname = c => (NAMES[c.lang] || [c.lang])[0];
function courseCard(c){
  const d = c.units.filter(x => store.get("quiz:learn/" + c.lang + "/" + x.id, null)).length;
  return `<a class="card" href="#curso-${c.lang}">${cover({id:"lf"+c.lang, cover:c.units[0].cover, title:""})}<div class="cb"><h3>${esc(c.title[c.lang])}</h3>
    <div class="meta"><span>${esc(lname(c.lang))}</span><span>${esc(T("cursoS"))}</span><span class="pill study">${esc(levels(c))}</span><span>${esc(T("lessons")(c.units.length))}</span></div>
    <p class="cd">${esc(T("lfsub"))}</p>${d ? `<div class="rbar sm"><i style="width:${Math.round(d / c.units.length * 100)}%"></i></div>` : ""}</div></a>`;
}
const levels = c => [...new Set(c.units.map(x => x.level))].join("–");
const grid = (h, html, id = "") => html ? `<h2 class="saga-head"${id ? ` id="${id}"` : ""}>${h}</h2><div class="grid">${html}</div>` : "";
const cnt = n => ` <small>${n}</small>`;
const block = (label, list) => list.length ? grid(esc(label) + cnt(list.length), list.map(card).join("")) : "";
const blockLF = cs => cs.length ? grid(esc(T("lf")) + cnt(cs.length), cs.map(courseCard).join("")) : "";
const hero = (eye, h1, p, extra = "") => `<section class="hero wrap"><div class="eyebrow">${esc(eye)}</div><h1>${esc(h1)}</h1><p>${esc(p)}</p>${extra || '<div class="ornament">✦ ✦ ✦</div>'}</section>`;

/* ── Páginas ── */
function groupsHTML(ms, cs, homeView){
  if (homeView === "lang") return langsWith().map(l => { const a = ms.filter(m => m.lang === l), c = cs.filter(x => x.lang === l);
      return grid(esc(lname(l)) + cnt(a.length + c.length), [...a.filter(m => m.type === "manual").map(card), ...c.map(courseCard), ...a.filter(m => m.type !== "manual").map(card)].join("")); }).join("") + block(T("art"), ms.filter(m => m.lang === "arte"));
  const L = ms.filter(m => m.lang !== "arte"), by = t => L.filter(m => m.type === t);
  return block(T("manual"), by("manual")) + blockLF(cs) + block(T("curso"), by("curso")) + block(T("classes"), by("clase")) + block(T("readings"), by("lectura")) + block(T("art"), ms.filter(m => m.lang === "arte"));
}
function contCard(){
  const l = my.get("last", null); if (!l) return "";
  let href, m, title, line;
  if (l.c) { const c = DB.courses.find(x => x.lang === l.c), x = c && c.units.find(y => y.id === l.u); if (!x) return ""; href = `#l-${l.c}-${l.u}`; m = {id:"x", cover:x.cover}; title = x.title; line = c.title[c.lang] + " · " + x.level; }
  else { m = mat(l.m); if (!m) return ""; const x = m.units[l.n]; href = x ? `#m-${m.id}--${l.n + 1}` : `#m-${m.id}`; title = m.title; line = x ? utitle(x) : desc(m); }
  return `<a class="rec" href="${href}">${cover({...m, wide:0})}<div><div class="rec-k">✦ ${esc(T("last"))}</div><h3>${esc(title)}</h3><p>${esc(line)}</p><span class="rec-go">${esc(T("cont"))} →</span></div></a>`;
}
function home(){
  document.title = "Educar";
  app.innerHTML = hero("Luis Fader", "Educar", T("sub"), `<label class="find"><span aria-hidden="true">⌕</span><input id="q" type="search" autocomplete="off" placeholder="${esc(T("search"))}" aria-label="${esc(T("search"))}"></label>`)
    + `<section class="wrap" id="list"></section>`;
  const list = $("list"), q = $("q");
  const draw = () => {
    const words = fold(q.value).split(" ").filter(Boolean), v = my.get("homeView", "type");
    my.q = q.value;
    list.innerHTML = words.length ? results(words) : contCard()
      + `<div class="view-switch" role="group">${[["type","▦ " + T("byType")],["lang","❖ " + T("byLang")]].map(([k, l]) => `<button type="button" data-view="${k}" aria-pressed="${k === v}" class="${k === v ? "on" : ""}">${esc(l)}</button>`).join("")}</div>`
      + groupsHTML(DB.materials, DB.courses, v);
  };
  q.value = my.q || ""; q.oninput = draw; draw();
  list.onclick = e => { const b = e.target.closest("[data-view]"); if (b) { my.set("homeView", b.dataset.view); const y = scrollY; draw(); scrollTo(0, y); } };
}
const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ё/g, "е").replace(/[’'«»"¿?¡!.,:;·()]/g, " ").replace(/\s+/g, " ").trim();
let INDEX = null;
function buildIndex(){
  const names = l => (NAMES[l] || []).join(" ");
  INDEX = { m:DB.materials.map(m => [m, fold([m.title, names(m.lang), m.level, Object.values(m.d).join(" "), TX.es[m.type+"S"], TX[ui][m.type+"S"]].join(" "))]), c:DB.courses.map(c => [c, fold(Object.values(c.title).join(" ") + " " + names(c.lang))]),
    u:[...DB.courses.flatMap(c => c.units.map(x => ({h:`#l-${c.lang}-${x.id}`, t:x.title, s:x.sub[ui] || x.sub.es || x.sub.en || "", w:c.title[c.lang] + " · " + x.level, k:fold([x.title, Object.values(x.sub).join(" "), names(c.lang)].join(" "))}))),
       ...DB.materials.flatMap(m => m.units.map((x, i) => x.closed ? null : ({h:`#m-${m.id}--${i + 1}`, t:utitle(x), s:usub(x), w:m.title, k:fold([x.t, x.sub || "", x.subs ? Object.values(x.subs).join(" ") : "", x.ts ? Object.values(x.ts).join(" ") : "", m.title, names(m.lang)].join(" "))})).filter(Boolean))] };
}
function results(words){
  const ok = k => words.every(w => k.includes(w));
  const ms = INDEX.m.filter(x => ok(x[1])).map(x => x[0]), cs = INDEX.c.filter(x => ok(x[1])).map(x => x[0]), us = INDEX.u.filter(x => ok(x.k)), n = ms.length + cs.length + us.length;
  if (!n) return `<div class="empty">${esc(T("none"))}</div>`;
  const cards = ms.map(card).join("") + cs.map(courseCard).join("");
  return `<p class="found" role="status">${esc(T("results")(n))}</p>` + (cards ? `<div class="grid">${cards}</div>` : "")
    + (us.length ? `<div class="toc hits"><h2>${esc(T("contents"))}</h2><ol>${us.slice(0, 80).map(x => `<li><a href="${x.h}"><span>${esc(x.t)}<small>${esc([x.w, x.s].filter(Boolean).join(" · "))}</small></span></a></li>`).join("")}</ol></div>` : "");
}
function langPage(l){
  const ms = DB.materials.filter(m => m.lang === l), cs = DB.courses.filter(c => c.lang === l);
  document.title = lname(l) + " · Educar";
  const by = t => ms.filter(m => m.type === t);
  app.innerHTML = hero("Educar", lname(l), NAMES[l][0] !== lname(l) ? NAMES[l][0] : T("sections") && "") + `<section class="wrap">${block(T("manual"), by("manual"))}${blockLF(cs)}${block(T("curso"), by("curso"))}${block(T("classes"), by("clase"))}${block(T("readings"), by("lectura"))}</section>`;
}
function typePage(title, ms){
  document.title = title + " · Educar";
  const art = ms.length && ms[0].lang === "arte";
  app.innerHTML = hero("Educar", title, "") + `<section class="wrap">${art ? `<div class="grid">${ms.map(card).join("")}</div>` : ORDER.map(l => block(lname(l), ms.filter(m => m.lang === l))).join("")}</section>`;
}
function minePage(){
  document.title = T("mine") + " · Educar";
  const F = favs().map(mat).filter(Boolean), S = DB.materials.filter(m => doneOf(m).length && !F.includes(m));
  const C = DB.courses.filter(c => c.units.some(x => store.get("quiz:learn/" + c.lang + "/" + x.id, null)));
  app.innerHTML = hero("Educar", T("mine"), "") + `<section class="wrap">${contCard()}${block(T("favs"), F)}${S.length + C.length ? grid(esc(T("started")) + cnt(S.length + C.length), S.map(card).join("") + C.map(courseCard).join("")) : ""}${!F.length && !S.length && !C.length ? `<div class="empty">${esc(T("emptyMine"))}</div>` : ""}</section>`;
}
const EXT = INSIDE ? "" : ' target="_blank" rel="noopener"';
const unitHref = (m, i) => INSIDE ? `#m-${m.id}--${i + 1}` : m.units[i].url;
function matPage(m){
  document.title = m.title + " · Educar";
  const done = doneOf(m), l = my.get("last", null), first = m.units.findIndex((x, i) => !x.closed && !x.extra && !done.includes(i)), at = l && l.m === m.id && m.units[l.n] ? l.n : Math.max(0, first), fav = favs().includes(m.id);
  const row = (x, i) => { const inner = `<span class="n">${x.n || "·"}</span><span class="ut">${esc(utitle(x))}${usub(x) ? `<small>${esc(usub(x))}</small>` : ""}</span>`;
    return x.closed ? `<li class="closed"><div>${inner}<span class="pill">${esc(T("closed"))}</span></div></li>`
      : `<li class="${done.includes(i) ? "done" : ""}"><a href="${esc(unitHref(m, i))}" data-u="${i}"${EXT}>${inner}</a>${x.test ? `<a class="tst" href="${esc(INSIDE ? `#m-${m.id}--${i + 1}t` : x.test)}"${EXT}>${esc(T("test"))}</a>` : ""}</li>`; };
  const main = m.units.map((x, i) => [x, i]).filter(([x]) => !x.extra), ex = m.units.map((x, i) => [x, i]).filter(([x]) => x.extra);
  const goHref = m.units.length ? unitHref(m, at) : INSIDE ? `#m-${m.id}--0` : m.url;
  app.innerHTML = `<section class="wrap"><div class="novel"><div>${cover(m, 1)}</div><div>
    <h1>${esc(m.title)}</h1><div class="by">${[m.lang === "arte" ? "" : lname(m.lang), typeName(m), m.level, count(m)].filter(Boolean).map(esc).join(" · ")}</div>
    <div class="desc">${esc(desc(m))}</div>${m.single ? `<div class="notice">${esc(T("single"))}</div>` : ""}
    <div class="actions"><a class="btn" href="${esc(goHref)}" data-u="${m.units.length ? at : -1}"${EXT}>${esc(!m.units.length ? T("enter") : l && l.m === m.id ? T("cont") : T("start"))}</a>${INSIDE ? `<a class="btn ghost" href="${esc(m.url)}" target="_blank" rel="noopener">${esc(T("open"))}</a>` : ""}<button type="button" class="btn ghost" id="favBtn" aria-pressed="${fav}">${esc(T(fav ? "faved" : "fav"))}</button></div>
    ${INSIDE ? "" : `<p class="outside">${esc(T("outside"))}</p>`}
    ${main.length ? `<div class="toc"><h2>${esc(T("contents"))}</h2><ol>${main.map(([x, i]) => row(x, i)).join("")}</ol></div>` : ""}
    ${ex.length ? `<div class="toc more"><h2>${esc(T("extras"))}</h2><ol>${ex.map(([x, i]) => row(x, i)).join("")}</ol></div>` : ""}
  </div></div></section>`;
  $("favBtn").onclick = e => { const f = favs(), i = f.indexOf(m.id); i < 0 ? f.unshift(m.id) : f.splice(i, 1); my.set("favs", f); e.target.textContent = T(i < 0 ? "faved" : "fav"); e.target.setAttribute("aria-pressed", i < 0); };
  app.querySelectorAll("[data-u]").forEach(a => a.addEventListener("click", () => my.set("last", {m:m.id, n:+a.dataset.u})));
}
/* Lector: el manual, dentro de Educar */
function viewer(m, n, test){
  const x = m.units[n]; if (n >= 0 && (!x || x.closed)) return matPage(m);
  const url = x ? (test && x.test) || x.url : m.url, title = x ? utitle(x) : m.title;
  document.title = title + " · Educar"; my.set("last", {m:m.id, n});
  const step = d => { for (let i = n + d; i >= 0 && i < m.units.length; i += d) if (!m.units[i].closed) return i; return -1; }, pv = x ? step(-1) : -1, nx = x ? step(1) : -1;
  const arrow = (i, s, l) => i < 0 ? "" : `<a class="vb" href="#m-${m.id}--${i + 1}" title="${esc(l + ": " + utitle(m.units[i]))}" aria-label="${esc(l)}">${s}</a>`;
  app.innerHTML = `<div class="reader-bar"><div class="wrap"><a class="crumb" href="#m-${m.id}">← ${esc(m.title)}${x ? ` · <b>${esc(title)}${test ? " · " + esc(T("test")) : ""}</b>` : ""}</a><div class="tools">${m.single ? "" : arrow(pv, "‹", T("prev"))}${x ? `<button type="button" id="dn"></button>` : ""}${m.single ? "" : arrow(nx, "›", T("next"))}<a class="vb" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(T("open"))}" aria-label="${esc(T("open"))}">↗</a></div></div></div>
    <iframe class="viewer" src="${esc(local(url))}" title="${esc(title)}" allow="autoplay; fullscreen; clipboard-write" allowfullscreen></iframe>`;
  document.body.classList.add("reading");
  if (x) { const b = $("dn"), draw = () => { const on = doneOf(m).includes(n); b.innerHTML = `<span class="lg">${esc(T(on ? "undone" : "done"))}</span><span class="sm" aria-hidden="true">✓</span>`; b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", T(on ? "undone" : "done")); };
    b.onclick = () => { const all = my.get("done", {}), d = all[m.id] || [], i = d.indexOf(n); i < 0 ? d.push(n) : d.splice(i, 1); all[m.id] = d; my.set("done", all); draw(); }; draw(); }
}

/* ── Lecciones LitFader: teoría y práctica ── */
const lt = (h, k) => (LEARN_T[h] || LEARN_T.en)[k];
const helpOf = c => { const s = my.get("help", null); return c.help.includes(s) ? s : c.help.includes(ui) ? ui : c.help[0]; };
const helpSwitch = (c, h) => `<div class="lr-help"><span>${esc(lt(h, "help"))}</span>${c.help.map(x => `<button type="button" data-h="${x}" aria-pressed="${x === h}">${esc(NAMES[x][0])}</button>`).join("")}</div>`;
const bindHelp = f => app.querySelectorAll(".lr-help button").forEach(b => b.onclick = () => { my.set("help", b.dataset.h); f(); });
function coursePage(c){
  const h = helpOf(c), best = id => store.get("quiz:learn/" + c.lang + "/" + id, null), p = c.placement;
  document.title = c.title[c.lang] + " · Educar";
  const it = (href, img, date, t, s, go, cls) => `<a class="post-card has-img lr-unit ${cls || ""}" href="${href}"><img src="${esc(img)}" alt="" loading="lazy"><span class="date">${date}</span><h3>${esc(t)}</h3><p>${esc(s)}</p><span class="more">${esc(go)} →</span></a>`;
  app.innerHTML = hero("Educar · " + lname(c.lang), c.title[c.lang], T("lfsub"), '<div class="ornament">✦ ✦ ✦</div>' + helpSwitch(c, h)) + `<section class="wrap"><div class="blog-list">
    ${p ? it(`#l-${c.lang}-${p.id}-practica`, p.cover, `🎯 A1 – B2${best(p.id) ? ` <span class="pill study">✔ ${best(p.id).acc}%</span>` : ""}`, p.title[h], p.sub[h], lt(h, "start"), "lr-test") : ""}
    ${c.units.map(x => it(`#l-${c.lang}-${x.id}`, x.cover, `${esc(x.level)} · ${esc(lt(h, "unit"))} ${x.n}${best(x.id) ? ` <span class="pill study">✔ ${esc(lt(h, "done"))} · ${best(x.id).acc}%</span>` : ""}`, x.title, x.sub[h] || "", lt(h, "go"))).join("")}</div></section>`;
  bindHelp(() => coursePage(c));
}
async function learnUnit(c, id, practice){
  const h = helpOf(c), p = c.placement && c.placement.id === id ? c.placement : null, x = p || c.units.find(y => y.id === id), base = `learn/${c.lang}/${id}/`;
  if (!x) return coursePage(c);
  if (!p) my.set("last", {c:c.lang, u:id});
  const run = {base, key:`learn/${c.lang}/${id}`};
  if (p) return lesson({title:c.title[c.lang]}, 1, {file:`practice.${h}.json`, title:p.title[h], label:p.title[h]}, {...run, back:`#curso-${c.lang}`, backTitle:c.title[c.lang]});
  if (practice) return lesson({title:c.title[c.lang]}, 1, {file:`practice.${h}.json`, title:x.title, label:`${x.level} · ${lt(h, "practice")}`}, {...run, back:`#l-${c.lang}-${id}`, backTitle:`${lt(h, "unit")} ${x.n}: ${x.title}`});
  const here = location.hash; let md; try { md = await getText(base + `theory.${h}.md`); } catch(e) { md = "—"; }
  if (location.hash !== here) return;
  const i = c.units.indexOf(x), nb = (y, cls, a) => y ? `<a class="${cls}" href="#l-${c.lang}-${y.id}">${a}<b>${esc(y.title)}</b></a>` : `<span style="flex:1"></span>`;
  document.title = x.title + " · Educar";
  app.innerHTML = `<div class="reader-bar"><div class="wrap"><a class="crumb" href="#curso-${c.lang}">← ${esc(c.title[c.lang])}</a></div></div>
  <article class="chapter post lr-theory" lang="${h}"><div class="kicker">${esc(x.level)} · ${esc(lt(h, "unit"))} ${x.n} · ${esc(lt(h, "theory"))}</div><h1 lang="${c.lang}">${esc(x.title)}</h1>${helpSwitch(c, h)}
  ${x.nt ? `<p class="lr-novel">${esc(lt(h, "novel"))}: <a href="https://luisfader.github.io/litmir/#/${esc(x.novel)}" target="_blank" rel="noopener">«${esc(x.nt)}»</a></p>` : ""}${renderText(md)}
  <div class="lr-cta"><p>${esc(lt(h, "practiceNote"))}</p><a class="ls-btn go" href="#l-${c.lang}-${id}-practica">${esc(lt(h, "toPractice"))}</a></div></article>
  <nav class="pager">${nb(c.units[i-1], "", "← " + esc(T("prev")))}${nb(c.units[i+1], "next", esc(T("next")) + " →")}</nav>`;
  setupQuizzes(app, h); setupDD(app, h); bindHelp(() => learnUnit(c, id));
}

/* ── Rutas ── */
function route(keep){
  if (!DB) return;
  if (keep === true) buildIndex();
  document.onkeydown = null; document.body.classList.remove("reading"); { const g = $("glossTip"); if (g) g.classList.remove("on"); } try { speechSynthesis.cancel(); } catch(e) {}
  const h = decodeURIComponent(location.hash.slice(1)); let m, cur = h || "inicio";
  if (m = /^m-(.+?)(?:--(\d+)(t?))?$/.exec(h)) { const x = mat(m[1]); if (x) { sideNav(x.lang === "arte" ? "arte" : "lengua-" + x.lang); if (m[2] != null && INSIDE) viewer(x, +m[2] - 1, !!m[3]); else matPage(x); return scrollTo(0, 0); } }
  const crs = l => DB.courses.find(c => c.lang === l);
  if ((m = /^curso-(\w+)$/.exec(h)) && crs(m[1])) { sideNav("lengua-" + m[1]); coursePage(crs(m[1])); return scrollTo(0, 0); }
  if ((m = /^l-([a-z]+)-(.+?)(-practica)?$/.exec(h)) && crs(m[1])) { sideNav("lengua-" + m[1]); learnUnit(crs(m[1]), m[2], !!m[3]); return scrollTo(0, 0); }
  sideNav(cur);
  if ((m = /^lengua-(\w+)$/.exec(h)) && NAMES[m[1]]) langPage(m[1]);
  else if (h === "lecturas") typePage(T("readings"), DB.materials.filter(x => x.type === "lectura"));
  else if (h === "clases") typePage(T("classes"), DB.materials.filter(x => x.type === "clase"));
  else if (h === "arte") typePage(T("art"), DB.materials.filter(x => x.lang === "arte"));
  else if (h === "mis") minePage();
  else { sideNav("inicio"); home(); }
  scrollTo(0, 0);
}
addEventListener("hashchange", () => route());
applyStyle(); chrome();
fetch("data/catalogo.json").then(r => r.json()).then(j => { DB = j; buildIndex(); route(); }).catch(() => { app.innerHTML = '<div class="empty">No se pudo cargar el catálogo. Recargá la página.</div>'; });
