// UI mínima exibida por cima do feed da câmera durante a sessão AR (WebXR
// DOM Overlay). Só elementos dentro deste `root` ficam visíveis durante a
// sessão imersiva — por isso o botão de sair também mora aqui, em vez de
// depender do X padrão que o ARButton criaria sozinho.
export function createAROverlay() {
  const root = document.createElement('div');
  root.id = 'ar-overlay';
  root.style.display = 'none';
  root.style.position = 'fixed';
  root.style.inset = '0';
  root.style.pointerEvents = 'none';
  root.style.fontFamily = 'system-ui, sans-serif';
  root.style.color = '#fff';
  root.style.zIndex = '20';

  const hint = document.createElement('div');
  hint.textContent =
    'Aponte para uma superfície e toque na tela para posicionar o modelo';
  hint.style.position = 'absolute';
  hint.style.bottom = '32px';
  hint.style.left = '50%';
  hint.style.transform = 'translateX(-50%)';
  hint.style.padding = '10px 16px';
  hint.style.background = 'rgba(0, 0, 0, 0.55)';
  hint.style.borderRadius = '8px';
  hint.style.fontSize = '14px';
  hint.style.textAlign = 'center';
  hint.style.maxWidth = '80vw';
  root.appendChild(hint);

  const exitButton = document.createElement('button');
  exitButton.type = 'button';
  exitButton.textContent = '✕';
  exitButton.style.position = 'absolute';
  exitButton.style.top = '20px';
  exitButton.style.right = '20px';
  exitButton.style.width = '38px';
  exitButton.style.height = '38px';
  exitButton.style.borderRadius = '50%';
  exitButton.style.border = 'none';
  exitButton.style.background = 'rgba(0, 0, 0, 0.55)';
  exitButton.style.color = '#fff';
  exitButton.style.fontSize = '18px';
  exitButton.style.lineHeight = '38px';
  exitButton.style.textAlign = 'center';
  exitButton.style.pointerEvents = 'auto';
  exitButton.style.cursor = 'pointer';
  root.appendChild(exitButton);

  document.body.appendChild(root);

  return { root, hint, exitButton };
}
