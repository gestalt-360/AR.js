import { ARButton } from 'three/examples/jsm/webxr/ARButton.js';
import { ARProvider } from './ARProvider.js';
import { SceneManager } from '../../core/SceneManager.js';
import { loadModelIntoScene } from '../../core/loadModelIntoScene.js';
import { HitTestController } from '../HitTestController.js';
import { createAROverlay } from '../arOverlay.js';
import { MODEL_URL } from '../../config.js';

// Provider da Etapa 2 (WebXR Hit-Test), agora encapsulado atrás do
// contrato ARProvider para o ARManager poder escolhê-lo automaticamente.
// A lógica interna não mudou: continua o mesmo SceneManager + ARButton +
// HitTestController + overlay de DOM Overlay de antes.
export class WebXRHitTestProvider extends ARProvider {
  constructor() {
    super('webxr-hit-test');
  }

  async mount(container) {
    const loadingEl = document.getElementById('loading');
    this.sceneManager = new SceneManager(container);

    loadModelIntoScene(this.sceneManager, MODEL_URL, loadingEl);

    this.arOverlay = createAROverlay();

    this.hitTestController = new HitTestController({
      renderer: this.sceneManager.renderer,
      scene: this.sceneManager.scene,
      placementRoot: this.sceneManager.placementRoot,
      onPlace: () => {
        this.arOverlay.hint.textContent = 'Modelo posicionado. Toque para mover.';
      },
    });

    this._onExitClick = () => {
      this.sceneManager.renderer.xr.getSession()?.end();
    };
    this.arOverlay.exitButton.addEventListener('click', this._onExitClick);

    this._onSessionStart = () => {
      this.sceneManager.setARMode(true);
      this.hitTestController.onSessionStart();
      this.arOverlay.hint.textContent =
        'Aponte para uma superfície e toque na tela para posicionar o modelo';
      this.arOverlay.root.style.display = 'block';
    };
    this._onSessionEnd = () => {
      this.sceneManager.setARMode(false);
      this.hitTestController.onSessionEnd();
      this.arOverlay.root.style.display = 'none';
    };

    this.sceneManager.renderer.xr.addEventListener(
      'sessionstart',
      this._onSessionStart,
    );
    this.sceneManager.renderer.xr.addEventListener(
      'sessionend',
      this._onSessionEnd,
    );

    this.arButton = ARButton.createButton(this.sceneManager.renderer, {
      requiredFeatures: ['hit-test'],
      optionalFeatures: ['dom-overlay'],
      domOverlay: { root: this.arOverlay.root },
    });
    document.body.appendChild(this.arButton);

    this.sceneManager.start((frame) => this.hitTestController.update(frame));
  }

  unmount() {
    this.sceneManager?.renderer.xr.removeEventListener(
      'sessionstart',
      this._onSessionStart,
    );
    this.sceneManager?.renderer.xr.removeEventListener(
      'sessionend',
      this._onSessionEnd,
    );
    this.arOverlay?.exitButton.removeEventListener('click', this._onExitClick);
    this.arButton?.remove();
    this.arOverlay?.root.remove();
    this.sceneManager?.dispose();
    this.sceneManager = null;
  }
}
