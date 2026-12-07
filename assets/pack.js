// Página de un paquete compartido (paquete.html?id=u_… o ?c=slug). Muestra los stickers y abre la app.
(() => {
  const API = 'https://stikka-api-4fqgvca2p3yy6.azurewebsites.net/api';
  const q = new URLSearchParams(location.search);
  const id = (q.get('id') || q.get('c') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
  const box = document.getElementById('pack');
  const fail = document.getElementById('gone');
  const show = (el) => { box.hidden = el !== box; fail.hidden = el !== fail; };
  if (!id) return show(fail);
  const path = id.startsWith('u_') ? '/packs/public/' + id : '/catalog/' + id;
  fetch(API + path).then(async (res) => {
    if (!res.ok) return show(fail);
    const p = await res.json();
    document.title = p.name + ' · Stikka';
    box.querySelector('[data-name]').textContent = p.name;
    box.querySelector('[data-meta]').textContent = (p.community ? 'de @' + p.creator + ' · ' : '') + p.count + ' stickers';
    const grid = box.querySelector('[data-grid]');
    (p.stickers || p.preview.map((url) => ({ url }))).slice(0, 30).forEach((s) => {
      const img = document.createElement('img');
      img.src = s.url; img.alt = ''; img.loading = 'lazy'; img.width = 96; img.height = 96;
      grid.appendChild(img);
    });
    const open = box.querySelector('[data-open-pack]');
    open.href = open.href.replace('__PACK__', encodeURIComponent(id));
    if (!/Android/i.test(navigator.userAgent)) { open.hidden = true; box.querySelector('[data-desktop]').hidden = false; }
    show(box);
  }).catch(() => show(fail));
})();
