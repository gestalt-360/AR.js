import { ARManager } from './xr/ARManager.js';

const container = document.getElementById('app');
const loadingEl = document.getElementById('loading');

ARManager.selectProvider()
  .then((provider) => {
    console.info(`[ARManager] tecnologia selecionada: ${provider.name}`);
    return provider.mount(container);
  })
  .catch((error) => {
    // Cobre principalmente o MindAR: câmera ausente ou permissão negada
    // só falha em tempo de execução, dentro de mount().
    console.error('Falha ao iniciar a experiência AR:', error);
    if (loadingEl) {
      loadingEl.style.display = 'flex';
      loadingEl.textContent =
        'Não foi possível iniciar a experiência. Veja o console.';
    }
  });
