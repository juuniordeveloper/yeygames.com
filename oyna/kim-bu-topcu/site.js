// Oyunu saran siteye haber verir
window.yeyHaber = (yey, bolum) => { if (parent !== window) parent.postMessage({ yey, bolum }, location.origin); };
addEventListener('flutter-first-frame', () => window.yeyHaber('hazir'));
