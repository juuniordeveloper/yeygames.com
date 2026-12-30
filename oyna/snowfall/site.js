// Oyunu saran siteye haber verir
window.yeyHaber = (yey) => { if (parent !== window) parent.postMessage({ yey }, location.origin); };
addEventListener('flutter-first-frame', () => window.yeyHaber('hazir'));
