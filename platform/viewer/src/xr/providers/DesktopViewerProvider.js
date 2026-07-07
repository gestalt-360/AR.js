import { ARProvider } from './ARProvider.js';
import { SceneManager } from '../../core/SceneManager.js';
import { loadModelIntoScene } from '../../core/loadModelIntoScene.js';
import { MODEL_URL } from '../../config.js';

// Fallback final da Etapa 3: nenhuma câmera/AR envolvida, só o visualizador
// 3D livre (OrbitControls) que já existia desde a Etapa 1. Escolhido pelo
// ARManager quando o dispositivo não tem WebXR e também não expõe
// getUserMedia (navegador sem câmera, ou API bloqueada).
export class DesktopViewerProvider extends ARProvider {
  constructor() {
    super('desktop');
  }

  async mount(container) {
    const loadingEl = document.getElementById('loading');
    this.sceneManager = new SceneManager(container);

    loadModelIntoScene(this.sceneManager, MODEL_URL, loadingEl);
    this.sceneManager.start();
  }

  unmount() {
    this.sceneManager?.dispose();
    this.sceneManager = null;
  }
}
