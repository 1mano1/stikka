// Stickers con sonido: suenan solo cuando los tocas y una sola vez (nunca solos ni en bucle).
(() => {
  let stopCurrent = null;
  document.querySelectorAll('.snd-card').forEach((card) => {
    const audio = new Audio(card.dataset.src);
    audio.preload = 'none';
    audio.loop = false;
    const label = card.getAttribute('aria-label');
    const setPlaying = (on) => {
      card.setAttribute('aria-pressed', String(on));
      card.setAttribute('aria-label', on ? 'Detener sonido' : label);
    };
    const stop = () => { audio.pause(); audio.currentTime = 0; setPlaying(false); };
    audio.addEventListener('ended', () => { setPlaying(false); if (stopCurrent === stop) stopCurrent = null; });
    card.addEventListener('click', () => {
      if (card.getAttribute('aria-pressed') === 'true') { stop(); stopCurrent = null; return; }
      if (stopCurrent) stopCurrent();
      stopCurrent = stop;
      audio.currentTime = 0;
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && stopCurrent) { stopCurrent(); stopCurrent = null; } });
})();
