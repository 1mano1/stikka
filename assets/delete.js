// Formulario web de eliminación de cuenta → POST {API}/account/delete
(() => {
  const API = 'https://stikka-api-4fqgvca2p3yy6.azurewebsites.net/api';
  const form = document.getElementById('del');
  const msg = document.getElementById('msg');
  const show = (text, ok) => { msg.className = 'msg ' + (ok ? 'ok' : 'err'); msg.textContent = text; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirm = form.confirm.value.trim();
    if (!email || !password) return show('Escribe tu correo y tu contraseña.');
    if (confirm !== 'ELIMINAR') return show('Escribe ELIMINAR, en mayúsculas, para confirmar.');
    const btn = form.querySelector('button');
    btn.disabled = true; btn.textContent = 'Eliminando…';
    try {
      const res = await fetch(API + '/account/delete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, confirm }),
      });
      if (res.ok) {
        form.reset();
        show('Listo. Tu cuenta y tus datos se eliminaron para siempre.', true);
        btn.textContent = 'Cuenta eliminada';
        return;
      }
      const data = await res.json().catch(() => ({}));
      show(data.message || (res.status === 429 ? 'Demasiados intentos. Espera unos minutos.' : 'No pudimos eliminar la cuenta. Revisa tus datos.'));
    } catch {
      show('Sin conexión con el servidor. Intenta de nuevo en un momento.');
    }
    btn.disabled = false; btn.textContent = 'Eliminar mi cuenta para siempre';
  });
})();
