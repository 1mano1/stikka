// Confirmar correo (verificar.html). El código llega después de "#t=" y se quita de la barra en cuanto abre.
(() => {
  const API = 'https://stikka-api-4fqgvca2p3yy6.azurewebsites.net/api';
  const steps = ['wait', 'done', 'dead'].map((id) => document.getElementById(id));
  const go = (id) => steps.forEach((s) => { s.hidden = s.id !== id; });
  const m = /[#&]t=([A-Za-z0-9_.-]+)/.exec(location.hash);
  const token = m ? m[1] : '';
  if (token) history.replaceState(null, '', location.pathname);
  if (!token) return go('dead');
  fetch(API + '/auth/email/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
    .then(async (res) => {
      if (!res.ok) return go('dead');
      const data = await res.json().catch(() => ({}));
      document.querySelectorAll('[data-email]').forEach((n) => { n.textContent = data.email || 'tu correo'; });
      go('done');
    })
    .catch(() => {
      go('dead');
      document.querySelector('#dead [data-text]').textContent = 'Sin conexión. Revisa tu internet y vuelve a abrir el enlace del correo.';
    });
})();
