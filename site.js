/* Patriot Concrete: shared behaviour for every page */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

$$('.yr').forEach(e => e.textContent = new Date().getFullYear());

/* phone number types in digit by digit */
$$('.digits').forEach(dg => [...dg.dataset.num].forEach((c, i) => {
  const s = document.createElement('span'); s.className = 'd'; s.textContent = c;
  s.style.animationDelay = (.7 + i * .06) + 's'; dg.appendChild(s);
}));

/* ticker: duplicate content for a seamless loop */
$$('.ticker .track').forEach(t => t.innerHTML += t.innerHTML);

/* sticky header + mobile menu */
const hdr = $('#hdr');
addEventListener('scroll', () => hdr.classList.toggle('shrink', scrollY > 40), { passive: true });
const nav = $('#nav'), burger = $('.burger', nav);
burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));

/* scroll reveals, staggered among .rv siblings */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, i = [...el.parentElement.children].filter(c => c.classList.contains('rv')).indexOf(el);
  if (i >= 0) el.style.transitionDelay = (i * .09) + 's';
  el.classList.add('in'); io.unobserve(el);
  $$('[data-count]', el).forEach(count);
}), { threshold: .18 });
$$('.rv,.cut,.steps li,.imgs,.tl').forEach(el => io.observe(el));
$$('.steps li').forEach((li, i) => li.style.transitionDelay = i * .15 + 's');

function count(el) {
  const to = +el.dataset.count, from = +(el.dataset.from || 0), t0 = performance.now(), d = reduce ? 1 : 1600;
  const fmt = n => el.dataset.comma !== undefined ? n.toLocaleString('en-US') : n;
  (function f(t) {
    const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 4);
    el.firstChild.textContent = fmt(Math.round(from + (to - from) * e));
    if (p < 1) requestAnimationFrame(f);
  })(t0);
}

/* mission statement: words light up as you scroll past */
$$('.mission').forEach(m => {
  const words = m.textContent.trim().split(/\s+/), red = (m.dataset.red || '').split(',');
  m.innerHTML = words.map(w => `<span class="w${red.includes(w.replace(/\W/g, '')) ? ' r' : ''}">${w}</span>`).join(' ');
  const ws = $$('.w', m);
  const upd = () => {
    const r = m.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    ws.forEach((w, i) => w.classList.toggle('lit', i < p * ws.length + 1));
  };
  addEventListener('scroll', upd, { passive: true }); upd();
});

/* services: a photo follows the cursor over each row */
const follow = $('.follow');
if (follow) {
  let x = 0, y = 0, fx = 0, fy = 0, raf;
  const loop = () => { fx += (x - fx) * .18; fy += (y - fy) * .18; follow.style.left = fx + 'px'; follow.style.top = fy + 'px'; raf = follow.classList.contains('on') ? requestAnimationFrame(loop) : 0; };
  $$('[data-img]').forEach(a => {
    a.addEventListener('mouseenter', e => { follow.style.backgroundImage = `url(${a.dataset.img})`; x = fx = e.clientX; y = fy = e.clientY; follow.classList.add('on'); if (!raf) loop(); });
    a.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
    a.addEventListener('mouseleave', () => follow.classList.remove('on'));
  });
}

/* lightbox: any element with data-lb='["a.jpg","b.jpg"]' opens a gallery */
let lb, lbImgs = [], lbI = 0, lbOpener;
function buildLb() {
  lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = `<header><div><h3></h3><p class="desc"></p></div><button class="close">Close ✕</button></header>
    <div class="stage"><button class="nav prev" aria-label="Previous photo">←</button><img alt=""><button class="nav next" aria-label="Next photo">→</button></div>
    <div class="thumbs"></div>`;
  document.body.appendChild(lb);
  $('.close', lb).onclick = closeLb; $('.prev', lb).onclick = () => show(lbI - 1); $('.next', lb).onclick = () => show(lbI + 1);
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('stage')) closeLb(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowLeft') show(lbI - 1); if (e.key === 'ArrowRight') show(lbI + 1);
  });
}
function openLb(el) {
  if (!lb) buildLb();
  lbOpener = el; lbImgs = JSON.parse(el.dataset.lb);
  $('h3', lb).textContent = el.dataset.title || ''; $('.desc', lb).textContent = el.dataset.desc || '';
  $('.thumbs', lb).innerHTML = lbImgs.map((s, i) => `<button aria-label="Photo ${i + 1}"><img class="ph" src="${s}" alt=""></button>`).join('');
  $$('.thumbs button', lb).forEach((b, i) => b.onclick = () => show(i));
  $$('.nav', lb).forEach(b => b.hidden = lbImgs.length < 2);
  show(+(el.dataset.start || 0)); lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('.close', lb).focus();
}
function show(i) {
  lbI = (i + lbImgs.length) % lbImgs.length;
  const img = $('.stage img', lb), n = img.cloneNode(); n.src = lbImgs[lbI];
  n.alt = `${$('h3', lb).textContent} photo ${lbI + 1} of ${lbImgs.length}`; img.replaceWith(n);
  $$('.thumbs button', lb).forEach((b, j) => b.setAttribute('aria-current', j === lbI));
}
function closeLb() { lb.classList.remove('open'); document.body.style.overflow = ''; lbOpener && lbOpener.focus(); }
$$('[data-lb]').forEach(el => el.addEventListener('click', () => openLb(el)));

/* project filters */
$$('.chip[data-filter]').forEach(c => c.onclick = () => {
  $$('.chip[data-filter]').forEach(o => o.setAttribute('aria-pressed', o === c));
  $$('.proj').forEach(p => {
    const show = c.dataset.filter === 'all' || p.dataset.cat === c.dataset.filter;
    if (show && p.classList.contains('hide')) { p.classList.remove('hide'); p.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.1,1)' }); }
    else if (!show) p.classList.add('hide');
  });
});
/* old sub-page links arrive as projects.html#lima-stadium: open that gallery */
if (location.hash) { const p = document.getElementById(location.hash.slice(1)); if (p && p.dataset.lb) setTimeout(() => { p.scrollIntoView({ block: 'center' }); openLb(p); }, 400); }

/* estimate: job-type chips add a line to the message */
$$('.types .chip').forEach(c => c.onclick = () => {
  const on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', on);
  const picked = $$('.types .chip[aria-pressed="true"]').map(x => x.textContent);
  $('#jobtype').value = picked.join(', ');
});

/* forms: check required fields, send, then play the pour-fill success panel.
   Set the form's action to a real endpoint (e.g. Formspree) before launch.
   With no action, the page runs in demo mode and nothing is sent. */
$$('form.pform').forEach(form => {
  const done = $('.done', form);
  form.addEventListener('input', e => e.target.style.borderBottomColor = '');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = $$('[required]', form).filter(i => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
    if (bad.length) {
      bad.forEach(i => { i.parentElement.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 320 }); i.style.borderBottomColor = '#d0202e'; });
      bad[0].focus(); return;
    }
    const btn = $('button[type=submit]', form), label = $('span', btn), was = label.textContent;
    if (form.getAttribute('action')) {
      label.textContent = 'Sending…'; btn.disabled = true;
      try {
        const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!r.ok) throw 0;
      } catch {
        label.textContent = was; btn.disabled = false;
        alert('Sorry, that did not go through. Please call us at 419-358-0223.'); return;
      }
    } else console.warn('Demo mode: form has no action, nothing was sent.');
    done.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => done.classList.add('show')));
    $('h3', done).focus();
  });
});
