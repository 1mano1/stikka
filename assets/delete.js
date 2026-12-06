// Formulario web de eliminación de cuenta → POST {API}/account/delete
// Incluye mostrar/ocultar contraseña y la verificación anti-bots de Cloudflare Turnstile.
(() => {
  const API = 'https://stikka-api-4fqgvca2p3yy6.azurewebsites.net/api';
  const form = document.getElementById('del');
  const msg = document.getElementById('msg');
  const btn = form.querySelector('button[type="submit"]');
  const show = (text, ok) => { msg.className = 'msg ' + (ok ? 'ok' : 'err'); msg.textContent = text; };

  // Mostrar / ocultar contraseña
  const pw = document.getElementById('pw');
  const eye = form.querySelector('.pw-toggle');
  eye.addEventListener('click', () => {
    const visible = pw.type === 'password';
    pw.type = visible ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(visible));
    eye.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
    pw.focus();
  });

  const hasCaptcha = !!form.querySelector('.cf-turnstile');
  const captchaToken = () => (form.querySelector('[name="cf-turnstile-response"]') || {}).value || '';
  const resetCaptcha = () => { if (hasCaptcha && window.turnstile) window.turnstile.reset(); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = pw.value;
    const confirm = form.confirm.value.trim();
    if (!email || !password) return show('Escribe tu correo y tu contraseña.');
    if (confirm !== 'ELIMINAR') return show('Escribe ELIMINAR, en mayúsculas, para confirmar.');
    const turnstileToken = captchaToken();
    if (hasCaptcha && !turnstileToken) return show('Completa la verificación de seguridad.');
    btn.disabled = true; btn.textContent = 'Eliminando…';
    try {
      const res = await fetch(API + '/account/delete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, confirm, turnstileToken }),
      });
      if (res.ok) {
        form.reset(); pw.type = 'password';
        show('Listo. Tu cuenta y tus datos se eliminaron para siempre.', true);
        btn.textContent = 'Cuenta eliminada';
        return;
      }
      const data = await res.json().catch(() => ({}));
      show(data.message || (res.status === 429 ? 'Demasiados intentos. Espera unos minutos.' : 'No pudimos eliminar la cuenta. Revisa tus datos.'));
    } catch {
      show('Sin conexión con el servidor. Intenta de nuevo en un momento.');
    }
    resetCaptcha(); // cada token sirve una sola vez
    btn.disabled = false; btn.textContent = 'Eliminar mi cuenta para siempre';
  });
})();
