// Optional on-screen frame-rate readout for play-testing speed on real machines.
// Add ?fps to the game's address to show it; it also says whether smooth drawing is on,
// so ?fps and ?fps&smoothDraw=off can be compared side by side.
export const isJourneyFpsMeterRequested = () => {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location?.search || '').has('fps');
  } catch {
    return false;
  }
};

export function createJourneyFpsMeter({ smoothDrawingEnabled = true, sampleMs = 1000 } = {}) {
  if (!isJourneyFpsMeterRequested() || typeof document === 'undefined') {
    return { tick: () => {}, dispose: () => {} };
  }
  const label = document.createElement('div');
  label.setAttribute('data-journey-fps-meter', 'true');
  Object.assign(label.style, {
    position: 'fixed',
    top: '8px',
    left: '8px',
    zIndex: '99999',
    padding: '4px 8px',
    font: '600 13px/1.3 system-ui, sans-serif',
    color: '#fff3d6',
    background: 'rgba(20, 10, 0, 0.72)',
    borderRadius: '6px',
    pointerEvents: 'none',
    whiteSpace: 'pre',
  });
  const housesValue = new URLSearchParams(window.location?.search || '').get('houses');
  const housesHidden = housesValue === 'off' || housesValue === '0';
  const modeLine = `Smooth drawing: ${smoothDrawingEnabled ? 'on' : 'off'}${housesHidden ? '\nHouses behind the Sphinx: hidden' : ''}`;
  label.textContent = `FPS: measuring...\n${modeLine}`;
  document.body.appendChild(label);

  let windowStart = null;
  let frames = 0;
  let slowest = 0;
  let previous = null;
  return {
    tick(t) {
      if (windowStart === null) windowStart = t;
      if (previous !== null) slowest = Math.max(slowest, t - previous);
      previous = t;
      frames += 1;
      const elapsed = t - windowStart;
      if (elapsed >= sampleMs) {
        const fps = (frames * 1000) / elapsed;
        label.textContent = `FPS: ${fps.toFixed(0)} (slowest frame ${slowest.toFixed(0)} ms)\n${modeLine}`;
        windowStart = t;
        frames = 0;
        slowest = 0;
      }
    },
    dispose() {
      label.remove();
    },
  };
}
