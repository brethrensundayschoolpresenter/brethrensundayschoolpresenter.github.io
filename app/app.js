// ترانيم مدارس الأحد — web app for the servants (no projector): hymns + idea + verses + story, topics, Bible, favourites
const H = window.HYMNS, BK = window.BOOKS, T = window.TOPICS || [], HD = window.HDEEP || {}, KY = window.KEYS || {};
let B = null;                       // Bible arrives later (bible.js is big)
const HV = H.filter(h => !h.x);   // hidden hymns ("x":1) stay in the data so numbers never shift, but are not listed or searched
KE.build(HV, [], BK);
const $ = id => document.getElementById(id);
const arD = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const latinDigits = s => String(s).replace(/\p{Cf}/gu, '').replace(/\p{Nd}/gu, d => String(d.codePointAt(0) & 0xF));
const bookName = bi => BK[bi][0];
const ref = (b, c, v) => `${bookName(b)} ${arD(c + 1)}: ${arD(v + 1)}`;
const hName = n => H[n - 1].title;
const IC = {
  back: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v12M7 8l5-5 5 5"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>'
};
const buzz = () => { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} };
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }
let PREF = { fs: 19 };
try { Object.assign(PREF, JSON.parse(localStorage.getItem('ssw_pref') || '{}')); } catch (e) {}
const savePref = () => { try { localStorage.setItem('ssw_pref', JSON.stringify(PREF)); } catch (e) {} };
document.documentElement.style.setProperty('--fs', PREF.fs + 'px');
let FAV = [];
try { FAV = JSON.parse(localStorage.getItem('ssw_fav') || '[]'); } catch (e) {}
const saveFav = () => { try { localStorage.setItem('ssw_fav', JSON.stringify(FAV)); } catch (e) {} if (window.cloudDirty) cloudDirty(); };

// Bible book abbreviations (same as the desktop app)
const ABBR = { 'تك':0,'خر':1,'لا':2,'عد':3,'تث':4,'يش':5,'قض':6,'را':7,'1صم':8,'2صم':9,'1مل':10,'2مل':11,'1اخ':12,'2اخ':13,'عز':14,'نح':15,'اس':16,'اي':17,'مز':18,'ام':19,'جا':20,'نش':21,'اش':22,'ار':23,'مرا':24,'حز':25,'دا':26,'هو':27,'يوء':28,'يوئ':28,'عا':29,'عو':30,'يون':31,'مي':32,'نا':33,'حب':34,'صف':35,'حج':36,'زك':37,'مل':38,
  'مت':39,'مر':40,'لو':41,'يو':42,'اع':43,'رو':44,'1كو':45,'2كو':46,'غل':47,'اف':48,'في':49,'كو':50,'1تس':51,'2تس':52,'1تي':53,'2تي':54,'تي':55,'فل':56,'عب':57,'يع':58,'1بط':59,'2بط':60,'1يو':61,'2يو':62,'3يو':63,'يه':64,'رؤ':65 };
function bookByName(w) {
  const raw = w.replace(/\s+/g, '');
  if (ABBR[raw] !== undefined) return ABBR[raw];
  if (/^يو[ءئ]$|^يؤ$/.test(raw)) return 28;
  const n = KE.norm(raw).replace(/\s+/g, '');
  for (const k in ABBR) if (!/[ءئؤ]/.test(k) && KE.norm(k).replace(/\s+/g, '') === n) return ABBR[k];
  const full = KE.norm(w);
  for (let i = 0; i < BK.length; i++) if (BK[i].some(x => KE.norm(x) === full)) return i;
  return -1;
}
// "لو 15 20-24" (Van Dyke abbreviations) -> {b, c, v, v2}
function deepRef(r) {
  const m = String(r || '').match(/^(\S+) (\d+) (\d+)(?:-(\d+))?$/); if (!m) return null;
  const b = bookByName(m[1]); if (b < 0) return null;
  return { b, c: +m[2] - 1, v: +m[3] - 1, v2: m[4] ? +m[4] - 1 : +m[3] - 1 };
}
const refTxt = p => ref(p.b, p.c, p.v) + (p.v2 > p.v ? '–' + arD(p.v2 + 1) : '');
function abbrevRef(q) {
  const m = latinDigits(q).replace(/[ً-ْ]/g, '').trim().match(/^([1-3]?\s*[ء-ي][ء-ي\s]*?)\s*[.:،,-]?\s*(\d+)(?:\s*[\s.:،,-]\s*(\d+))?\s*$/);
  if (!m) return null;
  const b = bookByName(m[1]); if (b < 0) return null;
  const c = +m[2] - 1, v = m[3] ? +m[3] - 1 : 0;
  if (B && (!B[b] || !B[b].chapters[c] || B[b].chapters[c][v] === undefined)) return null;
  return { b, c, v, v2: v };
}
// highlight the query inside a line (matching on normalised letters)
function hiLine(lines, q) {
  const qn = KE.norm(q); let best = lines[0] || '';
  for (const l of lines) if (KE.norm(l).includes(qn)) { best = l; break; }
  const map = []; let flat = '';
  for (let i = 0; i < best.length; i++) { const c = KE.norm(best[i]); if (c && c !== ' ') { map.push(i); flat += c; } else if (best[i] === ' ' && flat && flat[flat.length - 1] !== ' ') { map.push(i); flat += ' '; } }
  const at = flat.indexOf(qn);
  if (at < 0 || !qn) return esc(best);
  const s = map[at], e = map[Math.min(at + qn.length - 1, map.length - 1)] + 1;
  return esc(best.slice(0, s)) + '<mark>' + esc(best.slice(s, e)) + '</mark>' + esc(best.slice(e));
}
const firstLetter = t => { const c = KE.norm(t).charAt(0); return /[a-z]/.test(c) ? 'English' : c || '#'; };
const ABC = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي', LRANK = l => { const i = ABC.indexOf(l); return i < 0 ? (l === 'English' ? 99 : 98) : i; };   // A–Z letters in Arabic alphabet order (not by hymn number)
function alphaHTML(nums) {
  const L0 = n => firstLetter(H[n - 1].title), D0 = n => H[n - 1].d || '';
  const sorted = nums.slice().sort((a, b) => a - b), order = [...new Set(sorted.map(L0))].sort((x, y) => LRANK(x) - LRANK(y));
  sorted.sort((a, b) => order.indexOf(L0(a)) - order.indexOf(L0(b)) || (D0(b) > D0(a) ? 1 : D0(b) < D0(a) ? -1 : a - b));
  let cur = null, out = '';
  sorted.forEach(n => { const L = L0(n); if (L !== cur) { cur = L; out += `<div class="lh" data-l="${esc(L)}"><span class="letter">${esc(L)}</span></div>`; } out += hymnItem(n); });
  return out;
}
function hymnItem(n, sub, key) {
  const d = HD[n];
  return `<a class="it" href="#/h/${n}"><div class="t">${key ? `<span class="ik">${esc(key[0])}</span>` : ''}${esc(hName(n))}</div><div class="s">${sub != null ? sub : d ? esc(d.i.length > 90 ? d.i.slice(0, 88) + '…' : d.i) : ''}</div></a>`;
}

// ---------- top bar ----------
function bar(html) { $('bar').innerHTML = html; }
// ---------- light / dark (follows the phone unless chosen) ----------
const THEME = {
  get() { try { return localStorage.getItem('ssw_theme') || 'auto'; } catch (e) { return 'auto'; } },
  dark() { const t = THEME.get(); return t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); },
  apply() { const d = THEME.dark(); document.documentElement.toggleAttribute('data-theme', d); if (d) document.documentElement.setAttribute('data-theme', 'dark'); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = d ? '#0f141a' : '#fbfaf7'; const b = document.getElementById('thm'); if (b) b.innerHTML = d ? IC.sun : IC.moon; },
  set(t) { try { localStorage.setItem('ssw_theme', t); } catch (e) {} THEME.apply(); }
};
IC.moon = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
IC.sun = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>';
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (THEME.get() === 'auto') THEME.apply(); }); } catch (e) {}
function homeBar(sub) { bar(`<img src="icon-192.png" alt=""><div class="brand">ترانيم مدارس الأحد<small>${sub || 'Brethren Sunday School Presenter'}</small></div><span class="sp"></span><button class="ib" id="thm" aria-label="فاتح / غامق">${THEME.dark() ? IC.sun : IC.moon}</button><a class="ib" href="#/about" aria-label="عن البرنامج">${IC.info}</a>`); $('thm').onclick = () => THEME.set(THEME.dark() ? 'light' : 'dark'); }
function backBar(label, extra, y) { bar(`<button class="back${y ? ' y' : ''}" id="bk">${IC.back}<span>${esc(label)}</span></button><span class="sp"></span>${extra || ''}`); $('bk').onclick = goBack; }
function goBack() { if (history.length > 1 && NAV.depth > 0) history.back(); else location.hash = '#/'; }
function showSearch(on, ph) { $('sbox').style.display = on ? '' : 'none'; if (ph) $('q').placeholder = ph; }
function setTab(t) { document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === t)); }

// suggestions / mistakes / a hymn to add go to WhatsApp (the hymn's name is written in the message)
const WA = 'https://wa.me/201227120955';
function suggest(n) { window.open(WA + '?text=' + encodeURIComponent(n ? 'ترنيمة: ' + hName(n) + '\n' : 'برنامج ترانيم مدارس الأحد:\n'), '_blank'); }

// ---------- «ترانيم جديدة اتضافت»: shown on the home list after an update brings new hymns ----------
function seenCount() {
  let n = +(localStorage.getItem('ssw_seen') || 0);
  if (!n) { n = localStorage.getItem('ssw_reg') === '1' ? Math.min(967, H.length) : H.length; try { localStorage.setItem('ssw_seen', n); } catch (e) {} }   // 967 = before the first new hymn
  return n;
}
// notes of every data update are kept per version, so an update you missed still shows its notes, and nothing old shows twice
function saveNotes(v, notes, hist, from) {   // from = the data version the phone had before this update
  try {
    let N = null; try { N = JSON.parse(localStorage.getItem('ssw_notes') || 'null'); } catch (e) {}
    const h = (N && N.h) || {}; if (N && !N.h && N.notes) h[N.v] = N.notes;
    if (hist) { for (const k in hist) if (+k > (from || 0) && +k <= v) h[k] = hist[k]; } else h[v] = notes;
    if (!h[v] && notes) h[v] = notes;
    for (const k of Object.keys(h)) if (+k < v - 20) delete h[k];
    localStorage.setItem('ssw_notes', JSON.stringify({ v: Math.max(v, (N && N.v) || 0), h }));
  } catch (e) {}
}
function pendingNotes() {
  let N = null; try { N = JSON.parse(localStorage.getItem('ssw_notes') || 'null'); } catch (e) {}
  if (!N) return [];
  const seen = +localStorage.getItem('ssw_notes_seen') || 0, h = N.h || { [N.v]: N.notes || [] }, out = [];
  Object.keys(h).map(Number).filter(k => k > seen && k <= N.v).sort((a, b) => a - b).forEach(k => (h[k] || []).forEach(t => { if (!out.includes(t)) out.push(t); }));
  return out;
}
// popup after an update (opens by itself, once):
//  new hymns -> «ترنيمة جديدة اتضافت» + the names (tap = open it); only fixes -> «الترانيم اتحدّثت» + the notes
// «البرنامج اتحدّث»: bump APPV + APP_NEWS when the web app itself gets something new
const APPV = 13;   // 13 = desktop 1.1 out («update the church computer» box + write the hymns by hand in «فرصي»), Dec 2026
const LISTEN_NEWS = '<div class="upd-k">دلوقتي تقدر تسمع الترنيمة وانت بتحضّر.<br>افتحها ودوس «▶ اسمع الترنيمة».<br>موجودة في حوالي ٥٧٠ ترنيمة، وهنكمّل الباقي بنعمة الرب.<br>لو لقيت حاجة مش مظبوطة قولنا.</div>';
// 11 = desktop 1.0.22 out («update the church computer» box) + smarter search (Dec 2026)
const APP_NEWS = ['على الكمبيوتر: في «فرصي» دوس «افتحها هنا» واكتب أسماء الترانيم ورا بعض، كل ترنيمة في سطر، والبرنامج يعملها فرصة بالترتيب في ثانية.'];
const APP_LINK = null;
const APP_PC = '<div class="upd-k upd-pc"><b>لو بتعرض الترانيم على كمبيوتر الكنيسة</b>نزلت نسخة جديدة للكمبيوتر (١.١). على الويندوز بتتحدّث لوحدها وهو على النت، وعلى الماك افتح البرنامج ودوس «نسخة جديدة – نزّلها».</div>';
// one-time reminder: shown once, only until REMIND.until (phone clock); after that nobody gets it, even if they missed it
const REMIND = { id: 'pc-update-2026-12-03', until: '2026-12-04T00:00:00+02:00',
  html: 'اللي بيستخدموا البرنامج على الكمبيوتر في مدرسة الأحد، ياريت يعملوا تحديث قبل مدرسة الأحد بكرة. التحديث ده فيه تصليحات في ترانيم كتير (الكلام وترتيب السلايدز)، عشان تعرض من غير ما يقابلك أي غلط.<br><br>افتح البرنامج وهو متوصل بالنت، هتظهر لك «نسخة جديدة»، دوس عليها وهو هيكمل لوحده ومش هياخد وقت.' };
const remindDue = () => { try { return Date.now() < Date.parse(REMIND.until) && localStorage.getItem('ssw_rem') !== REMIND.id; } catch (e) { return false; } };
// new Keys since the last popup («Keys جديدة اتضافت»); first run just remembers what's there
function newKeys() {
  let seen = null; try { seen = JSON.parse(localStorage.getItem('ssw_keys_seen') || 'null'); } catch (e) {}
  const cur = Object.keys(KY);
  if (!seen) { try { localStorage.setItem('ssw_keys_seen', JSON.stringify(cur)); } catch (e) {} return []; }
  const S = new Set(seen);
  return cur.filter(n => !S.has(n)).map(n => H.find(h => String(h.num) === n)).filter(Boolean);
}
// a round milestone reads better: 601 → «أكتر من ٦٠٠»
const kyCount = () => arD(Object.keys(KY).length);   // actual number (Shady 2 Dec)
const appNewsDue = () => +(localStorage.getItem('ssw_appv') || 0) < APPV;
function newHymnsHTML() {
  const n = seenCount(), nw = H.length > n ? H.slice(n) : [];
  const app = appNewsDue() ? APP_NEWS : [];
  const nk = newKeys();
  const notes = pendingNotes().filter(t => !nw.some(h => t.includes(h.title)) && !(app.length && app.some(x => x.includes('اللسان والكلام')) && t.includes('اللسان والكلام')));
  const rem = remindDue();
  if (!nw.length && !notes.length && !app.length && !nk.length && !rem) return '';
  const remOnly = rem && !nw.length && !notes.length && !app.length && !nk.length;
  const title = remOnly ? 'بنفكّركم' : app.length && APPV === 12 ? 'جديد: اسمع الترنيمة' : app.length && APPV === 13 ? 'نسخة جديدة للكمبيوتر' : nw.length ? (nw.length > 1 ? 'ترانيم جديدة اتضافت' : 'ترنيمة جديدة اتضافت') : app.length ? 'البرنامج اتحدّث' : notes.length ? 'الترانيم اتحدّثت' : 'Keys جديدة اتضافت';
  return `<div class="upd-card"><div class="upd-ic"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="#111" d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/><path fill="#111" d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg></div><h3>${title}</h3>`
    + (rem ? `<div class="upd-k upd-pc">${remOnly ? '' : '<b>رجاء محبة</b>'}${REMIND.html}</div>` : '')
    + nw.map(h => `<a class="upd-h" href="#/h/${h.num}" onclick="closeNews()">«${esc(h.title)}» <span>افتحها ‹</span></a>`).join('')
    + (notes.length ? `<ul>${notes.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '')
    + (app.length && APPV === 12 ? LISTEN_NEWS
    : app.length ? `${nw.length || notes.length ? '<b>جديد في البرنامج:</b>' : ''}${APP_PC}`   // the «update the church computer» box first
      + `<ul class="upd-ul"><li>بقى عندنا <bdi>Keys</bdi> لـ${kyCount()} ترنيمة.<br><span class="upd-th">بنشكر الرب لأجل الشباب اللي تعبوا في تحضيرهم.</span></li>${app.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${APP_LINK ? `<a class="upd-h" href="${APP_LINK[0]}" onclick="closeNews()">${APP_LINK[1]} <span>‹</span></a>` : ''}`
    : nk.length ? `<div class="upd-k">${nk.length ? `اتضاف الـ<bdi>Key</bdi> لـ ${arD(nk.length)} ترنيمة جديدة، وبقى عندنا ${kyCount()} ترنيمة ليها <bdi>Key</bdi>.` : `بقى عندنا ${kyCount()} ترنيمة ليها <bdi>Key</bdi>.`}<br><span>بنشكر الرب لأجل الشباب اللي تعبوا في تحضيرهم.</span></div>` : '')
    + `<button class="upd-ok" onclick="closeNews()">تمام</button></div>`;
}
function markNewsSeen() {
  try { if (remindDue()) localStorage.setItem('ssw_rem', REMIND.id); localStorage.setItem('ssw_appv', APPV); localStorage.setItem('ssw_seen', H.length); localStorage.setItem('ssw_keys_seen', JSON.stringify(Object.keys(KY))); const N = JSON.parse(localStorage.getItem('ssw_notes') || 'null'); if (N) localStorage.setItem('ssw_notes_seen', N.v); } catch (e) {}
}
function closeNews() { markNewsSeen(); const p = $('updPop'); if (p) p.remove(); }
let reloading = false;
// big one-time card for the cloud login (APPV 7) — shown on its own, then the normal news (if any) right after
function cloudNewsHTML() {
  return `<div class="cl-news"><div class="cl-new">جديد</div><div class="cl-cloud">☁️</div>
    <h3>فرصك بقت محفوظة على حسابك</h3><p>سجّل دخول بحساب جوجل مرة واحدة، وفرصك والمفضلة تتحفظ لوحدها.</p>
    <div class="cl-li"><span>📱</span>تلاقيها على أي موبايل تفتح منه</div>
    <div class="cl-li"><span>🔄</span>أي تعديل بيتنقل لوحده</div>
    <div class="cl-li"><span>🔒</span>كل واحد بيشوف فرصه هو بس</div>
    <button class="cl-gbtn" id="clNewsIn">سجّل دخول بجوجل</button>
    <button class="cl-later" id="clNewsLater">مش دلوقتي</button>
    <div class="cl-opt">اختياري — والبرنامج شغال عادي من غيره. وتقدر تسجّل بعدين من «فرصي».</div></div>`;
}
function closeCloudNews(go) {
  try { localStorage.setItem('ssw_appv', APPV); } catch (e) {}
  const p = $('updPop'); if (p) p.remove();
  if (go) { location.hash = '#/f'; if (window.cloudLogin) cloudLogin(); }
  else setTimeout(showNews, 400);
}
function showNews() {
  if (reloading || $('updPop') || $('welcome') && $('welcome').style.display !== 'none') return;
  if (APPV === 7 && appNewsDue() && window.cloudSignedIn && !cloudSignedIn() && window.cloudLogin) {
    const d = document.createElement('div'); d.className = 'upd-pop'; d.id = 'updPop'; d.innerHTML = cloudNewsHTML();
    document.body.appendChild(d); if (window.cloudPreload) cloudPreload();
    $('clNewsIn').onclick = () => closeCloudNews(true); $('clNewsLater').onclick = () => closeCloudNews(false);
    d.addEventListener('click', e => { if (e.target === d) closeCloudNews(false); });
    return;
  }
  if (APPV === 7 && appNewsDue() && window.cloudSignedIn && cloudSignedIn()) { try { localStorage.setItem('ssw_appv', APPV); } catch (e) {} }   // already signed in: nothing to announce
  const h = newHymnsHTML(); if (!h) { showInstall(); return; }
  const d = document.createElement('div'); d.className = 'upd-pop'; d.id = 'updPop'; d.innerHTML = h;
  d.addEventListener('click', e => { if (e.target === d) closeNews(); });
  document.body.appendChild(d);
  setTimeout(() => { if (!reloading && $('updPop') && !document.hidden) markNewsSeen(); }, 2500);   // really seen: closing the app with it open must not bring the same news back
}
// new data arrived while the app is open: reload on the home screen (once per version), otherwise a yellow button
function dataArrived(v) {
  const k = 'ssw_rl_' + v;
  if ((location.hash || '#/') === '#/' && !$('q').value && scrollY < 50 && !$('updPop') && !document.querySelector('.sheet') && !sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); reloading = true; const p = $('updPop'); if (p) p.remove(); setTimeout(() => location.reload(), 600); return; }
  if ($('updBtn')) return;
  const el = document.createElement('button'); el.id = 'updBtn';
  el.className = 'toast show'; el.style.pointerEvents = 'auto'; el.style.background = '#ffff00'; el.style.color = '#111'; el.style.border = '2px solid #111';
  el.textContent = 'وصل تحديث للترانيم — دوس هنا'; el.onclick = () => { reloading = true; location.reload(); };
  document.body.appendChild(el);
}

// ---------- views ----------
const NAV = { depth: 0, tab: 'hymns', q: { hymns: '', bible: '' }, from: null };
// last searches (hymns), shown as small chips above the list when the search is empty
const RECENT = { get() { try { return JSON.parse(localStorage.getItem('ssw_recent') || '[]'); } catch (e) { return []; } } };
function recentAdd(q) { if (NAV.q.hymns.trim() !== q && latinDigits(NAV.q.hymns.trim()) !== q) return; const r = RECENT.get().filter(x => x !== q); r.unshift(q); try { localStorage.setItem('ssw_recent', JSON.stringify(r.slice(0, 5))); } catch (e) {} }
function recentHTML() { const r = RECENT.get(); return r.length ? `<div class="recent"><span class="rl">آخر بحث</span>${r.map(x => `<button data-q="${esc(x)}">${esc(x)}</button>`).join('')}<button class="rx" aria-label="امسح آخر بحث">×</button></div>` : ''; }
function recentBind() {
  document.querySelectorAll('.recent [data-q]').forEach(b => b.onclick = () => { $('q').value = b.dataset.q; $('q').dispatchEvent(new Event('input')); });
  const x = document.querySelector('.recent .rx'); if (x) x.onclick = () => { try { localStorage.removeItem('ssw_recent'); } catch (e) {} const r = document.querySelector('.recent'); if (r) r.remove(); azSetup(); };
}
function vHymns() {
  setTab('hymns'); homeBar(); showSearch(true, 'اسم الترنيمة أو أي كلمة منها…');
  $('q').value = NAV.q.hymns; sboxState();
  const q = latinDigits(NAV.q.hymns.trim()), m = $('main');
  if (q.length > 1) { clearTimeout(vHymns.rt); vHymns.rt = setTimeout(() => recentAdd(q), 1500); }
  if (!q) {
    m.innerHTML = recentHTML() + `<div class="hint"><b>رجاء محبة:</b> استخدم البرنامج للمساعدة بس، لأنه مش بديل إنك تاخد وقت قدّام الرب وتطلب إرشاده قبل فرصة الترانيم.</div>`
      + (isApp() || !isPhone() ? '' : `<button class="mkapp" id="mkapp"><div><b>خلّيه برنامج على موبايلك</b><small>بيفتح أسرع، وبيشتغل من غير نت، ومن غير شريط المتصفح.</small></div><span>‹</span></button>`)
      + alphaHTML(HV.map(h => h.num));
    recentBind(); if ($('mkapp')) $('mkapp').onclick = mkAppSheet;
    return;
  }
  { // one or two letters: the hymns whose name starts with them (same order as the full list), not «مالقيتش»
    const qn = KE.norm(q);
    if (qn && qn.replace(/ /g, '').length <= 2 && /^[\u0621-\u064A ]+$/.test(qn)) { const nums = HV.filter(h => KE.norm(h.title).startsWith(qn)).map(h => h.num); if (nums.length) { m.innerHTML = alphaHTML(nums); return; } }
  }
  const seen = new Set(), tit = KE.searchTitles(q, 15), frag = KE.searchFragments(q, 60), res = KE.searchHymnText(q, 60);
  let out = '';
  const snip = (n, i) => { const s = H[n - 1].slides[i]; return s ? hiLine(s.lines, q) : ''; };
  tit.filter(r => r.score >= 1).forEach(r => { seen.add(r.num); out += hymnItem(r.num); });
  frag.forEach(r => { if (seen.has(r.num)) return; seen.add(r.num); out += hymnItem(r.num, snip(r.num, r.i)); });
  tit.filter(r => r.score < 1).forEach(r => { if (seen.has(r.num)) return; seen.add(r.num); out += hymnItem(r.num); });
  res.forEach(r => { if (seen.has(r.num) || seen.size >= 60) return; seen.add(r.num); out += hymnItem(r.num, snip(r.num, r.i)); });
  m.innerHTML = out || '<div class="empty">مالقيتش ترنيمة فيها الكلام ده<br>جرّب كلمة تانية</div>';
}
function vHymn(n) {
  if (n > seenCount() && n === H.length) { try { localStorage.setItem('ssw_seen', H.length); } catch (e) {} }
  const h = H[n - 1]; if (!h) { location.hash = '#/'; return; }
  setTab(NAV.tab); showSearch(false);
  const fav = FAV.includes(n);
  backBar('رجوع', `<button class="ib" id="shr" aria-label="مشاركة">${IC.share}</button><button class="ib${fav ? ' on' : ''}" id="fv" aria-label="المفضلة">${IC.heart}</button>`);
  const d = HD[n], tps = T.filter(t => t.nums.includes(n));
  const vs = d ? d.v.map(([r, ph]) => [deepRef(r), ph]).filter(x => x[0]) : [];
  const sp = d ? deepRef(d.s[1]) : null;
  // the words: every verse/chorus once, in order
  const seen = new Set(); let k = 0, lyr = '', prevLab = null;
  const asis = h.slides.every(s => !s.label);   // no ق/1 labels = keep every slide exactly like the ppt (repeats too)
  h.slides.forEach(s => {
    const key = s.lines.join('\n'); if (!asis && !s.part && seen.has(key)) return; seen.add(key);   // a repeated whole verse/chorus shows once; the rest of a verse (part) always shows
    const cont = (s.part && (!s.label || s.label === prevLab)) || (s.label && s.label === prevLab); prevLab = s.label;   // 2nd slide of the same verse/chorus: no new tag
    if (s.rep) prevLab = null;   // rep: a part repeated in every verse (data flag, set per hymn): no العدد tag, the next part gets it
    const tag = cont || s.rep ? '' : s.label === 'ق' ? 'القرار' : s.label ? 'العدد ' + arD(s.label) : '';
    lyr += `<div class="vb ${(cont ? k - 1 : k++) % 2 ? 'bl' : 'w'}">${tag ? `<div><span class="tag">${tag}</span></div>` : ''}${s.lines.map(esc).join('<br>')}</div>`;
  });
  $('main').innerHTML = `<div class="ht"><span class="hl">${esc(h.title)}</span></div>`
    + (tps.length ? `<div class="chips">${tps.map(t => `<a class="chip" href="#/t/${t.id}">${esc(t.name)}</a>`).join('')}</div>` : '')
    + `<div class="hbtns${KY[n] ? ' hk' : ''}"><button class="addf" id="adf">${ICF.plus} ضيفها لفرصة</button>${d ? '<button class="golyr" id="glr">كلمات الترنيمة ↓</button>' : ''}${KY[n] ? `<button class="golyr gkey" id="gky">Key: ${esc(KY[n][0])}${KY[n][1] ? ` <small>${KY[n][1] > 0 ? '+' : ''}${KY[n][1]}</small>` : ''}</button>` : ''}</div>`
    + scCard(n)
    + (d ? `<div class="card"><span class="lb"><span>فكرة الترنيمة</span></span><p>${esc(d.i)}</p></div>` : '')
    + (vs.length ? `<div class="card"><span class="lb"><span>آيات في الترنيمة</span></span><div class="vs">${vs.map(([p, ph], i) => `<div class="vrow"><button class="vch" data-k="${i}"><div class="q">«${esc(ph)}»</div><div class="r">${esc(refTxt(p))}</div></button><button class="vplus" data-vk="${i}" aria-label="ضيف الشاهد لفرصة">+</button></div>`).join('')}</div></div>` : '')
    + (sp ? `<div class="card story" id="sty"><span class="lb"><span>قصة مقترحة</span></span><b>${esc(d.s[0])}</b><p style="font-weight:500">${esc(d.s[2])}</p><span class="r">${esc(refTxt(sp))} ‹ افتح القصة</span><br><button class="addf story-add" id="ads">${ICF.plus} ضيف القصة لفرصة</button></div>` : '')
    + `<div class="tools" id="lyrT"><button id="fsm">خط أصغر</button><button id="fsp">خط أكبر</button></div>${keyLine(n)}<div class="lyr">${lyr}</div><button class="mist" id="mist">${IC.chat}<span>لقيت غلطة في الترنيمة دي؟ ابعتها لنا</span></button>`;
  $('main').querySelectorAll('.vch').forEach(b => b.onclick = () => openPassage(vs[+b.dataset.k][0], n));
  if ($('sty')) $('sty').onclick = e => { if (!e.target.closest('#ads')) openPassage(sp, n); };
  $('adf').onclick = () => addToForsa({ t: 'h', n, note: '' }, 'الترنيمة');
  scBind(n);
  if ($('gky')) $('gky').onclick = () => { const y = $('lyrT').getBoundingClientRect().top + scrollY - 70; scrollTo({ top: y, behavior: 'smooth' }); };
  if ($('glr')) $('glr').onclick = () => { const y = $('lyrT').getBoundingClientRect().top + scrollY - 70; scrollTo({ top: y, behavior: 'smooth' }); };
  $('main').querySelectorAll('.vplus').forEach(b => b.onclick = () => { const p = vs[+b.dataset.vk][0]; withBible(() => addToForsa({ t: 'v', b: p.b, c: p.c, v: p.v, v2: p.v2, note: '' }, 'الشاهد')); });
  if ($('ads')) $('ads').onclick = () => withBible(() => addToForsa({ t: 'v', b: sp.b, c: sp.c, v: sp.v, v2: sp.v2, note: '' }, 'القصة'));
  $('fv').onclick = () => { const i = FAV.indexOf(n); if (i >= 0) FAV.splice(i, 1); else FAV.unshift(n); saveFav(); buzz(); $('fv').classList.toggle('on', i < 0); toast(i < 0 ? 'اتضافت للمفضلة' : 'اتشالت من المفضلة'); };
  $('shr').onclick = () => shareHymn(n);
  $('mist').onclick = () => suggest(n);
  $('fsm').onclick = () => fontStep(-1); $('fsp').onclick = () => fontStep(1);
  scrollTo(0, 0);
}
function fontStep(d) { PREF.fs = Math.max(15, Math.min(30, PREF.fs + d * 2)); savePref(); document.documentElement.style.setProperty('--fs', PREF.fs + 'px'); }
async function shareHymn(n) {
  const h = H[n - 1], d = HD[n], seen = new Set();
  const asis = h.slides.every(s => !s.label);
  const words = h.slides.filter(s => { const k = s.lines.join('\n'); if (!asis && seen.has(k)) return false; seen.add(k); return true; }).map(s => s.lines.join('\n')).join('\n\n');
  const txt = `${h.title}\n\n${words}`;   // title + words only (idea/story not shared, Shady 1 Dec)
  // footer: where to get the app (the download page opens the Home Screen steps with pictures)
  const txtF = txt + '\n\n———\nمن برنامج «ترانيم مدارس الأحد»: كل الترانيم والآيات على موبايلك ومن غير نت.\nلتحميل البرنامج وخطوات التسطيب، دوس هنا:\nhttps://brethrensundayschoolpresenter.github.io/#add';
  try { if (navigator.share) { await navigator.share({ title: h.title, text: txtF }); return; } } catch (e) { return; }
  try { await navigator.clipboard.writeText(txtF); toast('الترنيمة اتنسخت'); } catch (e) { toast('مش قادر أنسخ هنا'); }
}
function openPassage(p, fromHymn) { NAV.from = fromHymn; location.hash = `#/b/${p.b}/${p.c}/${p.v}-${p.v2}`; }

function vTopics() {
  setTab('topics'); homeBar('الترانيم متقسمة موضوعات'); showSearch(false);
  let out = '', sec = null;
  T.forEach(t => {
    if (t.section !== sec) { sec = t.section; out += `<div><span class="letter">${esc(sec)}</span></div>`; }
    out += `<a class="it" href="#/t/${t.id}"><div class="tp"><div class="t">${esc(t.name)}</div><span class="n">${arD(t.nums.filter(n => H[n - 1] && !H[n - 1].x).length)} ترنيمة</span></div>${t.ref ? `<div class="s">${esc(t.ref.replace(/\d/g, d => arD(d)))}</div>` : ''}</a>`;
  });
  $('main').innerHTML = out;
}
function vTopic(id) {
  const t = T.find(x => x.id === id); if (!t) { location.hash = '#/topics'; return; }
  setTab('topics'); backBar('المواضيع'); showSearch(false);
  const tn = t.nums.filter(n => H[n - 1] && !H[n - 1].x);   // a hidden hymn never shows in a topic
  const head = `<div class="ht"><span class="hl">${esc(t.name)}</span></div><div class="s" style="color:var(--mut);font-weight:700;margin-bottom:6px">${arD(tn.length)} ترنيمة</div>`;
  const draw = () => { $('main').innerHTML = head + (NAV.byKey ? keyHTML(tn) : alphaHTML(tn)); };
  document.querySelectorAll('#kbar').forEach(x => x.remove());
  if (t.nums.some(n => KY[n])) {   // only when some hymn in this topic has an approved Key
    const kb = document.createElement('div'); kb.id = 'kbar';
    const set = () => { kb.innerHTML = `<button class="${NAV.byKey ? 'on' : ''}">${NAV.byKey ? 'خلّي الترتيب أبجدي' : 'خلّي الترتيب حسب الـKey'}</button>`; kb.firstChild.onclick = () => { NAV.byKey = !NAV.byKey; set(); draw(); scrollTo(0, 0); }; };
    set(); document.querySelector('header.top .in').appendChild(kb);
  }
  draw();
  scrollTo(0, 0);
}
// ---------- Keys (approved by the musicians' reviewers, from the keys sheet) ----------
const KROOT = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const KNAME = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
function keyMajor(k) {   // the major of a key's family: Am -> C (same notes)
  const m = /^([A-G](?:#|b)?)(m?)/.exec(k || ''); if (!m || KROOT[m[1]] == null) return null;
  return (KROOT[m[1]] + (m[2] ? 3 : 0)) % 12;
}
// «اسمع الترنيمة» (Dec 2026): a SoundCloud recording for the hymns that have an approved link in the Keys sheet (column J → data/listen.js)
const LS = window.LISTEN || {};
const SCBTN = `<button class="scplay" id="scp">▶ اسمع الترنيمة</button><div class="scnote" id="scn"></div>`;
// 12 Dec: online, the player shape shows at once (no yellow button first); the SoundCloud part is filled in by scBind
function scUI(src, pre) { return `<div class="scx" dir="ltr"><div class="scbw"><div class="scb" id="scb">▶</div><div class="scov"><iframe id="scf" title="SoundCloud" allow="autoplay" ${src ? `src="${src}"` : ''}></iframe></div></div><div class="sct${pre ? ' scpre' : ''}" id="sct"><div class="scfill" id="scfill"></div><span class="sclb">اسمع الترنيمة</span></div><span class="sctm" id="sctm">…</span></div><div class="scby" id="scby">SoundCloud</div>`; }
function scCard(n) {
  if (!LS[n]) return '';
  return `<div class="card scc" id="scc">${navigator.onLine ? scUI('', true) : SCBTN}</div>`;
}
async function scSrc(u, auto) {
  let src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(u);
  // short «Share → Copy link» links (on.soundcloud.com) are not accepted by the player: ask SoundCloud's oEmbed for the real player link
  try {
    const r = await fetch('https://soundcloud.com/oembed?format=json&url=' + encodeURIComponent(u));
    if (r.ok) { const j = await r.json(); const m = /src="([^"]+)"/.exec(j.html || ''); if (m) src = m[1].replace(/&amp;/g, '&'); }
  } catch (e) {}
  const U = new URL(src), P = U.searchParams;   // one clean set of player settings (the oEmbed link can start with ?visual=true)
  for (const [k, v] of Object.entries({ color: '#ffd84d', auto_play: auto ? 'true' : 'false', hide_related: 'true', show_comments: 'false', show_reposts: 'false', show_teaser: 'false', visual: 'false', show_user: 'true', inverse: 'false' })) P.set(k, v);
  return U.href;
}
function scBind(n) {
  if (!LS[n] || !$('scc')) return;
  const box = $('scc');
  const tap = async () => {
    if (!navigator.onLine) { $('scn').textContent = 'محتاج نت عشان تسمع الترنيمة.'; return; }
    $('scn').textContent = 'بيحمّل…'; scPlay(await scSrc(LS[n], true), null);
  };
  const back = () => { if ($('scc') === box) { box.innerHTML = SCBTN; $('scp').onclick = tap; } };   // SoundCloud did not answer: the yellow button
  if (!$('scf')) { $('scp').onclick = tap; return; }   // offline when the page opened
  // online: the player is already drawn; load SoundCloud's part now, so ONE tap on ▶ plays
  // (on iPhone the sound only starts from a tap inside SoundCloud's own, already-loaded player)
  scSrc(LS[n], false).then(src => { if ($('scc') === box) scPlay(src, back); }).catch(back);
}
// 11 Dec: our own player (play/pause + a full-width timeline + «SoundCloud · uploader» under it) driving a hidden SoundCloud player through
// SoundCloud's Widget API. If anything does not answer (API not loaded, phone blocks the sound), SoundCloud's own small player shows instead.
function scApi() {
  if (window.SC && window.SC.Widget) return Promise.resolve();
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://w.soundcloud.com/player/api.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); setTimeout(no, 6000); });
}
function scPlay(src, pre) {   // pre = got ready by itself (not started): back to the yellow button if SoundCloud does not answer
  // 12 Dec: on iPhone a hidden player can't start the sound from our button. So SoundCloud's own small player sits, see-through,
  // exactly on top of our ▶ button: the khadem's tap lands on SoundCloud's real play button. Our timeline and time follow its events.
  const box = $('scc'); if (!box) return;
  const own = () => { if ($('scc') === box) box.innerHTML = `<div class="scw"><iframe class="scf" title="SoundCloud" allow="autoplay" src="${src}"></iframe></div>`; };   // SoundCloud's small player (fallback)
  const fmt = ms => { const t = Math.max(0, Math.round(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  box.innerHTML = scUI(src, pre);
  let ready = false, dur = 0;
  const guard = setTimeout(() => { if (!ready) (pre || own)(); }, 12000);   // SoundCloud did not answer: its own player instead
  scApi().then(() => {
    if (!$('scf')) return;
    const W = window.SC.Widget, w = W($('scf'));
    const setBtn = on => { if ($('scb')) $('scb').textContent = on ? '❚❚' : '▶'; };
    w.bind(W.Events.READY, () => {
      ready = true; clearTimeout(guard);
      w.getDuration(d => { dur = d; if ($('sctm')) $('sctm').textContent = fmt(d); });
      w.getCurrentSound(c => { if (c && c.user && $('scby')) $('scby').textContent = 'SoundCloud · ' + c.user.username; });
    });
    w.bind(W.Events.PLAY, () => { setBtn(true); if ($('sct')) $('sct').classList.remove('scpre'); });
    w.bind(W.Events.PAUSE, () => setBtn(false));
    w.bind(W.Events.FINISH, () => setBtn(false));
    w.bind(W.Events.PLAY_PROGRESS, e => {
      if ($('scfill')) $('scfill').style.width = (e.relativePosition * 100) + '%';
      if ($('sctm')) $('sctm').textContent = fmt(e.currentPosition) + (dur ? ' / ' + fmt(dur) : '');
    });
    const seek = ev => { if (!dur || $('sct').classList.contains('scpre')) return; const r = $('sct').getBoundingClientRect(); const x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)); w.seekTo(x * dur); $('scfill').style.width = (x * 100) + '%'; };
    $('sct').onpointerdown = ev => { seek(ev); $('sct').setPointerCapture(ev.pointerId); $('sct').onpointermove = seek; };
    $('sct').onpointerup = $('sct').onpointercancel = () => { $('sct').onpointermove = null; };
  }).catch(() => { clearTimeout(guard); (pre || own)(); });
}
function keyLine(n) {
  const k = KY[n]; if (!k) return '';
  return `<div class="keyl">Key: ${esc(k[0])}${k[1] ? `<span>Transpose ${k[1] > 0 ? '+' : ''}${k[1]}</span>` : ''}</div>`;
}
function keyHTML(nums) {
  // Shady: C, Cm, D, Dm, E, Em … (each key a group, major before its minor), then the hymns with no Key
  const grp = {}, none = [];
  nums.forEach(n => { const k = KY[n] && KY[n][0]; if (!k || keyRank(k) == null) none.push(n); else (grp[k] = grp[k] || []).push(n); });
  const ks = Object.keys(grp); if (!ks.length) return alphaHTML(nums);
  ks.sort((a, b) => keyRank(a) - keyRank(b));
  const alpha = alphaOrder(nums);
  let out = '';
  ks.forEach(k => {
    out += `<div class="lh"><span class="letter" style="direction:ltr">${esc(k)}</span></div>`;
    grp[k].sort((a, b) => alpha.indexOf(a) - alpha.indexOf(b)).forEach(n => out += hymnItem(n, null, KY[n]));
  });
  if (none.length) out += `<div class="lh"><span class="letter">من غير Key</span></div>` + none.sort((a, b) => alpha.indexOf(a) - alpha.indexOf(b)).map(n => hymnItem(n)).join('');
  return out;
}
function keyRank(k) {   // C=0 … B=11, minor right after its major (C, Cm, C#, C#m, D, Dm …)
  const m = /^([A-G](?:#|b)?)(m?)$/.exec(String(k).trim()); if (!m || KROOT[m[1]] == null) return null;
  return KROOT[m[1]] * 2 + (m[2] ? 1 : 0);
}
function alphaOrder(nums) {
  const L0 = n => firstLetter(H[n - 1].title), D0 = n => H[n - 1].d || '';
  const sorted = nums.slice().sort((a, b) => a - b), order = [...new Set(sorted.map(L0))].sort((x, y) => LRANK(x) - LRANK(y));
  return sorted.sort((a, b) => order.indexOf(L0(a)) - order.indexOf(L0(b)) || (D0(b) > D0(a) ? 1 : D0(b) < D0(a) ? -1 : a - b));
}

// ---------- Bible ----------
let bibleWait = null;
function needBible(then) {
  if (B) return then();
  $('main').innerHTML = '<div class="empty">بيحمّل الكتاب المقدس…</div>';
  loadBible().then(then);
}
function vBible() {
  setTab('bible'); homeBar('الكتاب المقدس'); showSearch(true, 'شاهد زي يو ٣ ١٦ أو أي كلام من الآية…');
  $('q').value = NAV.q.bible; sboxState();
  const q = latinDigits(NAV.q.bible.trim());
  if (!q) {
    // two buttons at the top (العهد القديم | العهد الجديد) — only the chosen one shows, no long scroll to reach the New Testament
    const btn = (i) => `<button data-b="${i}">${esc(bookName(i))}</button>`;
    let t = localStorage.getItem('ssw_testament') === 'nt' ? 'nt' : 'ot';
    const draw = () => {
      const list = t === 'nt' ? BK.slice(39).map((_, i) => i + 39) : BK.slice(0, 39).map((_, i) => i);
      $('main').innerHTML = `<div class="seg" role="tablist"><button data-t="ot" class="${t === 'ot' ? 'on' : ''}">العهد القديم</button><button data-t="nt" class="${t === 'nt' ? 'on' : ''}">العهد الجديد</button></div><div class="grid fadein">${list.map(btn).join('')}</div>`;
      $('main').querySelectorAll('[data-b]').forEach(b => b.onclick = () => { location.hash = '#/b/' + b.dataset.b; });
      $('main').querySelectorAll('.seg [data-t]').forEach(b => b.onclick = () => { if (t === b.dataset.t) return; t = b.dataset.t; try { localStorage.setItem('ssw_testament', t); } catch (e) {} draw(); });
    };
    draw();
    return;
  }
  needBible(() => {
    if (location.hash !== '#/bible') return;
    let out = '';
    const ab = abbrevRef(q), p = ab ? null : KE.parse(q, H, B);
    const one = ab || (p && p.type === 'verse' ? { b: p.b, c: p.c, v: p.v, v2: p.v } : null);
    if (one && B[one.b].chapters[one.c] && B[one.b].chapters[one.c][one.v] !== undefined) out += `<div class="sec">الشاهد</div><a class="it" href="#/b/${one.b}/${one.c}/${one.v}-${one.v}"><div class="t">${esc(ref(one.b, one.c, one.v))}</div><div class="s n">${esc(B[one.b].chapters[one.c][one.v])}</div></a>`;
    const res = q.length > 2 ? KE.searchBible(q, 40) : [];
    if (res.length) out += '<div class="sec">آيات فيها الكلام ده</div>' + res.map(r => `<a class="it" href="#/b/${r.b}/${r.c}/${r.v}-${r.v}"><div class="t" style="font-size:15px">${esc(ref(r.b, r.c, r.v))}</div><div class="s n">${esc(B[r.b].chapters[r.c][r.v])}</div></a>`).join('');
    $('main').innerHTML = out || '<div class="empty">مالقيتش حاجة<br>جرّب كلمة تانية أو اكتب الشاهد زي: يو ٣ ١٦</div>';
  });
}
function vBook(b) {
  setTab('bible'); backBar('الكتاب المقدس'); showSearch(false);
  needBible(() => {
    const n = B[b].chapters.length;
    $('main').innerHTML = `<div class="ht"><span class="hl">${esc(bookName(b))}</span></div><div class="sec">الأصحاحات</div><div class="grid ch">${Array.from({ length: n }, (_, i) => `<button data-c="${i}">${arD(i + 1)}</button>`).join('')}</div>`;
    $('main').querySelectorAll('[data-c]').forEach(x => x.onclick = () => { location.hash = `#/b/${b}/${x.dataset.c}`; });
  });
}
function vChapter(b, c, v1, v2) {
  setTab(NAV.from ? NAV.tab : 'bible'); showSearch(false);
  const from = NAV.from && v1 != null ? NAV.from : null;
  if (from) backBar('رجوع للترنيمة: ' + hName(from), '', true); else backBar(bookName(b));
  needBible(() => {
    const ch = B[b] && B[b].chapters[c]; if (!ch) { location.hash = '#/bible'; return; }
    const hit = i => v1 != null && i >= v1 && i <= v2;
    $('main').innerHTML = `<div class="ht"><span class="hl">${esc(bookName(b))} ${arD(c + 1)}</span></div><div class="tools"><button id="fsm">خط أصغر</button><button id="fsp">خط أكبر</button></div>`
      + ch.map((t, i) => `<div class="vl${hit(i) ? ' hit' : ''}" id="v${i}"><b>${arD(i + 1)}</b>${esc(t)}</div>`).join('')
      + `<div class="cnav">${c > 0 ? `<button id="pc">‹ الأصحاح ${arD(c)}</button>` : '<span></span>'}${c < B[b].chapters.length - 1 ? `<button id="nc">الأصحاح ${arD(c + 2)} ›</button>` : ''}</div>`;
    $('fsm').onclick = () => fontStep(-1); $('fsp').onclick = () => fontStep(1);
    verseSelect(b, c);
    if ($('pc')) $('pc').onclick = () => { NAV.from = null; location.hash = `#/b/${b}/${c - 1}`; };
    if ($('nc')) $('nc').onclick = () => { NAV.from = null; location.hash = `#/b/${b}/${c + 1}`; };
    const t = v1 != null && $('v' + Math.max(0, v1 - 1));
    if (t) t.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
    if (t) scrollBy(0, -130);
  });
}
// drag-to-reorder (favourites «رتّبهم»): hold the ≡ handle and drag the row; the other rows slide out of the way
function dragSort(root, onDrop, sel = '.ordr') {   // rows can have different heights («فرصي»): the row lands where its middle is
  root.querySelectorAll(sel + ' .dh').forEach(h => h.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault();
    const row = h.closest(sel), rows = [...root.querySelectorAll(sel)], from = rows.indexOf(row);
    const step = row.offsetHeight + parseFloat(getComputedStyle(row).marginBottom || 0);
    const mid = rows.map(r => { const b = r.getBoundingClientRect(); return b.top + scrollY + b.height / 2; });
    let y0 = e.clientY, sy0 = scrollY, cy = e.clientY, to = from, raf = 0, done = false;
    try { h.setPointerCapture(e.pointerId); } catch (x) {}
    row.classList.add('drag'); buzz();
    rows.forEach(r => { if (r !== row) r.classList.add('slide'); });
    const place = () => {
      const dy = cy - y0 + scrollY - sy0;
      row.style.transform = 'translateY(' + dy + 'px)';
      const c = mid[from] + dy; let t = from;
      for (let i = 0; i < rows.length; i++) { if (i < from && c < mid[i]) { t = i; break; } if (i > from && c > mid[i]) t = i; }
      if (t !== to) { to = t; buzz(); }
      rows.forEach((r, i) => { if (r === row) return; r.style.transform = from < i && i <= to ? 'translateY(' + -step + 'px)' : to <= i && i < from ? 'translateY(' + step + 'px)' : ''; });
    };
    const tick = () => {   // scroll the page while the finger is near the top / bottom edge
      raf = 0; if (done) return;
      const top = (document.querySelector('.top') || {}).offsetHeight || 0, bot = innerHeight - (($('tabs') || {}).offsetHeight || 0);
      const v = cy < top + 60 ? -8 : cy > bot - 60 ? 8 : 0;
      if (v) { scrollBy(0, v); place(); raf = requestAnimationFrame(tick); }
    };
    const move = ev => { cy = ev.clientY; place(); if (!raf) raf = requestAnimationFrame(tick); };
    const end = () => {
      done = true; removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      rows.forEach(r => { r.style.transform = ''; r.classList.remove('slide', 'drag'); });
      if (to !== from) onDrop(from, to);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }));
}
function vFav() {
  setTab('fav'); homeBar('الترانيم اللي علّمت عليها'); showSearch(false);
  const ord = !!vFav.ord;
  $('main').innerHTML = FAV.length ? `<div class="hint">علّم على ترانيم الدرس اللي جاي بالقلب ♡ من صفحة الترنيمة، وتلاقيها هنا على طول. اسحب أي ترنيمة لليسار عشان تشيلها.</div><div class="tools"><button id="ford" class="${ord ? 'on' : ''}">${ord ? 'خلصت الترتيب' : 'رتّبهم'}</button></div>` + FAV.map((n, i) => H[n - 1] ? (ord ? `<div class="ordr" data-i="${i}"><button class="dh" aria-label="اسحب عشان ترتّب">${ICF.grip}</button>${hymnItem(n)}</div>` : swRow(hymnItem(n), [['rm', 'شيل', n]])) : '').join('')
    : '<div class="empty">لسه ماعلّمتش على ترانيم<br>افتح أي ترنيمة ودوس على القلب ♡</div>';
  if ($('ford')) $('ford').onclick = () => { vFav.ord = !vFav.ord; const y = scrollY; vFav(); scrollTo(0, y); };
  if (ord) dragSort($('main'), (from, to) => { const [x] = FAV.splice(from, 1); FAV.splice(to, 0, x); saveFav(); const y = scrollY; vFav(); scrollTo(0, y); });
  swipeBind($('main'), (act, n, row) => { n = +n; row.classList.add('gone'); undoBar('اتشالت من المفضلة', () => { row.classList.remove('gone'); swClose(row); }, () => { FAV = FAV.filter(x => x !== n); saveFav(); if (location.hash === '#/fav') { const y = scrollY; vFav(); scrollTo(0, y); } }); });
}
// «خلّيه برنامج على موبايلك»: a small strip on the home screen while it is opened in the browser (phones only); gone once it is on the Home Screen
const isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
let A2HS = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); A2HS = e; });
// «البرنامج مش متثبّت» popup — phones in the browser only, at most once a day, never on top of another popup
function showInstall() {
  if (isApp() || !isPhone() || $('updPop') || document.querySelector('.sheet') || reloading) return;
  const day = new Date().toLocaleDateString('en-CA'), K = 'ssw_inst_day';
  try { if (localStorage.getItem(K) === day) return; localStorage.setItem(K, day); } catch (e) { return; }
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  const inApp = /FBAN|FBAV|Instagram|Line\/|; wv\)|WhatsApp/i.test(navigator.userAgent) || (ios && !/Safari/i.test(navigator.userAgent));
  const d = document.createElement('div'); d.className = 'upd-pop'; d.id = 'updPop';
  d.innerHTML = `<div class="upd-card"><div class="upd-ic"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3" fill="none" stroke="#111" stroke-width="2.2"/><path d="M12 7v7m-3-3 3 3 3-3" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <h3 style="text-align:center;margin:0 0 8px;font-size:21px">ثبّت البرنامج على موبايلك</h3>
    <div class="upd-kk" style="font-size:15px;margin-bottom:6px">وخلّيه أيقونة على الشاشة الرئيسية:</div>
    <ul class="upd-ul" style="margin-top:0!important"><li>بيفتح أسرع من أيقونة زي أي برنامج</li><li>بيشتغل من غير نت</li><li>الشاشة كلها للترنيمة من غير شريط المتصفح</li></ul>
    ${inApp ? `<div class="upd-k" style="font-size:14.5px">إنت فاتحه من جوه برنامج تاني (زي الواتساب)، ومن هنا مينفعش يتثبّت. انسخ اللينك والصقه في ${ios ? 'Safari' : 'Chrome'}.</div>` : ''}
    ${inApp ? '<button class="upd-ok" id="instCopy">انسخ اللينك</button><a class="upd-h" href="../#add" style="margin-top:8px">شوف الخطوات بالصور <span>‹</span></a>'
      : A2HS ? '<button class="upd-ok" id="instNow">ثبّته دلوقتي</button><a class="upd-h" href="../#add" style="margin-top:8px">شوف الخطوات بالصور <span>‹</span></a>'
      : '<a class="upd-ok" href="../#add" style="display:block;text-align:center;text-decoration:none;color:#111">شوف الخطوات بالصور</a>'}
    <button id="instLater" style="display:block;margin:10px auto 0;background:none;border:0;color:var(--mut);font-weight:700;font-size:15px;text-decoration:underline">بعدين</button></div>`;
  const close = () => { const p = $('updPop'); if (p) p.remove(); };
  d.addEventListener('click', e => { if (e.target === d) close(); });
  document.body.appendChild(d);
  $('instLater').onclick = close;
  if ($('instCopy')) $('instCopy').onclick = () => {
    const u = 'https://brethrensundayschoolpresenter.github.io/app/';
    const ok = () => { $('instCopy').textContent = 'اتنسخ ✓'; toast('اتنسخ — افتح ' + (ios ? 'Safari' : 'Chrome') + ' والصقه فوق'); };
    const old = () => { try { const t = document.createElement('textarea'); t.value = u; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); ok(); } catch (e) { toast(u); } };
    try { navigator.clipboard.writeText(u).then(ok, old); } catch (e) { old(); }
  };
  if ($('instNow')) $('instNow').onclick = async () => { try { A2HS.prompt(); const r = await A2HS.userChoice; A2HS = null; close(); if (r && r.outcome === 'accepted') toast('اتثبّت — افتحه من الأيقونة'); } catch (e) { close(); } };
}
function mkAppSheet() {
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  const inApp = /FBAN|FBAV|Instagram|Line\/|; wv\)/i.test(navigator.userAgent) || (ios && !/Safari/i.test(navigator.userAgent));
  openSheet(`<div class="ht" style="margin:0 0 8px"><span class="hl">خلّيه برنامج على موبايلك</span></div>
    <div class="imhow"><div>• بيفتح أسرع، من أيقونة على الشاشة زي أي برنامج.</div><div>• بيشتغل من غير نت.</div><div>• من غير شريط المتصفح، فالشاشة كلها للترنيمة.</div></div>
    ${inApp ? `<div class="imr">إنت فاتحه من جوه برنامج تاني (زي الواتساب)، ومن هنا مينفعش يتضاف. افتح الرابط في ${ios ? 'Safari' : 'Chrome'} الأول، وبعدين ضيفه.</div>` : ''}
    ${A2HS ? '<button id="mkNow" class="newf" style="margin-top:10px">ضيفه دلوقتي</button>' : `<div class="imr">${ios ? 'في Safari: دوس زرار المشاركة <b>⬆︎</b> تحت، وبعدين «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).' : 'في Chrome: دوس <b>⋮</b> فوق، وبعدين «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».'}</div>`}
    <a class="linkb" href="../#add">شوف الخطوات بالصور</a>`);
  if ($('mkNow')) $('mkNow').onclick = async () => { try { A2HS.prompt(); const r = await A2HS.userChoice; A2HS = null; closeSheet(); if (r && r.outcome === 'accepted') toast('اتضاف — افتحه من الأيقونة'); } catch (e) { closeSheet(); } };
}
function vAbout() {
  setTab(''); backBar('رجوع'); showSearch(false);
  $('main').innerHTML = `<div class="ht"><span class="hl">ترانيم مدارس الأحد</span></div><div style="direction:ltr;text-align:right;color:var(--mut);font-weight:700;white-space:nowrap;font-size:min(16px,4.2vw)">Brethren Sunday School Presenter</div>
  <div class="card"><p>تدوّر على أي ترنيمة، وتشوف فكرتها والآيات اللي كلامها مأخوذ منها وقصة مناسبة ليها، وتقرا في الكتاب المقدس. بيشتغل من غير نت، وبيتحدّث لوحده لما تنزل ترانيم جديدة.</p></div>
  <div class="card"><span class="lb"><span>فرصي</span></span><p style="font-weight:500">حضّر الفرصة: ضيف الترانيم والشواهد واكتب ملاحظاتك.<br>لو سجّلت دخول بحساب جوجل من «فرصي»، فرصك بتتحفظ لوحدها ومش هتضيع.<br>لو ماسجّلتش، البرنامج شغال عادي، بس الفرص بتفضل على الموبايل ده بس، فخد منها نسخة (زرار «خد نسخة») وابعتها لنفسك واتساب.</p></div>
  <div class="card"><span class="lb"><span>رجاء محبة</span></span><p style="font-weight:500">استخدم البرنامج للمساعدة بس، لأنه مش بديل إنك تاخد وقت قدّام الرب وتطلب إرشاده قبل فرصة الترانيم.</p></div>
  <div class="card"><span class="lb"><span>ضيفه للشاشة الرئيسية</span></span><p style="font-weight:500"><a href="../#add" style="color:var(--link);font-weight:800;text-decoration:underline">شوف الخطوات بالصور</a><br><b>آيفون:</b> من Safari دوس زرار المشاركة وبعدين «Add to Home Screen».<br><b>أندرويد:</b> من Chrome دوس النقط التلاتة وبعدين «Add to Home screen» أو «Install app».</p></div>
  <div class="card"><span class="lb"><span>للعرض على البروجكتور</span></span><p style="font-weight:500">نزّل برنامج الكمبيوتر من <a href="../" style="color:var(--link);text-decoration:underline">هنا</a>.</p></div>
  <div class="card"><span class="lb"><span>لقيت غلطة أو عندك ترنيمة ناقصة؟</span></span><p style="font-weight:500">ابعتها لنا <a href="https://wa.me/201227120955" target="_blank" rel="noopener" style="color:var(--link);text-decoration:underline">واتساب</a> (ولو ترنيمة جديدة ابعت كلامها مكتوب أو ملف PowerPoint)، ولما تتراجع بتنزل للكل.</p></div>
  <p style="text-align:center;color:var(--mut);font-size:13px" id="dv"></p>`;
  $('dv').textContent = 'نسخة الترانيم ' + arD(localStorage.getItem('ssw_dv') || DATA_VERSION);
  const tc = document.createElement('div'); tc.className = 'card'; tc.innerHTML = `<span class="lb"><span>الشكل</span></span><div class="seg" style="position:static;margin:8px 0 0"><button data-m="auto">زي الموبايل</button><button data-m="light">فاتح</button><button data-m="dark">غامق</button></div>`;
  $('main').insertBefore(tc, $('main').children[2] || null);
  const me = document.createElement('div'); me.className = 'card'; $('main').insertBefore(me, tc.nextSibling);
  const meShow = (edit) => {
    const n = localStorage.getItem('ssw_name') || '', m = localStorage.getItem('ssw_meet') || '';
    me.innerHTML = `<span class="lb"><span>اسمك واجتماعك</span></span>` + (edit
      ? `<input id="meN" class="mein" placeholder="اسمك" maxlength="40" value="${esc(n)}"><input id="meM" class="mein" placeholder="الاجتماع أو الكنيسة" maxlength="60" value="${esc(m)}"><button id="meOk" class="newf" style="margin-top:8px">حفظ</button>`
      : (n || m ? `<p style="font-weight:600">${esc(n)}${n && m ? ' · ' : ''}${esc(m)} <button id="meEd" class="linkb" style="display:inline;margin:0 6px">غيّر</button></p>`
        : `<p style="font-weight:500">مش مكتوبين على الموبايل ده. <button id="meEd" class="linkb" style="display:inline;margin:0">اكتبهم</button></p>`));
    if ($('meEd')) $('meEd').onclick = () => meShow(true);
    if ($('meOk')) $('meOk').onclick = () => {
      const a = $('meN').value.trim().slice(0, 40), b = $('meM').value.trim().slice(0, 60);
      try { if (a) localStorage.setItem('ssw_name', a); if (b) localStorage.setItem('ssw_meet', b); localStorage.removeItem('ssw_ping'); } catch (e) {}
      meShow(false); toast('اتحفظ'); sendPing();
    };
  };
  meShow(false);
  const mark = () => tc.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === THEME.get()));
  tc.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { THEME.set(b.dataset.m); mark(); }); mark();
}


// ---------- letters: a small handle on the side; hold it and the letters open, slide to jump, let go and they hide ----------
const AZ = { heads: [], on: false };
const azLbl = L => L === 'English' ? 'En' : L;
function topH() { return document.querySelector('.top').getBoundingClientRect().height; }
function azSetup() {
  document.documentElement.style.setProperty('--azt', Math.round(topH()) + 'px');
  AZ.heads = [...document.querySelectorAll('#main .lh')];
  AZ.on = AZ.heads.length > 3 && !location.hash.startsWith('#/t/');   // topics are short: no letter handle there
  $('azh').style.display = AZ.on ? '' : 'none';
  $('az').classList.remove('open');
  if (!AZ.on) return;
  $('az').innerHTML = AZ.heads.map((h, i) => `<span data-i="${i}">${azLbl(h.dataset.l)}</span>`).join('');
  azPlace();
}
addEventListener('resize', () => { if (AZ.on) azSetup(); });
// keep the sticky letters and the handle in place when the header or the list changes size after the first draw (fonts, notes, cards)
try { const ro = new ResizeObserver(() => { document.documentElement.style.setProperty('--azt', Math.round(topH()) + 'px'); azPlace(); }); ro.observe(document.querySelector('.top')); ro.observe($('main')); } catch (e) {}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => azPlace());
// the handle sits where you are in the list (like a scrollbar thumb) and shows the current letter
// letter headers are sticky, so measure the first hymn under each letter (it never sticks)
const azFirst = h => h.nextElementSibling || h;
function azCur() { const t = topH() + 60; let cur = AZ.heads[0]; for (const h of AZ.heads) { if (azFirst(h).getBoundingClientRect().top <= t) cur = h; else break; } return cur; }
function azPlace() {
  if (!AZ.on) return;
  const h0 = AZ.heads[0], bot = innerHeight - 82 - 52, max = document.documentElement.scrollHeight - innerHeight;
  // at the very top the handle sits next to the first letter header (not over the note above it), then follows the scroll
  const top = Math.min(bot, Math.max(topH() + 6, h0 ? h0.getBoundingClientRect().top - 8 : 0));
  const f = max > 0 ? Math.min(1, scrollY / max) : 0;
  $('azh').style.top = Math.round(top + f * Math.max(0, bot - top)) + 'px';
  const c = azCur(); if (c) $('azh').textContent = azLbl(c.dataset.l);
}
function azJump(i) {
  const h = AZ.heads[i]; if (!h) return;
  scrollTo({ top: azFirst(h).getBoundingClientRect().top + scrollY - topH() - h.offsetHeight - 10, behavior: 'auto' });
  azBubble(h.dataset.l);
  document.querySelectorAll('#az span').forEach((s, k) => s.classList.toggle('cur', k === i));
}
let azT;
function azBubble(L) { const b = $('azb'); b.textContent = azLbl(L); b.classList.add('show'); clearTimeout(azT); azT = setTimeout(() => b.classList.remove('show'), 500); }
function azIndexAt(y) {
  const r = $('az').getBoundingClientRect();
  return Math.max(0, Math.min(AZ.heads.length - 1, Math.floor((y - r.top) / r.height * AZ.heads.length)));
}
let azDrag = false, azLast = -1, azShowT;
function azStart(y) {
  if (!AZ.on) return false;
  azDrag = true; $('azh').classList.add('act'); $('az').classList.add('open');
  const c = azCur(); azLast = AZ.heads.indexOf(c);
  document.querySelectorAll('#az span').forEach((s, k) => s.classList.toggle('cur', k === azLast));
  azBubble(c.dataset.l);
  return true;
}
function azMove(y) {
  if (!azDrag) return;
  const i = azIndexAt(y);
  if (i !== azLast) { azLast = i; azJump(i); if (navigator.vibrate) navigator.vibrate(4); }
  $('azh').style.top = Math.max(topH() + 6, Math.min(innerHeight - 82 - 52, y - 26)) + 'px';
  $('azh').textContent = azLbl(AZ.heads[i].dataset.l);
}
function azEnd() { if (!azDrag) return; azDrag = false; $('azh').classList.remove('act'); $('az').classList.remove('open'); azPlace(); }
// phones: touch events (work the same up and down, iPhone included)
$('azh').addEventListener('touchstart', e => { if (azStart(e.touches[0].clientY)) e.preventDefault(); }, { passive: false });
addEventListener('touchmove', e => { if (!azDrag) return; e.preventDefault(); azMove(e.touches[0].clientY); }, { passive: false });
addEventListener('touchend', e => { if (azDrag && !e.touches.length) azEnd(); });
addEventListener('touchcancel', azEnd);
// computer mouse
$('azh').addEventListener('mousedown', e => { if (azStart(e.clientY)) e.preventDefault(); });
addEventListener('mousemove', e => { if (azDrag) azMove(e.clientY); });
addEventListener('mouseup', azEnd);
// scrolling by hand: the handle lights up and follows, then fades again
addEventListener('scroll', () => {
  if (!AZ.on || azDrag) return;
  azPlace(); $('azh').classList.add('show'); clearTimeout(azShowT); azShowT = setTimeout(() => $('azh').classList.remove('show'), 1200);
}, { passive: true });

// ---------- «فرصي»: the servant prepares a فرصة (hymns + verses + notes); kept on this phone only ----------
let FR = [];
try { FR = JSON.parse(localStorage.getItem('ssw_forsa') || '[]'); } catch (e) {}
const saveFR = () => { try { localStorage.setItem('ssw_forsa', JSON.stringify(FR)); } catch (e) { toast('مش قادر أحفظ على الموبايل ده'); } if (window.cloudDirty) cloudDirty(); };
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayStr = () => ymd(new Date());
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DAY = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
function fDate(s) { const [y, m, d] = String(s || todayStr()).split('-').map(Number); const t = new Date(y, m - 1, d); return `${DAY[t.getDay()]} ${arD(d)} ${MON[m - 1]} ${arD(y)}`; }
function whenTxt(s) {
  const a = new Date(s + 'T00:00'), b = new Date(todayStr() + 'T00:00'), n = Math.round((a - b) / 864e5);
  return n === 0 ? 'النهارده' : n === 1 ? 'بكرة' : n === -1 ? 'امبارح' : n > 1 && n < 8 ? 'كمان ' + arD(n) + ' أيام' : '';
}
const fName = f => f.title || 'فرصة ' + fDate(f.date).split(' ').slice(1, 3).join(' ');
const fById = id => FR.find(f => f.id === id);
function newForsa() {
  const f = { id: Date.now().toString(36), date: todayStr(), title: '', place: '', note: '', items: [] };
  FR.unshift(f); saveFR(); try { localStorage.setItem('ssw_flast', f.id); } catch (e) {} return f;
}
const fSort = () => FR.slice().sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : b.id > a.id ? 1 : -1));
const verseText = it => B && B[it.b] && B[it.b].chapters[it.c] ? B[it.b].chapters[it.c].slice(it.v, it.v2 + 1).join(' ') : (it.x || '');
const itemKey = it => it.t === 'h' ? 'h' + it.n : `v${it.b}.${it.c}.${it.v}.${it.v2}`;
function countTxt(f) {
  const h = f.items.filter(i => i.t === 'h').length, v = f.items.length - h, out = [];
  if (h) out.push(h === 1 ? 'ترنيمة' : h === 2 ? 'ترنيمتين' : arD(h) + (h <= 10 ? ' ترانيم' : ' ترنيمة'));
  if (v) out.push(v === 1 ? 'شاهد' : v === 2 ? 'شاهدين' : arD(v) + (v <= 10 ? ' شواهد' : ' شاهد'));
  return out.join(' و') || 'لسه فاضية';
}
const ICF = {
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  grip: '<svg viewBox="0 0 24 24"><path d="M5 8h14M5 12h14M5 16h14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
};

// the log: every فرصة, coming ones first
function vForsaList() {
  setTab('forsa'); homeBar('حضّر فرصتك: ترانيم وشواهد وملاحظات'); showSearch(false);
  const t = todayStr(), all = fSort(), up = all.filter(f => f.date >= t).reverse(), past = all.filter(f => f.date < t);
  const row = f => { const w = whenTxt(f.date); return swRow(`<a class="it fl" href="#/f/${f.id}"><div class="t">${esc(fName(f))}${w ? `<span class="badge">${w}</span>` : ''}</div><div class="s">${esc(fDate(f.date))}${f.place ? ' · ' + esc(f.place) : ''} · ${countTxt(f)}</div></a>`, [['dup', 'نسخة', f.id], ['del', 'امسح', f.id]]); };
  $('main').innerHTML = `<button class="newf" id="nf">${ICF.plus.replace('<svg', '<svg style="width:22px;height:22px;stroke:#111;fill:none;stroke-width:2.6;stroke-linecap:round"')} فرصة جديدة</button><div class="impw"><b>فرصة اتبعتتلك أو كتبتها بإيدك؟</b><button class="impf" id="imf">حطها هنا</button><small>الزق رسالة الفرصة اللي اتبعتتلك، أو اكتب أسماء الترانيم والشواهد بإيدك، والبرنامج هيلاقيهم.</small></div>`
    + (FR.length ? '' : `<div class="hint">اعمل فرصة، وضيف ليها الترانيم والشواهد اللي هتستخدمها، واكتب ملاحظاتك. الفرص كلها بتفضل متسجلة هنا بتاريخها.</div>`)
    + (up.length ? `<div class="sec">الفرص الجاية</div>${up.map(row).join('')}` : '')
    + (past.length ? `<div class="sec">الفرص اللي فاتت</div>${past.map(row).join('')}` : '')
    + (window.cloudCardHTML ? cloudCardHTML() : '')
    + (window.cloudSignedIn && cloudSignedIn() ? '' : `<div class="hint fbk"><b>فرصك بتتحفظ على الموبايل ده بس.</b> لو عايز تحافظ عليها وتلاقيها لو غيّرت الموبايل أو بتستخدم أكتر من موبايل، سجّل دخول بجوجل.
      <div class="fbk-b">${FR.length ? '<button id="bkS">خد نسخة</button>' : ''}<button id="bkR">رجّع نسخة</button></div><input type="file" id="bkF" accept=".json,application/json,text/plain" hidden></div>`);   // signed in: the account keeps them, so no file backup box
  $('nf').onclick = () => { const f = newForsa(); location.hash = '#/f/' + f.id; };
  $('imf').onclick = importSheet;
  if ($('bkS')) $('bkS').onclick = backupForsas;
  if ($('bkR')) $('bkR').onclick = () => $('bkF').click();
  if ($('bkF')) $('bkF').onchange = () => { const f = $('bkF').files[0]; if (f) restoreForsas(f); };
  if (window.cloudBind) cloudBind();
  swipeBind($('main'), (act, id, row) => {
    const f = fById(id); if (!f) return;
    if (act === 'dup') {
      const c = JSON.parse(JSON.stringify(f)); c.id = Date.now().toString(36); c.date = todayStr(); c.title = fName(f) + ' (نسخة)'; delete c.u;
      FR.unshift(c); saveFR(); buzz(); toast('اتعملت نسخة: «' + c.title + '»'); vForsaList(); return;
    }
    row.classList.add('gone');   // really deleted only after 5 s, so «تراجع» puts it back as it was
    undoBar('الفرصة اتمسحت', () => { row.classList.remove('gone'); swClose(row); }, () => { FR = FR.filter(x => x.id !== id); saveFR(); if (location.hash === '#/f') vForsaList(); });
  });
}
// ---------- swipe a row to the left to show its buttons ----------
function swRow(inner, acts) {
  return `<div class="swr"><div class="swa">${acts.map(([a, t, v]) => `<button data-sw="${a}" data-v="${esc(String(v))}" class="sw-${a}">${t}</button>`).join('')}</div><div class="swc">${inner}</div></div>`;
}
function swClose(r) { const c = r && r.querySelector('.swc'); if (c) { c.style.transform = ''; r.classList.remove('open'); } }
function swipeBind(root, onAct) {
  root.querySelectorAll('.swr').forEach(r => {
    const c = r.querySelector('.swc'), W = () => r.querySelector('.swa').offsetWidth;
    let x0 = 0, y0 = 0, dx = 0, mode = '', base = 0;
    c.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; mode = ''; base = r.classList.contains('open') ? -W() : 0; c.style.transition = 'none'; }, { passive: true });
    c.addEventListener('touchmove', e => {
      const t = e.touches[0], ddx = t.clientX - x0, ddy = t.clientY - y0;
      if (!mode) { if (Math.abs(ddx) < 8 && Math.abs(ddy) < 8) return; mode = Math.abs(ddx) > Math.abs(ddy) * 1.3 ? 'x' : 'y'; if (mode === 'x') root.querySelectorAll('.swr.open').forEach(o => { if (o !== r) swClose(o); }); }
      if (mode !== 'x') return;
      e.preventDefault(); dx = ddx; c.style.transform = `translateX(${Math.max(-W() - 20, Math.min(0, base + dx))}px)`;
    }, { passive: false });
    c.addEventListener('touchend', () => {
      c.style.transition = '';
      if (mode !== 'x') return;
      const open = base + dx < -W() / 2; c.style.transform = open ? `translateX(${-W()}px)` : ''; r.classList.toggle('open', open); if (open) buzz();
    });
    c.addEventListener('click', e => { if (r.classList.contains('open') || mode === 'x') { e.preventDefault(); e.stopPropagation(); swClose(r); mode = ''; } }, true);
    r.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => onAct(b.dataset.sw, b.dataset.v, r));
  });
}
// a bar at the bottom: «… · تراجع» for 5 s; the change happens only when it closes
function undoBar(msg, undo, commit) {
  const old = document.getElementById('undo'); if (old && old._commit) { clearTimeout(old._t); old._commit(); old.remove(); }
  const d = document.createElement('div'); d.id = 'undo'; d.className = 'undo'; d.innerHTML = `<span>${esc(msg)}</span><button>تراجع</button>`;
  document.body.appendChild(d); d._commit = commit; buzz();
  d.querySelector('button').onclick = () => { clearTimeout(d._t); d._commit = null; d.remove(); undo(); };
  d._t = setTimeout(() => { if (d._commit) d._commit(); d.remove(); }, 5000);
}

// one فرصة
function vForsa(id) {
  const f = fById(id); if (!f) { location.hash = '#/f'; return; }
  try { localStorage.setItem('ssw_flast', f.id); } catch (e) {}
  setTab('forsa'); showSearch(false);
  backBar('فرصي');
  const save = () => { saveFR(); };
  let st; const later = () => { clearTimeout(st); st = setTimeout(save, 300); };
  const items = f.items.map((it, i) => {
    const main = it.t === 'h'
      ? `<div class="fi-main"><a href="#/h/${it.n}"><div class="k">ترنيمة</div><div class="t">${esc(H[it.n - 1] ? hName(it.n) : '—')}</div></a></div>`
      : `<a class="fi-main" href="#/b/${it.b}/${it.c}/${it.v}-${it.v2}"><div class="k">شاهد</div><div class="t">${esc(refTxt(it))}</div><div class="s">${esc(verseText(it))}</div></a>`;
    return `<div class="fi" data-i="${i}"><div class="fi-top"><span class="fnum">${arD(i + 1)}</span>${main}<div class="fi-act">${f.items.length > 1 ? `<button class="dh" aria-label="اسحب عشان ترتّب">${ICF.grip}</button>` : ''}<button data-a="del" aria-label="شيل">${ICF.x}</button></div></div>`
      + (it.t === 'h' && HD[it.n] && !f.hideSug ? (it.sug ? hymnSug(it.n) + `<button class="sgb" data-a="sug">اخفي الآيات والقصة</button>` : `<button class="sgb" data-a="sug">اظهر الآيات والقصة ‹</button>`) : '')
      + (it.note ? `<textarea class="fnote" rows="1" placeholder="ملاحظة…">${esc(it.note)}</textarea>` : `<button class="addnote" data-a="note">+ ملاحظة ${it.t === 'h' ? 'على الترنيمة دي' : 'على الشاهد ده'}</button>`) + '</div>';
  }).join('');
  $('main').innerHTML = `<div class="fhead"><input class="ftitle" id="fT" placeholder="عنوان الفرصة (اختياري)" value="${esc(f.title)}">
    <div class="frow"><label for="fD">التاريخ</label><input type="date" id="fD" value="${f.date}"><span class="dl" id="fDl">${whenTxt(f.date)}</span></div>
    <div class="frow"><label for="fP">المكان</label><input id="fP" placeholder="اختياري" value="${esc(f.place)}"></div></div>
    <div class="sec fsec"><span>الترانيم والشواهد</span>${f.items.some(i => i.t === 'h' && HD[i.n]) ? `<button class="sugt" id="sugT">${f.hideSug ? 'اظهر الاقتراحات' : 'اخفي الاقتراحات'}</button>` : ''}</div>
    ${items || '<div class="hint">لسه مافيش حاجة. ضيف ترنيمة أو شاهد من هنا، أو من صفحة أي ترنيمة بزرار «ضيفها لفرصة».</div>'}
    <div class="fadd"><button id="aH">${ICF.plus} ترنيمة</button><button id="aV">${ICF.plus} شاهد</button></div>
    <div class="fref" id="fR"><input id="fRi" placeholder="زي: يو ٣ ١٦ أو مز ٢٣ ١-٤" enterkeyhint="done"><button id="fRb">ضيف</button></div>
    <div class="fref-h">أو افتح «الكتاب» ودوس على الآية وبعدين «ضيف للفرصة».</div>
    <div class="sec">ملاحظاتك على الفرصة</div>
    <textarea class="fnotes" id="fN" placeholder="اكتب أي حاجة: ترتيب الفرصة، الفكرة، حاجة عايز تقولها…">${esc(f.note)}</textarea>
    <button class="fdel" id="fX">امسح الفرصة دي</button>`;
  const grow = el => { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; };
  document.querySelectorAll('#main textarea').forEach(grow);
  $('fT').oninput = () => { f.title = $('fT').value.trim(); later(); };
  $('fP').oninput = () => { f.place = $('fP').value.trim(); later(); };
  $('fD').onchange = () => { if ($('fD').value) { f.date = $('fD').value; save(); $('fDl').textContent = whenTxt(f.date); } else $('fD').value = f.date; };
  $('fN').oninput = () => { grow($('fN')); f.note = $('fN').value; later(); };
  $('main').querySelectorAll('.fi').forEach(el => {
    const i = +el.dataset.i;
    const ta = el.querySelector('.fnote'); if (ta) ta.oninput = () => { grow(ta); f.items[i].note = ta.value; later(); };
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'note') { b.outerHTML = `<textarea class="fnote" rows="1" placeholder="ملاحظة…"></textarea>`; const t = el.querySelector('.fnote'); t.oninput = () => { grow(t); f.items[i].note = t.value; later(); }; t.focus(); return; }
      if (a === 'sug') { f.items[i].sug = !f.items[i].sug; save(); const y = scrollY; vForsa(id); scrollTo(0, y); return; }
      if (a === 'del') { const [gone] = f.items.splice(i, 1); save(); vForsa(id); undoToast('اتشالت', () => { f.items.splice(i, 0, gone); save(); vForsa(id); }); return; }
    });
  });
  dragSort($('main'), (from, to) => { const [x] = f.items.splice(from, 1); f.items.splice(to, 0, x); save(); const y = scrollY; vForsa(id); scrollTo(0, y); }, '.fi');   // hold ≡ and drag, like «المفضلة»
  if ($('sugT')) $('sugT').onclick = () => { f.hideSug = !f.hideSug; save(); const y = scrollY; vForsa(id); scrollTo(0, y); };
  $('aH').onclick = () => hymnPicker(f);
  $('aV').onclick = () => { $('fR').classList.toggle('on'); if ($('fR').classList.contains('on')) $('fRi').focus(); };
  const addRef = () => withBible(() => {
    const p = parseRefRange($('fRi').value);
    if (!p) { toast('مش فاهم الشاهد — اكتبه زي: يو ٣ ١٦'); return; }
    if (addItem(f, { t: 'v', b: p.b, c: p.c, v: p.v, v2: p.v2, note: '' })) { vForsa(id); toast('الشاهد اتضاف'); }
  });
  $('fRb').onclick = addRef;
  $('fRi').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addRef(); } });
  // two buttons fixed at the top (inside the sticky header), always visible while scrolling
  document.querySelectorAll('#fbar').forEach(x => x.remove());   // vForsa re-renders itself: never two bars
  const fb = document.createElement('div'); fb.id = 'fbar';
  fb.innerHTML = `<button id="fPC"><b>اعرضها على الكمبيوتر</b><small>ابعت الملف لنفسك واتساب</small></button><button id="fsh"><b>شير الفرصة كتابة</b><small>تتقري على الموبايل</small></button>`;
  document.querySelector('header.top .in').appendChild(fb); document.body.classList.add('hasfbar');
  $('fsh').onclick = () => shareForsa(f);
  $('fPC').onclick = () => sendForsaToPC(f);
  $('fX').onclick = () => {
    const b = $('fX');
    if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'متأكد؟ دوس تاني للمسح'; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.textContent = 'امسح الفرصة دي'; } }, 3500); return; }
    FR = FR.filter(x => x.id !== id); saveFR(); location.hash = '#/f'; toast('الفرصة اتمسحت');
  };
  if (B) {} else loadBible().then(() => { if (location.hash === '#/f/' + id && f.items.some(i => i.t === 'v')) { const y = scrollY; vForsa(id); scrollTo(0, y); } });
}
// small, under a hymn inside a فرصة: its verses + the suggested story (tap = open)
function hymnSug(n) {
  const d = HD[n]; if (!d) return '';
  const vs = d.v.map(([r, ph]) => [deepRef(r), ph]).filter(x => x[0]), sp = deepRef(d.s[1]);
  const row = (p, lb, txt) => `<a class="sg" href="#/b/${p.b}/${p.c}/${p.v}-${p.v2}"><b>${lb}</b><i>${txt}</i><span>${esc(refTxt(p))}</span></a>`;
  return `<div class="fsug">${vs.map(([p, ph]) => row(p, 'آية', '«' + esc(ph) + '»')).join('')}${sp ? row(sp, 'قصة', esc(d.s[0])) : ''}</div>`;
}
// backup: one small file with all the فرص (send it to yourself on WhatsApp); restore = pick that file
// hymn titles go in the file too, so the computer finds the right hymn even if its numbers differ
const withTitles = list => list.map(f => Object.assign({}, f, { items: f.items.map(it => it.t === 'h' && H[it.n - 1] ? Object.assign({}, it, { title: H[it.n - 1].title }) : it) }));
async function sendFile(list, name, title) {
  const txt = JSON.stringify({ app: 'ssw-forsa', v: 1, saved: todayStr(), forsas: withTitles(list) });
  const file = new File([txt], name, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  toast('الملف اتحفظ في التحميلات');
}
const fileSafe = t => String(t).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 40);
function sendForsaToPC(f) { sendFile([f], 'فرصة-' + fileSafe(fName(f)) + '-' + f.date + '.json', fName(f)); }
async function backupForsas() {
  const name = 'فرصي-' + todayStr() + '.json';
  return sendFile(FR, name, 'نسخة من فرصي');
}
async function restoreForsas(file) {
  try {
    const d = JSON.parse(await file.text()), list = d && d.app === 'ssw-forsa' && Array.isArray(d.forsas) ? d.forsas : null;
    if (!list) throw 0;
    let n = 0;
    list.forEach(f => { if (f && f.id && Array.isArray(f.items) && !fById(f.id)) { FR.push(f); n++; } });
    saveFR(); vForsaList();
    toast(!n ? 'الفرص دي موجودة بالفعل' : n === 1 ? 'رجعت فرصة' : n === 2 ? 'رجعت فرصتين' : 'رجعت ' + arD(n) + (n <= 10 ? ' فرص' : ' فرصة'));
  } catch (e) { toast('الملف ده مش نسخة من «فرصي»'); }
}
const withBible = fn => B ? fn() : (toast('لحظة…'), loadBible().then(fn));
function undoToast(msg, undo) {
  const el = document.createElement('div'); el.className = 'vsel'; el.innerHTML = `<span>${msg}</span><button>رجّعها</button>`;
  el.querySelector('button').onclick = () => { el.remove(); undo(); };
  document.body.appendChild(el); setTimeout(() => el.remove(), 4000);
}
// «يو ٣ ١٦» / «مز ٢٣ ١-٤» / «يو ٣: ١٦-١٨»
function parseRefRange(q) {
  const s = latinDigits(q).replace(/[ً-ْ]/g, '').trim();
  const m = s.match(/^(.*?\D)\s*(\d+)\s*[\s.:،,]\s*(\d+)\s*[-–]\s*(\d+)\s*$/);
  let p = m ? abbrevRef(m[1] + ' ' + m[2] + ' ' + m[3]) : abbrevRef(s);
  if (!p) return null;
  if (m) { const last = B[p.b].chapters[p.c].length - 1; p.v2 = Math.max(p.v, Math.min(+m[4] - 1, last)); }
  return p;
}
function addItem(f, it) {
  if (f.items.some(x => itemKey(x) === itemKey(it))) { toast('موجودة في الفرصة دي بالفعل'); return false; }
  if (it.t === 'v') it.x = verseText(it);
  f.items.push(it); saveFR(); buzz(); try { localStorage.setItem('ssw_flast', f.id); } catch (e) {} return true;
}
function closeSheet() { const s = $('sheet'); if (s) s.remove(); }
function openSheet(html) {
  closeSheet();
  const d = document.createElement('div'); d.className = 'sheet'; d.id = 'sheet';
  d.innerHTML = `<div class="sheet-in"><div class="grab"></div>${html}</div>`;
  d.addEventListener('click', e => { if (e.target === d) closeSheet(); });
  document.body.appendChild(d); return d;
}
// from a hymn page / a verse: «ضيفها لأنهي فرصة؟»
function addToForsa(it, label) {
  const go = f => { if (addItem(f, it)) toast('اتضافت لـ «' + fName(f) + '»'); closeSheet(); };
  if (!FR.length) { const f = newForsa(); go(f); toast('اتعملت فرصة جديدة واتضاف ليها ' + label); return; }
  const t = todayStr(), last = localStorage.getItem('ssw_flast');
  const list = fSort().filter(f => f.date >= t || f.id === last).reverse();
  const more = fSort().filter(f => !list.includes(f)).slice(0, 3);
  const row = f => `<button class="it${f.id === last ? ' last' : ''}" data-id="${f.id}"><div class="t">${esc(fName(f))}</div><div class="s">${esc(fDate(f.date))} · ${countTxt(f)}</div></button>`;
  const s = openSheet(`<h3>ضيف ${esc(label)} لأنهي فرصة؟</h3>${list.map(row).join('')}${more.length ? '<div class="sec">فرص قديمة</div>' + more.map(row).join('') : ''}<button class="newf" data-new="1">${ICF.plus.replace('<svg', '<svg style="width:20px;height:20px;stroke:#111;fill:none;stroke-width:2.6"')} فرصة جديدة</button>`);
  s.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go(fById(b.dataset.id)));
  s.querySelector('[data-new]').onclick = () => go(newForsa());
}
// inside a فرصة: pick hymns (search by name or any words)
function hymnPicker(f) {
  const s = openSheet(`<h3>ضيف ترنيمة</h3><div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="pq" type="search" autocomplete="off" placeholder="اسم الترنيمة أو أي كلمة منها…"></div><div class="pk" id="pl"></div>`);
  const has = n => f.items.some(x => x.t === 'h' && x.n === n);
  const draw = () => {
    const q = latinDigits($('pq').value.trim()); let nums = [];
    if (!q) nums = FAV.slice(0, 30);
    else { const seen = new Set(); [...KE.searchTitles(q, 20), ...KE.searchFragments(q, 20), ...KE.searchHymnText(q, 20)].forEach(r => { if (!seen.has(r.num) && seen.size < 30) { seen.add(r.num); nums.push(r.num); } }); }
    $('pl').innerHTML = (!q && nums.length ? '<div class="sec">من المفضلة</div>' : '') + nums.map(n => `<button class="it" data-n="${n}"><div class="t">${esc(hName(n))}</div><span class="ok">${has(n) ? '✓ اتضافت' : ''}</span></button>`).join('')
      + (!nums.length ? `<div class="empty" style="padding:20px">${q ? 'مالقيتش ترنيمة بالكلام ده' : 'اكتب اسم الترنيمة أو كلمة منها'}</div>` : '');
    $('pl').querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (has(n)) return; addItem(f, { t: 'h', n, note: '' }); b.querySelector('.ok').textContent = '✓ اتضافت'; });
  };
  let t; $('pq').oninput = () => { clearTimeout(t); t = setTimeout(draw, 150); };
  draw(); setTimeout(() => $('pq').focus(), 250);
  const obs = new MutationObserver(() => { if (!$('sheet')) { obs.disconnect(); if (location.hash === '#/f/' + f.id) vForsa(f.id); } });
  obs.observe(document.body, { childList: true });
}
// two different hymns with the same name: the shared text adds the first line, so «افتحها هنا» picks the right one
const firstLine = n => { const t = KE.norm(H[n - 1].title); for (const sl of H[n - 1].slides) for (const l of sl.lines) if (KE.norm(l) && KE.norm(l) !== t) return l.trim(); return ''; };   // its first line that is not just the name
function sameName(n) { const k = KE.norm(H[n - 1].title); return H.some((h, i) => i !== n - 1 && h && !h.x && KE.norm(h.title) === k); }
async function shareForsa(f) {
  let txt = fName(f) + '\n' + fDate(f.date) + (f.place ? '\nالمكان: ' + f.place : '') + '\n';
  f.items.forEach((it, i) => {
    const k = it.t === 'h' && KY[it.n];   // the approved Key, when there is one
    txt += '\n' + arD(i + 1) + '. ' + (it.t === 'h' ? 'ترنيمة: ' + (H[it.n - 1] ? hName(it.n) + (sameName(it.n) ? ' — «' + firstLine(it.n) + '»' : '') : '') + (k ? ' · Key: ' + k[0] + (k[1] ? ' ' + (k[1] > 0 ? '+' : '') + k[1] : '') : '') : refTxt(it) + '\n' + verseText(it));
    if (it.note) txt += '\n   ملاحظة: ' + it.note.replace(/\n/g, '\n      ');   // a note of many lines stays indented, so «افتحها هنا» gets it back whole
  });
  if (f.note) txt += '\n\nملاحظات:\n' + f.note;
  try { if (navigator.share) { await navigator.share({ title: fName(f), text: txt }); return; } } catch (e) { return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
}
// «استورد فرصة»: someone sent a فرصة on WhatsApp («شارك» text from this app) → paste it here → it becomes a NEW فرصة on this phone
function importSheet() {
  openSheet(`<div class="ht" style="margin:0 0 8px"><span class="hl">فرصة اتبعتتلك أو كتبتها بإيدك</span></div>
    <div class="imhow"><div><b>١.</b> لو عندك <b>رسالة</b> فيها الفرصة (من البرنامج أو مكتوبة بإيدك، كل ترنيمة أو شاهد في سطر): انسخها كلها، والزقها في الخانة دي، ودوس «افتحها».</div><div><b>٢.</b> لو اتبعتلك <b>ملف</b>: دوس «اتبعتلك ملف؟ اختار الملف» تحت.</div></div>
    <textarea id="imT" class="imt" placeholder="الزق الفرصة هنا، مثلاً:&#10;1 يسوع زي السكر&#10;2 دايما بسأل نفسي&#10;لانك انت معايا&#10;يوحنا 3: 16" dir="rtl"></textarea>
    <div class="imb"><button id="imP" class="golyr">الصق</button><button id="imGo" class="newf" style="margin:0;flex:1">افتحها</button></div>
    <div id="imR"></div>
    <button id="imF" class="linkb">اتبعتلك ملف؟ اختار الملف</button><input type="file" id="imFile" accept=".json,application/json,text/plain" hidden>`);
  $('imP').onclick = async () => { try { const t = await navigator.clipboard.readText(); if (t) $('imT').value = t; else toast('مفيش حاجة منسوخة'); } catch (e) { toast('دوس جوه الخانة واختار «لصق»'); $('imT').focus(); } };
  $('imF').onclick = () => $('imFile').click();
  $('imFile').onchange = async () => { const f = $('imFile').files[0]; if (!f) return; let t = ''; try { t = await f.text(); } catch (e) {} $('imFile').value = ''; withBible(() => importPreview(t)); };
  $('imGo').onclick = () => { const t = $('imT').value.trim(); if (!t) { toast('الزق رسالة الفرصة الأول'); return; } withBible(() => importPreview(t)); };
}
// a hymn from any piece of its name or first line (the same smart search as the search box); best first, hidden hymns out
function findHymnFree(q) {
  q = String(q || '').trim(); if (KE.norm(q).replace(/ /g, '').length < 3) return [];
  const out = [], add = n => { if (n && H[n - 1] && !H[n - 1].x && !out.includes(n) && out.length < 4) out.push(n); };
  const tit = KE.searchTitles(q, 8), frag = KE.searchFragments(q, 8), res = KE.searchHymnText(q, 8);
  // only sure hits pick the hymn (title ≥ 0.9, a line of it ≥ 1, its words ≥ 0.95); weaker ones only join the «غيّر» list
  tit.filter(r => r.score >= 0.9).forEach(r => add(r.num)); frag.filter(r => r.score >= 1).forEach(r => add(r.num)); res.filter(r => r.score >= 0.95).forEach(r => add(r.num));
  if (!out.length) return [];
  tit.filter(r => r.score >= 0.6).forEach(r => add(r.num)); frag.forEach(r => add(r.num));
  return out;
}
// a فرصة written by hand (numbers, dots or none): every line is a hymn or a verse
function parseForsaFree(L) {
  const f = { title: '', date: todayStr(), place: '', note: '', items: [] }, miss = [], rows = [];
  let i = 0;
  if (L[0] && (/^(فرص[ةه]|اجتماع|مدرس[ةه]|خدم[ةه]|فصل|ترانيم)/.test(L[0]) || /:\s*$/.test(L[0]))) { f.title = L[0].replace(/:\s*$/, '').slice(0, 60); i = 1; }
  for (; i < L.length; i++) {
    let l = L[i]; if (!l) continue;
    if (/^المكان\s*:/.test(l)) { f.place = l.replace(/^المكان\s*:\s*/, '').slice(0, 60); continue; }
    const src = l;
    l = latinDigits(l).replace(/^\s*[-•*–▪◾]+\s*/, '').replace(/^\s*\d{1,3}\s*[.\-):،/]?\s*/, '').replace(/^ترنيم[ةه]\s*[:\-]?\s*/, '').trim();
    if (!l) continue;
    const p = /\d/.test(l) ? parseRefRange(l) : null;
    if (p) { f.items.push({ t: 'v', b: p.b, c: p.c, v: p.v, v2: p.v2, note: '' }); rows.push({ src, k: f.items.length - 1 }); continue; }
    const alts = findHymnFree(l);
    if (alts.length) { f.items.push({ t: 'h', n: alts[0], note: '' }); rows.push({ src, k: f.items.length - 1, alts }); }
    else { miss.push(src); rows.push({ src, k: -1 }); }
  }
  return { f, miss, rows };
}
function parseForsaText(txt) {
  const RAW = String(txt).replace(/\r/g, '').split('\n').map(x => x.replace(/\p{Cf}/gu, '')), L = RAW.map(x => x.trim());
  while (L.length && !L[0]) L.shift();
  if (!L.length) return null;
  if (!L.some(l => /^\d+\s*[.\-)]\s*ترنيمة\s*:/.test(latinDigits(l)))) return parseForsaFree(L);   // not the app's own message → written by hand
  const f = { title: '', date: todayStr(), place: '', note: '', items: [] }, miss = [];
  f.title = L[0].slice(0, 60);
  let i = 1;
  const dm = L[1] && latinDigits(L[1]).match(/(\d{1,2})\s+(\S+)\s+(\d{4})/);
  if (dm && MON.indexOf(dm[2]) >= 0) { f.date = dm[3] + '-' + String(MON.indexOf(dm[2]) + 1).padStart(2, '0') + '-' + String(+dm[1]).padStart(2, '0'); i = 2; }
  if (f.title === 'فرصة ' + fDate(f.date).split(' ').slice(1, 3).join(' ')) f.title = '';   // the automatic name: keep it automatic
  const byName = new Map(); H.forEach((h, k) => { if (h && !h.x) { const nn = KE.norm(h.title); if (!byName.has(nn)) byName.set(nn, k + 1); } });
  let last = null, inNote = false, notes = [], noteOn = false;
  for (; i < L.length; i++) {
    const l = L[i]; if (inNote) { notes.push(RAW[i].replace(/\s+$/, '')); continue; }
    if (noteOn && last && /^\s{2,}/.test(RAW[i]) && !/^ملاحظة\s*:/.test(l)) { last.note += '\n' + l; continue; }   // the next line of a note (indented)
    if (!l) { noteOn = false; continue; }
    if (/^المكان\s*:/.test(l)) { f.place = l.replace(/^المكان\s*:\s*/, '').slice(0, 60); continue; }
    if (/^ملاحظات\s*:?$/.test(l)) { inNote = true; continue; }
    if (/^ملاحظة\s*:/.test(l)) { if (last) { last.note = l.replace(/^ملاحظة\s*:\s*/, ''); noteOn = true; } continue; }
    const m = latinDigits(l).match(/^(\d+)\s*[.\-)]\s*(.+)$/);
    noteOn = false;
    if (!m) continue;   // the words of a verse (they come from the Bible here, not from the message)
    const rest = l.replace(/^[^.\-)]*[.\-)]\s*/, '');
    if (/^ترنيمة\s*:/.test(rest)) {
      let name = rest.replace(/^ترنيمة\s*:\s*/, '').replace(/\s*·\s*Key\s*:.*$/i, '').trim(), fl = '';
      const q = name.match(/^(.*?)\s+—\s+«(.*)»$/); if (q) { name = q[1].trim(); fl = KE.norm(q[2]); }
      let n = byName.get(KE.norm(name));
      if (n && fl) { const k = KE.norm(name), hit = H.findIndex((h, i) => h && !h.x && KE.norm(h.title) === k && KE.norm(firstLine(i + 1)) === fl); if (hit >= 0) n = hit + 1; }
      if (!n) n = findHymnFree(name)[0];   // a name written a bit differently
      if (n) { last = { t: 'h', n, note: '' }; f.items.push(last); } else { miss.push(name); last = null; }
    } else {
      const p = parseRefRange(rest);
      if (p) { last = { t: 'v', b: p.b, c: p.c, v: p.v, v2: p.v2, note: '' }; f.items.push(last); } else { miss.push(rest); last = null; }
    }
  }
  f.note = notes.join('\n').trim();
  return { f, miss };
}
function parseForsaJSON(txt) {
  let d; try { d = JSON.parse(txt); } catch (e) { return null; }
  const list = d && d.app === 'ssw-forsa' && Array.isArray(d.forsas) ? d.forsas : null; if (!list) return null;
  const exact = new Map(), byName = new Map();
  H.forEach((h, k) => { if (h && !h.x) { if (!exact.has(h.title)) exact.set(h.title, k + 1); const nn = KE.norm(h.title); if (!byName.has(nn)) byName.set(nn, k + 1); } });
  return list.filter(f => f && Array.isArray(f.items)).map(src => {
    const f = { title: String(src.title || '').slice(0, 60), date: /^\d{4}-\d\d-\d\d$/.test(src.date) ? src.date : todayStr(), place: String(src.place || ''), note: String(src.note || ''), items: [] }, miss = [];
    src.items.forEach(it => {
      if (it.t === 'h') {   // by the name (the numbers can differ between copies), then by the number
        const same = H[it.n - 1] && !H[it.n - 1].x && (!it.title || H[it.n - 1].title === it.title);   // same number + same name = surely that hymn
        const n = same ? it.n : (it.title && (exact.get(it.title) || byName.get(KE.norm(it.title)))) || 0;
        if (n) f.items.push({ t: 'h', n, note: String(it.note || '') }); else miss.push(it.title || '؟');
      } else if (B && B[it.b] && B[it.b].chapters[it.c] && B[it.b].chapters[it.c][it.v] != null) f.items.push({ t: 'v', b: it.b, c: it.c, v: it.v, v2: Math.max(it.v, Math.min(+it.v2 || it.v, B[it.b].chapters[it.c].length - 1)), note: String(it.note || '') });
      else miss.push('شاهد');
    });
    return { f, miss };
  });
}
function importPreview(txt) {
  txt = String(txt || '').trim();
  const rs = importPreview.keep || (txt.startsWith('{') ? parseForsaJSON(txt) : (r => r ? [r] : null)(parseForsaText(txt))); importPreview.keep = null;
  if (!rs || !rs.length || rs.every(r => !r.f.items.length && !r.miss.length)) { $('imR').innerHTML = '<div class="imr bad">دي مش فرصة. الزق الرسالة اللي اتبعتتلك من البرنامج زي ما هي، أو اختار الملف.</div>'; return; }
  const ok = rs.filter(r => r.f.items.length);
  const rowsHTML = r => '<div class="imrows">' + r.rows.map((w, j) => { const it = r.f.items[w.k];
      const got = w.k < 0 ? '<span class="bad">مالقيتش</span>' : it.t === 'h' ? '<b>' + esc(H[it.n - 1].title) + '</b>' + (w.alts && w.alts.length > 1 ? ` <button class="imch" data-j="${j}">غيّر</button>` : '') : '<b>' + esc(refTxt(it)) + '</b>';
      return `<div class="imrow"><div class="imsrc">${esc(w.src)}</div><div class="imgot">← ${got}</div><div class="imalts" id="ima${j}"></div></div>`; }).join('') + '</div>';
  const head = r => rs.length === 1 ? `<div class="imed"><label>اسم الفرصة<input id="imN" value="${esc(r.f.title)}" placeholder="${esc(fName(Object.assign({}, r.f, { title: '' })))}"></label><label>التاريخ<input id="imD" type="date" value="${esc(r.f.date)}"></label><label>المكان<input id="imPl" value="${esc(r.f.place)}" placeholder="مثلاً: الكنيسة"></label></div><div>لقيت: ${countTxt(r.f)}</div>`
    : `<b>${esc(fName(r.f))}</b><div>${esc(fDate(r.f.date))}${r.f.place ? ' · ' + esc(r.f.place) : ''}</div><div>لقيت: ${countTxt(r.f)}</div>`;
  $('imR').innerHTML = '<div class="imr">' + rs.map(r => head(r)
    + (r.rows ? rowsHTML(r) : (r.miss.length ? `<div class="bad">مالقيتش: ${r.miss.map(esc).join('، ')}</div>` : ''))).join('<hr>')
    + (ok.length ? `<button id="imOk" class="newf" style="margin-top:10px">${ok.length > 1 ? 'ضيفهم لفرصي' : 'ضيفها لفرصي'}</button>` : '') + '</div>';
  if (rs.length === 1 && rs[0].rows) document.querySelectorAll('#imR .imch').forEach(bt => bt.onclick = () => {
    const r = rs[0], w = r.rows[+bt.dataset.j], box = $('ima' + bt.dataset.j);
    if (box.innerHTML) { box.innerHTML = ''; return; }
    box.innerHTML = w.alts.map(n => `<button class="imalt${r.f.items[w.k].n === n ? ' on' : ''}" data-n="${n}">${esc(H[n - 1].title)}<small>${esc(firstLine(n))}</small></button>`).join('');
    box.querySelectorAll('.imalt').forEach(a => a.onclick = () => { r.f.items[w.k].n = +a.dataset.n; importPreview.keep = rs; importPreview(txt); });
  });
  if (rs.length === 1 && $('imN')) { const f = rs[0].f; $('imN').oninput = e => { f.title = e.target.value.slice(0, 60); }; $('imD').onchange = e => { if (/^\d{4}-\d\d-\d\d$/.test(e.target.value)) f.date = e.target.value; }; $('imPl').oninput = e => { f.place = e.target.value.slice(0, 60); }; }
  if ($('imOk')) $('imOk').onclick = () => {
    let first = null; const t0 = Date.now();
    ok.slice().reverse().forEach((r, i) => { const nf = Object.assign({ id: (t0 + i).toString(36) }, r.f); FR.unshift(nf); first = nf; });
    saveFR(); try { localStorage.setItem('ssw_flast', first.id); } catch (e) {}
    closeSheet();
    if (ok.length === 1) { location.hash = '#/f/' + first.id; toast('الفرصة اتضافت لفرصك'); } else { vForsaList(); toast('اتضافت ' + arD(ok.length) + (ok.length <= 10 ? ' فرص' : ' فرصة') + ' لفرصك'); }
  };
}
// Bible chapter: tap verses to pick them, then «ضيف للفرصة»
function verseSelect(b, c) {
  let sel = [];
  const bar = () => {
    let el = $('vsel');
    if (!sel.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.className = 'vsel'; el.id = 'vsel'; document.body.appendChild(el); }
    const v = Math.min(...sel), v2 = Math.max(...sel);
    el.innerHTML = `<span>${esc(refTxt({ b, c, v, v2 }))}</span><button id="vsA">+ ضيف للفرصة</button><i class="vsep"></i><button class="sh" id="vsS" aria-label="شير الآيات">${IC.share}<span>شير</span></button><button class="x" id="vsX">×</button>`;
    $('vsA').onclick = () => { addToForsa({ t: 'v', b, c, v, v2, note: '' }, 'الشاهد'); clear(); };
    $('vsS').onclick = () => shareVerses(b, c, sel.slice().sort((x, y) => x - y));
    $('vsX').onclick = clear;
  };
  const clear = () => { sel = []; document.querySelectorAll('.vl.sel').forEach(x => x.classList.remove('sel')); bar(); };
  document.querySelectorAll('#main .vl').forEach(el => el.onclick = () => {
    const i = +el.id.slice(1), k = sel.indexOf(i);
    if (k >= 0) sel.splice(k, 1); else sel.push(i);
    el.classList.toggle('sel', k < 0); bar();
  });
}
addEventListener('hashchange', () => { const v = $('vsel'); if (v) v.remove(); closeSheet(); });
// share the picked verses as text: each verse with its number before it, then the reference (e.g. «يوحنا ٣: ١٦–١٧، ١٩») — no app line (Shady 20 Dec)
async function shareVerses(b, c, vs) {
  if (!vs.length) return;
  const txt = vs.map(i => { const el = $('v' + i); if (!el) return ''; const x = el.cloneNode(true); const n = x.querySelector('b'); if (n) n.remove(); return arD(i + 1) + ' ' + x.textContent.trim(); }).filter(Boolean).join('\n');
  const runs = []; vs.forEach(i => { const r = runs[runs.length - 1]; if (r && i === r[1] + 1) r[1] = i; else runs.push([i, i]); });
  const rf = ref(b, c, runs[0][0]) + (runs[0][1] > runs[0][0] ? '–' + arD(runs[0][1] + 1) : '') + runs.slice(1).map(r => '، ' + arD(r[0] + 1) + (r[1] > r[0] ? '–' + arD(r[1] + 1) : '')).join('');
  const out = txt + '\n(' + rf + ')';
  try { if (navigator.share) { await navigator.share({ text: out }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(out); toast('الآيات اتنسخت'); } catch (e) { toast('مش قادر أنسخ هنا'); }
}

// ---------- router ----------
let lastHash = '';
['touchstart', 'wheel', 'keydown'].forEach(t => addEventListener(t, () => { route.moved = 1; }, { once: true, passive: true }));
function route() {
  const h = location.hash || '#/', p = h.slice(2).split('/');
  document.querySelectorAll('#fbar,#kbar').forEach(x => x.remove()); document.body.classList.remove('hasfbar');
  if (lastHash && h !== lastHash) NAV.depth++;
  lastHash = h;
  if (p[0] === '' ) { NAV.tab = 'hymns'; NAV.from = null; vHymns(); if (!route.once) { route.once = 1; scrollTo(0, 0); setTimeout(() => { if (scrollY > 0 && !route.moved) scrollTo(0, 0); }, 350); } }   // the app opens at the very top (the browser was bringing back the old place)
  else if (p[0] === 'h') { vHymn(+p[1]); }
  else if (p[0] === 'topics') { NAV.tab = 'topics'; vTopics(); scrollTo(0, 0); }   // topics always open at the top
  else if (p[0] === 't') { NAV.tab = 'topics'; vTopic(+p[1]); scrollTo(0, 0); }
  else if (p[0] === 'bible') { NAV.tab = 'bible'; NAV.from = null; vBible(); }
  else if (p[0] === 'b') {
    if (p[2] == null) { NAV.tab = 'bible'; NAV.from = null; vBook(+p[1]); }
    else { const r = (p[3] || '').split('-'); vChapter(+p[1], +p[2], p[3] ? +r[0] : null, p[3] ? +(r[1] || r[0]) : null); }
  }
  else if (p[0] === 'fav') { NAV.tab = 'fav'; vFav(); }
  else if (p[0] === 'f') { NAV.tab = 'forsa'; NAV.from = null; if (p[1]) vForsa(p[1]); else vForsaList(); }
  else if (p[0] === 'about') vAbout();
  else vHymns();
  azSetup();
  const mn = $('main'); mn.classList.remove('anim'); void mn.offsetWidth; mn.classList.add('anim');
}
addEventListener('hashchange', route);
// search box
function sboxState() { $('sbox').classList.toggle('has', !!$('q').value); }
let qt;
$('q').addEventListener('input', () => {
  sboxState(); clearTimeout(qt);
  qt = setTimeout(() => { const tab = location.hash.startsWith('#/bible') ? 'bible' : 'hymns'; NAV.q[tab] = $('q').value; if (tab === 'bible') vBible(); else vHymns(); azSetup(); scrollTo(0, 0); }, 180);   // 11 Dec: typing a search shows the first results at the top
});
$('q').addEventListener('keydown', e => { if (e.key === 'Enter') $('q').blur(); });
$('qx').onclick = () => { $('q').value = ''; $('q').dispatchEvent(new Event('input')); $('q').focus(); };
// tabs: tapping the current tab goes back to its start
document.querySelectorAll('#tabs a').forEach(a => a.addEventListener('click', e => {
  if (a.dataset.t === 'hymns' && location.hash === '#/' && NAV.q.hymns) { NAV.q.hymns = ''; vHymns(); azSetup(); }
}));

// ---------- Bible loading (after the hymns are on screen) ----------
function loadBible() {
  if (bibleWait) return bibleWait;
  bibleWait = new Promise(res => {
    const s = document.createElement('script'); s.src = 'data/bible.js';
    s.onload = () => { B = window.BIBLE; setTimeout(() => { KE.buildBible(B); res(); }, 30); };
    s.onerror = () => { bibleWait = null; toast('محتاج نت أول مرة عشان الكتاب المقدس يتحمّل'); };
    document.head.appendChild(s);
  });
  return bibleWait;
}

// ---------- updates: same hymn data the desktop app gets (content.json on GitHub) ----------
const DATA_VERSION = 95;
const RAW = 'https://raw.githubusercontent.com/brethrensundayschoolpresenter/brethren-sunday-school-presenter/main/renderer/data/';
async function sha256(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
let lastCheck = 0;
async function checkUpdates() {
  lastCheck = Date.now();
  try {
    if (!('caches' in window) || !navigator.onLine) return;
    const c = await (await fetch(RAW + 'content.json?t=' + Date.now(), { cache: 'no-store' })).json();
    const have = +(localStorage.getItem('ssw_dv') || DATA_VERSION);
    if (!c || !(c.dataVersion > have) || !c.files) return;
    const got = {};
    for (const f of Object.keys(c.files)) {
      const t = await (await fetch(RAW + f + '?v=' + c.dataVersion, { cache: 'no-store' })).text();
      if (await sha256(t) !== c.files[f]) return;          // half-downloaded or changed meanwhile: try next time
      got[f] = t;
    }
    const cache = await caches.open('ssw-data');
    for (const f in got) await cache.put(new URL('data/' + f, location.href).href, new Response(got[f], { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } }));
    localStorage.setItem('ssw_dv', c.dataVersion);
    if ((c.notes && c.notes.length) || c.history) saveNotes(c.dataVersion, c.notes, c.history, have);
    dataArrived(c.dataVersion);
  } catch (e) {}
}


// ---------- first open: name + meeting (same Google Form as the download page; sent later if offline) ----------
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeOKyMpyAyBKAhD9_Fheqym-wyP91tAttS_a4M0oACJL7mzXg/formResponse';
async function sendReg() {
  let r; try { r = JSON.parse(localStorage.getItem('ssw_reg_wait') || 'null'); } catch (e) {}
  if (!r || !navigator.onLine) return;
  const fd = new FormData(); fd.append('entry.1735689864', r.n); fd.append('entry.520013336', r.m + ' (موبايل)');
  try { await fetch(FORM, { method: 'POST', mode: 'no-cors', body: fd }); localStorage.removeItem('ssw_reg_wait'); } catch (e) {}
}
// ---------- once a day (online): who uses the app — name from the first open + a random phone id + Home Screen or browser ----------
const USAGE = 'https://docs.google.com/forms/d/e/1FAIpQLSdbtl3-F05oj4u-UVteKihXa5Wc7rbFNQ1gLYWIYFqyJd7mUA/formResponse';
async function sendPing() {
  try {
    if (!navigator.onLine) return;
    const day = new Date().toLocaleDateString('en-CA'), K = 'ssw_ping';
    if (localStorage.getItem(K) === day) return;
    let id = localStorage.getItem('ssw_uid');
    if (!id) { id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); localStorage.setItem('ssw_uid', id); }
    const home = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const fd = new FormData();
    let gname = ''; try { gname = (JSON.parse(localStorage.getItem('ssw_cloud') || 'null') || {}).name || ''; } catch (e) {}
    fd.append('entry.1735689864', localStorage.getItem('ssw_name') || gname);   // no name on this phone (registered on the site before)? the Google name
    fd.append('entry.983565199', id);
    fd.append('entry.523498647', (home ? 'home screen' : 'browser'));
    fd.append('entry.520013336', localStorage.getItem('ssw_meet') || '');
    await fetch(USAGE, { method: 'POST', mode: 'no-cors', body: fd });
    localStorage.setItem(K, day);
  } catch (e) {}
}
function askReg() {
  if (localStorage.getItem('ssw_reg') === '1' || localStorage.getItem('bssp_reg') === '1') return;
  $('welcome').style.display = '';
  // a new phone: everything it has now is not «new» for it
  try { localStorage.setItem('ssw_seen', H.length); localStorage.setItem('ssw_notes_seen', localStorage.getItem('ssw_dv') || DATA_VERSION); localStorage.setItem('ssw_appv', APPV); } catch (e) {}
  $('wN').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('wM').focus(); } });
  $('wf').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('wN').value.trim(), m = $('wM').value.trim();
    if (n.length < 2) { $('wE').textContent = 'اكتب اسمك'; $('wN').focus(); return; }
    if (m.length < 2) { $('wE').textContent = 'اكتب اسم الاجتماع أو الكنيسة'; $('wM').focus(); return; }
    try { localStorage.setItem('ssw_reg_wait', JSON.stringify({ n, m })); localStorage.setItem('ssw_reg', '1'); localStorage.setItem('ssw_name', n); localStorage.setItem('ssw_meet', m); localStorage.setItem('ssw_appv', APPV); } catch (x) {}
    $('welcome').remove(); sendReg(); sendPing(); toast('أهلًا بيك يا ' + n.split(' ')[0]); setTimeout(showNews, 1500);
    if (document.activeElement) document.activeElement.blur(); scrollTo(0, 0); setTimeout(() => scrollTo(0, 0), 400);   // the keyboard had pushed the page down: back to the top
  });
}

// ---------- the hymns that came with this version of the web app (same site, so they never lag behind) ----------
async function syncBundled() {
  try {
    if (!('caches' in window) || !navigator.onLine) return;
    const have = +(localStorage.getItem('ssw_dv') || 0);
    if (have >= DATA_VERSION) return;
    let notes = [], hist = null;
    try { const c = await (await fetch('%64ata/content.json?fresh=' + DATA_VERSION, { cache: 'no-cache' })).json(); notes = c.notes || []; hist = c.history || null; } catch (e) {}
    const got = {};
    for (const f of ['hymns.js', 'topics.js', 'stories.js']) {
      // '%64ata' = 'data': an older offline worker on the phone doesn't recognise this path, so it can't answer with its old copy
      const r = await fetch('%64ata/' + f + '?fresh=' + DATA_VERSION, { cache: 'no-cache' });
      if (!r.ok) return;
      got[f] = await r.text();
    }
    const cache = await caches.open('ssw-data');
    for (const f in got) await cache.put(new URL('data/' + f, location.href).href, new Response(got[f], { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } }));
    localStorage.setItem('ssw_dv', DATA_VERSION);
    if (have && (notes.length || hist)) saveNotes(DATA_VERSION, notes, hist, have);
    if (have) dataArrived(DATA_VERSION);
    else { const n = (got['hymns.js'].match(/"num":/g) || []).length; if (n && n !== H.length && !sessionStorage.getItem('ssw_rl')) { sessionStorage.setItem('ssw_rl', '1'); location.reload(); } }
  } catch (e) {}
}

// ---------- start ----------
route();
askReg();
setTimeout(showNews, 700);
// keep the loading screen until the app font is ready, so the words never jump from another font
Promise.race([document.fonts ? document.fonts.load('800 16px K').then(() => document.fonts.ready) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))])
  .then(() => { $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 300); });
if ('serviceWorker' in navigator) {
  // always look for a newer version of the app files; when one takes over, reload once so it shows right away
  const hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}   // ask the phone not to clear the offline copy when space is low
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded) { reloaded = true; reloading = true; location.reload(); } });
}
syncBundled();
setTimeout(() => { loadBible(); checkUpdates(); sendReg(); setTimeout(sendPing, 4000); }, 1200);
// the bottom bar stays at the bottom: while typing (keyboard open, the phone may move «fixed» things) it hides, and comes back after
document.addEventListener('focusin', e => { if (e.target.matches('input:not([type=date]),textarea')) document.body.classList.add('typing'); });
document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement || !document.activeElement.matches('input,textarea')) document.body.classList.remove('typing'); }, 50));
// a phone keeps the app open in the background for days: look for updates again when it comes back
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lastCheck > 15 * 60 * 1000) { checkUpdates(); sendReg(); sendPing(); } });
addEventListener('online', () => { sendReg(); sendPing(); });

// 11 Dec: the screen stays on while the app is open (the khadem reads from it while serving); the phone sleeps normally once the app is closed
let wakeL = null;
async function keepAwake() {
  try { if (!wakeL && 'wakeLock' in navigator && document.visibilityState === 'visible') { wakeL = await navigator.wakeLock.request('screen'); wakeL.addEventListener('release', () => { wakeL = null; }); } } catch (e) {}
}
keepAwake();
document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });
document.addEventListener('pointerdown', keepAwake, { passive: true });   // some phones only allow it after a touch

// ---------- splash ----------
// logo + name appear together; after that the splash stays 1.3 s so the name is read, then fades (max 3.5 s in all)
(function () {
  const sp = document.getElementById('splash'); if (!sp) return;
  let done = false; const out = () => { if (done) return; done = true; sp.classList.add('out'); setTimeout(() => sp.remove(), 450); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setTimeout(out, 900); return; }
  const q = sp.querySelector('.spi'), t0 = Date.now();
  (function wait() { if (q && q.classList.contains('go')) setTimeout(out, 1300); else if (Date.now() - t0 < 2000) setTimeout(wait, 50); else out(); })();
  setTimeout(out, 3500);
})();

// iPhone fix (2026-11-26): Safari sometimes leaves the visual viewport offset after a scroll, so the fixed header
// disappears and the bottom tab bar sits in the middle of the screen. Keep both glued to what is actually on screen.
(function () {
  const v = window.visualViewport, T = document.querySelector('.top'), B = document.getElementById('tabs');
  if (!v || !T || !B) return;
  // app opened from the Home Screen: no Safari bars move, so the bars stay fixed by CSS alone (the transform made them jump sometimes)
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) { T.style.transform = ''; B.style.transform = ''; document.documentElement.classList.add('pwa'); return; }
  let raf = 0;
  const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName); };
  const fix = () => {
    raf = 0;
    if (typing()) { T.style.transform = ''; B.style.transform = ''; return; }   // keyboard open: leave everything as before
    const dy = Math.round(v.offsetTop), db = Math.round(v.offsetTop + v.height - innerHeight);
    T.style.transform = dy > 1 ? 'translateY(' + dy + 'px)' : '';
    B.style.transform = Math.abs(db) > 1 ? 'translateY(' + db + 'px)' : '';
  };
  // wait until the scroll (and the end-of-page bounce) has fully stopped, so the bars never follow the bounce
  let idle = 0;
  const q = () => { clearTimeout(idle); idle = setTimeout(() => { if (!raf) raf = requestAnimationFrame(fix); }, 250); };
  v.addEventListener('resize', q); v.addEventListener('scroll', q); addEventListener('scroll', q, { passive: true });
})();
