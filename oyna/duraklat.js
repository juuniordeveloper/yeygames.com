// Telefonun içindeki oyuna site tarafından eklenir (bkz. build.mjs). Oyun tek başına açıldıysa hiçbir şey yapmaz.
// - 'dur' / 'devam': ekrandan çıkan oyunun çizimi ve sesi durur
// - ilk dokunuşa kadar ses çıkmaz
// - fare tekerleği oyuna değil sayfaya gider
(() => {
  if (parent === window) return;
  let duruyor = false, dokundu = false, no = 0;
  const bekleyen = new Map(), sesler = new Set(), iste = window.requestAnimationFrame.bind(window), iptal = window.cancelAnimationFrame.bind(window);
  const EK = 1e9; // beklerken verilen numaralar tarayıcınınkilerle karışmasın

  window.requestAnimationFrame = (f) => { if (!duruyor) return iste(f); no += 1; bekleyen.set(EK + no, f); return EK + no; };
  window.cancelAnimationFrame = (k) => { if (!bekleyen.delete(k)) iptal(k); };

  const Ham = window.AudioContext || window.webkitAudioContext, acilabilir = () => dokundu && !duruyor;
  if (Ham) {
    const ac = Ham.prototype.resume, kapat = Ham.prototype.suspend;
    Ham.prototype.resume = function resume() { return acilabilir() ? ac.call(this) : Promise.resolve(); };
    window.AudioContext = window.webkitAudioContext = class extends Ham {
      constructor(...a) { super(...a); sesler.add(this); if (!acilabilir()) kapat.call(this); }
    };
  }
  const sesAyarla = () => sesler.forEach((s) => { if (s.state !== 'closed') (acilabilir() ? s.resume() : s.suspend()).catch(() => {}); });
  const dokun = () => { if (dokundu) return; dokundu = true; sesAyarla(); };
  for (const olay of ['pointerdown', 'keydown', 'touchend']) addEventListener(olay, dokun, { capture: true, passive: true });

  addEventListener('message', ({ origin, source, data }) => {
    if (origin !== location.origin || source !== parent || !['dur', 'devam'].includes(data?.yey)) return;
    duruyor = data.yey === 'dur';
    sesAyarla();
    if (duruyor) return;
    const liste = [...bekleyen.values()];
    bekleyen.clear();
    liste.forEach((f) => iste(f));
  });

  addEventListener('wheel', (o) => o.stopImmediatePropagation(), { capture: true, passive: true });
  const stil = document.createElement('style');
  stil.textContent = 'html,body{overscroll-behavior:auto!important}';
  document.head.append(stil);
})();
