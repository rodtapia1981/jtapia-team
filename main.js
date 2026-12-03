/* JTapiaTeam · interacciones */

// ⚠️ Reemplazar por el WhatsApp real (código de país + número, sin + ni espacios). Ej: 56912345678
const WHATSAPP = '56900000000';

document.documentElement.classList.add('js');

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clp = n => '$' + Math.round(n).toLocaleString('es-CL');
const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

/* ---------- Navbar ---------- */
const nav = $('#nav');
const toggle = $('#navToggle');
const links = $('#navLinks');
const wspFloat = $('#wspFloat');

const closeMenu = () => {
  links.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menú');
};
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
links.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle('is-scrolled', y > 30);
  wspFloat.classList.toggle('is-visible', y > window.innerHeight * 0.6);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- WhatsApp flotante ---------- */
wspFloat.href = waLink('Hola Juan Pablo, vengo desde la web de JTapiaTeam y quiero información sobre la asesoría.');

/* ---------- Reveal on scroll ---------- */
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    // pequeño escalonado entre hermanos
    const siblings = $$('.reveal', el.parentElement);
    el.style.transitionDelay = Math.min(siblings.indexOf(el), 5) * 70 + 'ms';
    el.classList.add('is-in');
    revealIO.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach(el => revealIO.observe(el));

/* ---------- Contadores ---------- */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const countIO = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    countIO.unobserve(el);
    if (reduced) { el.textContent = target; return; }
    const dur = 1600;
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: 0.6 });
$$('[data-count]').forEach(el => countIO.observe(el));

/* ---------- Galería filtrable ---------- */
const tabs = $$('.tab');
const tiles = $$('#galleryGrid .tile');
tabs.forEach(tab => tab.addEventListener('click', () => {
  const f = tab.dataset.filter;
  tabs.forEach(t => {
    const on = t === tab;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', String(on));
  });
  tiles.forEach(tile => tile.classList.toggle('is-hidden', f !== 'all' && tile.dataset.cat !== f));
}));

/* ---------- Planes: mensual / trimestral ---------- */
const billing = $('.billing');
let billingMode = 'mes';
const setBilling = mode => {
  billingMode = mode;
  billing.classList.toggle('is-tri', mode === 'tri');
  $$('.billing__opt').forEach(b => {
    const on = b.dataset.billing === mode;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-checked', String(on));
  });
  $$('.plan').forEach(plan => {
    const price = $('.plan__price', plan);
    const amount = $('.plan__amount', price);
    const save = $('.plan__save', plan);
    amount.textContent = clp(price.dataset[mode]);
    $('.plan__per', price).textContent = mode === 'tri' ? '/trimestre' : '/mes';
    save.textContent = mode === 'tri'
      ? `Equivale a ${clp(save.dataset.eq)}/mes · ahorras ${clp(save.dataset.save)}`
      : ' ';
    amount.classList.remove('is-swap'); void amount.offsetWidth; amount.classList.add('is-swap');
  });
};
$$('.billing__opt').forEach(b => b.addEventListener('click', () => setBilling(b.dataset.billing)));

/* ---------- Preselección de plan ---------- */
const planSelect = $('#f-plan');
$$('[data-plan]').forEach(btn => btn.addEventListener('click', () => {
  planSelect.value = btn.dataset.plan;
  const field = planSelect.closest('.field');
  field.classList.remove('is-flash'); void field.offsetWidth; field.classList.add('is-flash');
}));

/* ---------- Formulario → WhatsApp ---------- */
const form = $('#leadForm');
const note = $('#formNote');
form.addEventListener('submit', e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const nombre = (data.nombre || '').trim();
  const tel = (data.whatsapp || '').replace(/[^\d+]/g, '');
  let firstBad = null;

  [['nombre', nombre.length >= 2], ['whatsapp', tel.replace(/\D/g, '').length >= 8]].forEach(([name, ok]) => {
    const field = form.elements[name].closest('.field');
    field.classList.toggle('is-invalid', !ok);
    if (!ok && !firstBad) firstBad = form.elements[name];
  });
  if (firstBad) {
    note.textContent = 'Revisa tu nombre y número de WhatsApp.';
    note.classList.add('is-error');
    firstBad.focus();
    return;
  }
  note.classList.remove('is-error');

  const periodo = billingMode === 'tri' ? ' (trimestral)' : '';
  const plan = data.plan === 'Aún no lo sé' ? data.plan : data.plan + periodo;
  const lines = [
    'Hola Juan Pablo 👋 Quiero agendar mi evaluación gratuita.',
    '',
    `• Nombre: ${nombre}`,
    `• WhatsApp: ${tel}`,
    `• Plan de interés: ${plan}`,
    `• Objetivo: ${data.objetivo}`,
    `• Disponibilidad: ${data.horario}`,
  ];
  if (data.mensaje && data.mensaje.trim()) lines.push(`• Comentario: ${data.mensaje.trim()}`);

  window.open(waLink(lines.join('\n')), '_blank', 'noopener');
  note.textContent = '¡Listo! Envía el mensaje en WhatsApp y te confirmo la hora.';
});
form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('is-invalid'));

/* ---------- Año ---------- */
$('#year').textContent = new Date().getFullYear();
