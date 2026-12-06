// Tema claro/oscuro de la dirección "A · Neón nocturno". Sigue el tema del sistema hasta que la persona elija uno; esa elección se recuerda.
(() => {
  const KEY = 'stikka-theme';
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* modo privado */ }
  const q = new URLSearchParams(location.search).get('tema'); // ?tema=claro|oscuro para compartir
  if (q === 'claro' || q === 'oscuro') saved = q === 'claro' ? 'light' : 'dark';
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const system = () => (mq && mq.matches ? 'dark' : 'light');
  const chosen = saved === 'light' || saved === 'dark';
  root.dataset.theme = chosen ? saved : system();

  const sync = () => {
    document.querySelectorAll('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === root.dataset.theme)));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = root.dataset.theme === 'dark' ? '#0B0A10' : '#F7F5FF';
  };

  if (mq && !chosen) {
    const follow = () => { if (!root.dataset.picked) { root.dataset.theme = system(); sync(); } };
    mq.addEventListener ? mq.addEventListener('change', follow) : mq.addListener(follow);
  }

  document.addEventListener('DOMContentLoaded', () => {
    sync();
    document.querySelectorAll('[data-theme-set]').forEach((b) => b.addEventListener('click', () => {
      root.dataset.theme = b.dataset.themeSet;
      root.dataset.picked = '1';
      try { localStorage.setItem(KEY, root.dataset.theme); } catch { /* sin almacenamiento */ }
      sync();
    }));
    // Menú móvil
    const btn = document.querySelector('.menu-btn');
    const nav = document.getElementById('menu');
    if (btn && nav) btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
  });
})();
