// Olvidé mi contraseña (restablecer.html) y botón "Abrir Stikka" (abrir.html).
// El enlace del correo trae el código después de "#t=": nunca llega a ningún servidor por la URL,
// y lo quitamos de la barra de direcciones en cuanto se abre la página.
(() => {
  const API = 'https://stikka-api-4fqgvca2p3yy6.azurewebsites.net/api';
  const isAndroid = /Android/i.test(navigator.userAgent);

  // "Abrir Stikka" solo funciona en Android (abre la app o, si no está, la página de Stikka).
  document.querySelectorAll('[data-open-app]').forEach((a) => {
    if (!isAndroid) { a.hidden = true; const d = document.querySelector('[data-desktop]'); if (d) d.hidden = false; }
  });

  const ask = document.getElementById('ask');
  if (!ask) return;
  const steps = ['ask', 'sent', 'new', 'done'].map((id) => document.getElementById(id));
  const go = (id) => { steps.forEach((s) => { s.hidden = s.id !== id; }); window.scrollTo(0, 0); const h = document.getElementById(id).querySelector('h1'); if (h) { h.tabIndex = -1; h.focus(); } };
  const say = (form, text, ok) => { const m = form.querySelector('.msg'); m.hidden = !text; m.className = 'msg ' + (ok ? 'ok' : 'err'); m.textContent = text || ''; };
  const setEmail = (e) => document.querySelectorAll('[data-email]').forEach((n) => { n.textContent = e; });
  const post = (path, body) => fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const errText = async (res, fallback) => {
    const data = await res.json().catch(() => ({}));
    return data.message || (res.status === 429 ? 'Demasiados intentos. Espera unos minutos.' : fallback);
  };

  const expired = () => {
    ask.querySelector('[data-expired]').hidden = false;
    ask.querySelector('[data-title]').textContent = 'Este enlace ya no sirve';
    ask.querySelector('[data-text]').textContent = 'Los enlaces duran 1 hora y solo se usan una vez. Pide otro y te llega en un momento.';
    const ic = ask.querySelector('.auth-ic');
    ic.className = 'stk-ic stk-m auth-ic';
    ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
    go('ask');
  };

  // 1) Pedir el enlace
  const askForm = document.getElementById('ask-form');
  askForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = askForm.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say(askForm, 'Escribe un correo válido.');
    const btn = askForm.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Mandando…'; say(askForm, '');
    try {
      const res = await post('/auth/password/forgot', { email });
      if (res.ok) { setEmail(email); go('sent'); return; }
      say(askForm, await errText(res, 'No pudimos mandar el correo. Intenta de nuevo.'));
    } catch { say(askForm, 'Sin conexión. Revisa tu internet e intenta de nuevo.'); }
    btn.disabled = false; btn.textContent = 'Mandar enlace';
  });

  // 2) Llegaste desde el correo
  const m = /[#&]t=([A-Za-z0-9_.-]+)/.exec(location.hash);
  const token = m ? m[1] : '';
  if (token) history.replaceState(null, '', location.pathname);
  const newForm = document.getElementById('new-form');
  const pw1 = document.getElementById('pw1'), pw2 = document.getElementById('pw2');

  if (token) {
    ask.hidden = true;
    post('/auth/password/check', { token })
      .then(async (res) => {
        if (res.ok) { setEmail((await res.json()).email); go('new'); pw1.focus(); return; }
        if (res.status === 410 || res.status === 400) return expired();
        go('ask'); say(askForm, await errText(res, 'Algo salió mal. Intenta de nuevo.'));
      })
      .catch(() => { go('ask'); say(askForm, 'Sin conexión. Revisa tu internet y vuelve a abrir el enlace del correo.'); });
  }

  // Reglas de la contraseña (las mismas que en la app)
  const rules = { len: (p) => p.length >= 8, mix: (p) => /[A-Za-z]/.test(p) && /\d/.test(p) };
  const paint = () => newForm.querySelectorAll('[data-rule]').forEach((li) => li.classList.toggle('ok', rules[li.dataset.rule](pw1.value)));
  pw1.addEventListener('input', paint);
  const eye = newForm.querySelector('.pw-toggle');
  eye.addEventListener('click', () => {
    const show = pw1.type === 'password';
    pw1.type = pw2.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
    pw1.focus();
  });

  newForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = pw1.value;
    if (!rules.len(password)) return say(newForm, 'Tu contraseña necesita al menos 8 caracteres.');
    if (!rules.mix(password)) return say(newForm, 'Usa letras y números en tu contraseña.');
    if (password !== pw2.value) return say(newForm, 'Las dos contraseñas no son iguales.');
    const btn = newForm.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Guardando…'; say(newForm, '');
    try {
      const res = await post('/auth/password/reset', { token, password });
      if (res.ok) { newForm.reset(); go('done'); return; }
      if (res.status === 410) return expired();
      say(newForm, await errText(res, 'No pudimos guardar tu contraseña. Intenta de nuevo.'));
    } catch { say(newForm, 'Sin conexión. Revisa tu internet e intenta de nuevo.'); }
    btn.disabled = false; btn.textContent = 'Guardar contraseña';
  });
})();
