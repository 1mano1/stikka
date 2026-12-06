// Tema claro/oscuro de la dirección "A · Neón nocturno". Claro por defecto; se recuerda la elección.
(() => {
  const KEY = 'stikka-theme';
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* modo privado */ }
  const q = new URLSearchParams(location.search).get('tema'); // ?tema=claro|oscuro para compartir
  if (q === 'claro' || q === 'oscuro') saved = q === 'claro' ? 'light' : 'dark';
  root.dataset.theme = saved === 'light' || saved === 'dark' ? saved : 'light';

  const sync = () => {
    document.querySelectorAll('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === root.dataset.theme)));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = root.dataset.theme === 'dark' ? '#0B0A10' : '#F7F5FF';
  };

  document.addEventListener('DOMContentLoaded', () => {
    sync();
    document.querySelectorAll('[data-theme-set]').forEach((b) => b.addEventListener('click', () => {
      root.dataset.theme = b.dataset.themeSet;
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
