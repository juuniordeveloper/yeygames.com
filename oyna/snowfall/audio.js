{
  const Context = window.AudioContext ?? window.webkitAudioContext;
  const context = Context ? new Context() : null, clips = new Map(), loops = new Map();
  const wake = () => { if (context?.state !== 'running') context?.resume().catch(() => {}); };
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(type, wake, true);
  const start = (key, volume, loop) => {
    if (!context || !clips.has(key)) return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = clips.get(key);
    source.loop = loop;
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    source.start();
    return { source, gain };
  };
  window.cigAudio = {
    async load(key, bytes) {
      if (context) clips.set(key, await context.decodeAudioData(bytes.slice().buffer));
    },
    play(key, volume) {
      if (context?.state === 'running') start(key, volume, false);
    },
    loop(key, volume) {
      if (!loops.has(key)) loops.set(key, start(key, volume, true));
      loops.get(key)?.gain.gain.setTargetAtTime(volume, context.currentTime, 0.05);
    },
    silence() {
      for (const loop of loops.values()) loop?.source.stop();
      loops.clear();
    },
    haptic(level) {
      navigator.vibrate?.([12, 24, 90][level] ?? 24);
    },
  };
  document.addEventListener('visibilitychange', () => (document.hidden ? context?.suspend() : wake()));
}
