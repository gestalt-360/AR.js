// Dica de texto exibida sobre o feed de câmera do MindAR. Mais simples que
// arOverlay.js (WebXR) porque não existe a restrição de DOM Overlay da
// WebXR spec aqui — é uma div fixa comum, sem precisar entrar em nenhum
// container especial da sessão.
export function createMindARHint(text) {
  const el = document.createElement('div');
  el.id = 'mindar-hint';
  el.textContent = text;
  Object.assign(el.style, {
    position: 'fixed',
    bottom: '32px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '10px 16px',
    background: 'rgba(0, 0, 0, 0.55)',
    color: '#fff',
    borderRadius: '8px',
    fontSize: '14px',
    fontFamily: 'system-ui, sans-serif',
    textAlign: 'center',
    maxWidth: '80vw',
    zIndex: '20',
    pointerEvents: 'none',
  });
  document.body.appendChild(el);
  return el;
}
