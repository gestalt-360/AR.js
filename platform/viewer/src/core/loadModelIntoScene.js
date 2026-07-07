import { ModelLoader } from './ModelLoader.js';
import { normalizeModel } from './normalizeModel.js';
import { TARGET_MODEL_SIZE } from '../config.js';

const modelLoader = new ModelLoader();

// Carrega, normaliza e adiciona um GLB ao placementRoot de uma
// SceneManager, atualizando (opcionalmente) um elemento de loading da
// página. Extraído para módulo próprio porque tanto o DesktopViewerProvider
// quanto o WebXRHitTestProvider fazem exatamente isso — só muda o que
// acontece com o placementRoot depois (fica parado, ou é reposicionado
// pelo hit-test).
export function loadModelIntoScene(sceneManager, modelUrl, loadingEl) {
  return modelLoader
    .load(modelUrl, {
      onProgress: (event) => {
        if (loadingEl && event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          loadingEl.textContent = `Carregando modelo... ${percent}%`;
        }
      },
    })
    .then((model) => {
      normalizeModel(model, TARGET_MODEL_SIZE);
      sceneManager.placementRoot.add(model);
      if (loadingEl) loadingEl.style.display = 'none';
    })
    .catch((error) => {
      console.error('Falha ao carregar o modelo GLB:', error);
      if (loadingEl) {
        loadingEl.textContent = 'Erro ao carregar o modelo. Veja o console.';
      }
    });
}
