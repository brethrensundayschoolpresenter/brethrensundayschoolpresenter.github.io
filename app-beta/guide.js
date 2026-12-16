// «إزاي أعمل…؟» — interactive how-to (BETA). Each section opens the real screen, lights up the button to press and waits for it.
(function () {
  const css = `
#gd{position:fixed;inset:0;z-index:9990;pointer-events:none;font-family:inherit}
#gd .gsh{position:fixed;background:rgba(17,17,17,.58);pointer-events:auto}
#gd .gring{position:fixed;border-radius:14px;box-shadow:0 0 0 4px #ffff00,0 0 0 10px rgba(255,255,0,.35);pointer-events:none;transition:all .2s}
#gd .gb{position:fixed;right:14px;left:14px;max-width:460px;margin:auto;background:var(--panel,#fff);color:var(--txt,#111);border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.3);pointer-events:auto;direction:rtl}
#gd .gn{font-size:13px;color:var(--mut,#7a7a7a);margin-bottom:2px}
#gd .gt{font-size:18px;font-weight:700;line-height:1.55}
#gd .gx{font-size:15px;line-height:1.6;margin-top:4px;color:var(--txt2,#333)}
#gd .gbt{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}
#gd .gbt button{min-height:44px;border-radius:12px;font:inherit;font-size:16px;font-weight:700;padding:0 14px;border:2px solid var(--ink,#111);background:var(--panel,#fff);color:var(--txt,#111)}
#gd .gbt .gy{background:#ffff00;color:#111;border-color:#111}
#gd .gbt .gq{border:0;background:none;color:var(--mut,#7a7a7a);font-weight:500;margin-inline-start:auto}
.hlp-i{display:block;width:100%;text-align:right;background:var(--panel);border:1px solid var(--line2);border-radius:14px;padding:12px 14px;margin:0 0 10px;font:inherit;color:var(--txt)}
.hlp-i b{display:block;font-size:calc(var(--fs) - 1px)}
.hlp-i small{display:block;color:var(--mut);font-size:15px;line-height:1.5}
.hlp-i .nw{font-size:12px;font-weight:700;background:#ffff00;color:#111;border-radius:8px;padding:1px 8px;margin-inline-start:6px;vertical-align:middle}
.hlp-i.y{background:#ffff00;border:2px solid #111;color:#111}.hlp-i.y small{color:#111}
.gdp{border:2px solid var(--ink,#111);border-radius:20px;background:var(--panel);color:var(--txt);font:inherit;font-size:14px;font-weight:700;padding:4px 12px;margin:0 0 10px;display:block;margin-inline-start:auto}
.hlp-tour{display:block;width:100%;min-height:52px;border-radius:14px;border:2px solid #111;background:#ffff00;color:#111;font:inherit;font-size:18px;font-weight:700;margin:4px 0 14px}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const G = window.GUIDE = { flow: null, i: 0, raf: 0, el: null, off: [] };
  const q = s => (typeof s === 'function' ? s() : document.querySelector(s));
  const wait = (sel, ms) => new Promise(res => { const t0 = Date.now(); (function f() { const e = q(sel); if (e && e.getBoundingClientRect().height > 0) return res(e); if (Date.now() - t0 > ms) return res(null); setTimeout(f, 120); })(); });

  function clear() { cancelAnimationFrame(G.raf); G.off.forEach(f => f()); G.off = []; const d = document.getElementById('gd'); if (d) d.remove(); }
  function end(done) { const fl = G.flow; clear(); G.flow = null; if (fl && fl.onEnd) fl.onEnd(done); }
  G.stop = () => end(false);

  function place(d, el) {
    const sh = d.querySelectorAll('.gsh'), ring = d.querySelector('.gring'), b = d.querySelector('.gb');
    const W = innerWidth, Hh = innerHeight;
    if (!el) { sh[0].style.cssText = 'top:0;left:0;width:100%;height:100%'; for (let k = 1; k < 4; k++) sh[k].style.cssText = 'display:none'; ring.style.display = 'none'; b.style.top = ''; b.style.bottom = Math.max(24, Hh * .3) + 'px'; return; }
    const r = el.getBoundingClientRect(), p = 6, t = Math.max(0, r.top - p), l = Math.max(0, r.left - p), rr = Math.min(W, r.right + p), bb = Math.min(Hh, r.bottom + p);
    sh[0].style.cssText = `top:0;left:0;width:100%;height:${t}px`;
    sh[1].style.cssText = `top:${bb}px;left:0;width:100%;height:${Math.max(0, Hh - bb)}px`;
    sh[2].style.cssText = `top:${t}px;left:0;width:${l}px;height:${bb - t}px`;
    sh[3].style.cssText = `top:${t}px;left:${rr}px;width:${Math.max(0, W - rr)}px;height:${bb - t}px`;
    ring.style.cssText = `display:block;top:${t}px;left:${l}px;width:${rr - l}px;height:${bb - t}px`;
    const bh = b.offsetHeight || 150;
    if (Hh - bb > bh + 20) { b.style.top = (bb + 12) + 'px'; b.style.bottom = ''; } else if (t > bh + 20) { b.style.top = (t - bh - 12) + 'px'; b.style.bottom = ''; } else { b.style.top = ''; b.style.bottom = '12px'; }
  }

  async function show() {
    clear();
    const fl = G.flow; if (!fl) return;
    const s = fl.steps[G.i]; if (!s) { end(true); return; }
    if (s.skip && s.skip()) { G.i++; return show(); }
    if (s.go) { const h = typeof s.go === 'function' ? s.go() : s.go; if (h && location.hash !== h) { location.hash = h; await new Promise(r => setTimeout(r, 250)); } }
    if (s.run) s.run();
    let el = null;
    if (s.sel) { el = await wait(s.sel, 4000); if (G.flow !== fl) return; if (el) { el.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 300)); } }
    const live = x => !(x.skip && x.skip()), last = !fl.steps.slice(G.i + 1).some(live), n = fl.steps.filter(live).length, k = fl.steps.slice(0, G.i + 1).filter(live).length;
    const needNext = !s.sel || !el || s.wait === 'next' || s.wait === 'input';
    const d = document.createElement('div'); d.id = 'gd';
    d.innerHTML = `<div class="gsh"></div><div class="gsh"></div><div class="gsh"></div><div class="gsh"></div><div class="gring"></div>
      <div class="gb" role="dialog" aria-live="polite"><div class="gn">${n > 1 ? 'خطوة ' + arD(k) + ' من ' + arD(n) + ' · ' : ''}${esc(fl.name)}</div>
      <div class="gt">${s.sel && !el ? 'الزرار ده مش ظاهر دلوقتي' : esc(s.t)}</div>${s.x ? `<div class="gx">${esc(s.x)}</div>` : ''}
      <div class="gbt">${s.btn ? `<button class="gy" id="gdB">${esc(s.btn)}</button>` : ''}${needNext ? `<button class="${s.btn ? '' : 'gy'}" id="gdN"${s.wait === 'input' && el && !String(el.value || '').trim() ? ' disabled style="opacity:.45"' : ''}>${last ? 'خلصت' : 'التالي'}</button>` : ''}<button class="gq" id="gdQ">خروج</button></div></div>`;
    document.body.appendChild(d);
    const nxt = () => { if (G.flow !== fl) return; if (s.onNext) s.onNext(el); G.i++; show(); };
    d.querySelector('#gdQ').onclick = () => end(false);
    if (d.querySelector('#gdN')) d.querySelector('#gdN').onclick = nxt;
    if (s.btn) d.querySelector('#gdB').onclick = () => { s.act(el); };
    if (el && s.wait === 'input') { const on = () => { const bt = d.querySelector('#gdN'); if (bt && String(el.value || '').trim()) { bt.disabled = false; bt.style.opacity = ''; } }; el.addEventListener('input', on); G.off.push(() => el.removeEventListener('input', on)); }
    if (el && !needNext) { const on = e => { if (el.contains(e.target)) { document.removeEventListener('click', on, true); setTimeout(nxt, 350); } }; document.addEventListener('click', on, true); G.off.push(() => document.removeEventListener('click', on, true)); }
    const loop = () => { if (!document.getElementById('gd')) return; place(d, el && document.contains(el) ? el : null); G.raf = requestAnimationFrame(loop); };
    loop();
  }
  G.start = flow => { end(false); G.flow = flow; G.i = 0; flow.onStart && flow.onStart(); show(); };

  const setVal = (el, v) => { if (!el) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); };
  const tab = t => `#tabs [data-t="${t}"]`;

  // trial forsas made by the guide are removed at the end
  const trial = { id: null };
  const dropTrial = done => { if (!trial.id) return; const id = trial.id; trial.id = null; const f = FR.find(x => x.id === id); if (!f) return; FR = FR.filter(x => x.id !== id); saveFR(); if (location.hash === '#/f/' + id) location.hash = '#/f'; else if (location.hash === '#/f') vForsaList(); toast('فرصة التجربة اتمسحت'); };
  const markNew = () => setTimeout(() => { if (FR[0]) trial.id = FR[0].id; }, 200);

  const importSteps = (name, txt, x, sample) => ({
    name, onStart: () => { trial.id = null; trial.sample = false; trial.n0 = FR.length; },
    onEnd: done => { if (done && trial.sample && FR.length > trial.n0 && FR[0]) { trial.id = FR[0].id; setTimeout(() => { dropTrial(); }, 900); } },
    steps: [
      { go: '#/f', sel: '#imf', t: 'دوس «حطها هنا»' },
      { sel: '#imT', wait: 'input', t: txt, x, btn: 'جرّب بمثال', act: el => { trial.sample = true; setVal(el, sample); }, onNext: () => { const b = document.getElementById('imGo'); if (b) b.click(); } },
      { sel: '#imOk', t: 'دوس «ضيفها لفرصي»', x: 'لو ترنيمة مش هي، دوس «غيّر» جنبها. وكده الفرصة جاهزة في «فرصي».' }
    ]
  });

  const WA_SAMPLE = 'فرصة الأحد\n١- يسوع المن اللي بيشبع\n٢- زيك مافيش يا يسوع\n٣- أنا دلوقتي سني\nيوحنا 3: 16';
  const PAPER_SAMPLE = 'زيك مافيش\nربي ساعدني أكون شبهك\nانا دلوقتي سني\nيو 3 16';

  const FLOWS = {
    fpaper: importSteps('عندي أسماء الترانيم', 'اكتبهم كلهم هنا ورا بعض', 'كل ترنيمة في سطر: اسمها أو أي سطر منها، حتى لو مش متأكد. والشاهد زي «يو ٣ ١٦». وبعدين دوس «التالي».', PAPER_SAMPLE),
    fwa: importSteps('حد بعتلي فرصة على واتساب', 'الزق الرسالة هنا زي ما وصلتك', 'انسخها كلها من واتساب من غير ما تعدّل فيها، ودوس جوه الخانة واختار «لصق». وبعدين دوس «التالي».', WA_SAMPLE),
    fsend: { name: 'أبعت فرصتي لحد', steps: [
      { skip: () => !!FR.length, t: 'اعمل فرصة الأول', x: 'مافيش فرص عندك لسه. ارجع لـ«عندي أسماء الترانيم».' },
      { skip: () => !FR.length, go: () => '#/f/' + fSort()[0].id, sel: '#fsh', wait: 'next', t: '«شير الفرصة كتابة»', x: 'بتبعتها رسالة واتساب للخادم التاني، ولما يحطها في «فرصي» عنده البرنامج يلاقي الترانيم لوحده.' },
      { skip: () => !FR.length, sel: '#fPC', wait: 'next', t: '«اعرضها على الكمبيوتر»', x: 'بتبعت ملف لنفسك واتساب، وتفتحه على كمبيوتر الكنيسة من «فرصي» هناك.' }
    ] }
  };

  // the small «؟ إزاي أحضّر فرصتي» button inside «فرصي» opens these 3 choices
  G.chooser = function () {
    const it = (k, b, s, y) => `<button class="hlp-i${y ? ' y' : ''}" data-g="${k}"><b>${b}</b><small>${s}</small></button>`;
    const sh = openSheet(`<h3>إزاي أحضّر فرصتي؟</h3>`
      + it('fpaper', 'عندي أسماء الترانيم', 'اكتبهم كلهم ورا بعض في رسالة واحدة، والفرصة تبقى جاهزة في ثانية', 1)
      + it('fwa', 'حد بعتلي فرصة على واتساب', 'الزق الرسالة زي ما هي')
      + it('fsend', 'أبعت فرصتي لحد', 'للخادم التاني أو لكمبيوتر الكنيسة')
      + `<div style="text-align:center;color:var(--mut);font-size:14px;margin-top:4px">٣ خطوات بس في كل واحدة</div>`);
    sh.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { closeSheet(); G.start(FLOWS[b.dataset.g]); });
  };
})();
