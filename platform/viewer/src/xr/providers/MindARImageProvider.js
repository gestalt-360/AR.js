import { MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js';
import { ARProvider } from './ARProvider.js';
import { ModelLoader } from '../../core/ModelLoader.js';
import { normalizeModel } from '../../core/normalizeModel.js';
import { createMindARHint } from '../mindArHint.js';
import { MODEL_URL, MIND_TARGET_URL, TARGET_MODEL_SIZE } from '../../config.js';

// Fallback de rastreamento de imagem via MindAR (https://github.com/hiukim/mind-ar-js).
// Escolhido pelo ARManager quando o navegador NÃO suporta WebXR
// immersive-ar — hoje isso cobre todo iPhone/iOS Safari e Android fora do
// Chrome/ARCore — mas tem câmera disponível.
//
// Diferença de arquitetura em relação ao WebXRHitTestProvider: o MindAR
// não usa nosso SceneManager. Ele cria sua própria cena/câmera/renderer
// internamente (MindARThree), já acopladas ao <video> da câmera e ao
// pipeline de tracking. Por isso este provider não reaproveita
// SceneManager — mas reaproveita ModelLoader e normalizeModel, e segue o
// mesmo padrão conceitual de "grupo que a tecnologia de AR reposiciona
// sozinha": aqui é `anchor.group` no lugar do `placementRoot`.
//
// Ancoragem por IMAGEM (não por superfície): o MindAR reconhece uma
// imagem de referência específica, pré-compilada num arquivo .mind (ver
// MIND_TARGET_URL em config.js). Quando o upload de imagem de referência
// existir, a única mudança necessária aqui é MIND_TARGET_URL passar a vir
// dos metadados da experiência em vez de um caminho estático — o restante
// do provider não muda.
export class MindARImageProvider extends ARProvider {
  constructor() {
    super('mindar-image');
    this.modelLoader = new ModelLoader();
  }

  async mount(container) {
    const loadingEl = document.getElementById('loading');
    if (loadingEl) loadingEl.textContent = 'Iniciando rastreamento de imagem...';

    this.hintEl = createMindARHint(
      'Aponte a câmera para a imagem de referência',
    );

    this.mindarThree = new MindARThree({
      container,
      imageTargetSrc: MIND_TARGET_URL,
      maxTrack: 1,
      uiScanning: 'yes',
      uiLoading: 'no', // já temos o #loading da página fazendo esse papel
      uiError: 'yes',
    });

    const { renderer, scene, camera } = this.mindarThree;

    const anchor = this.mindarThree.addAnchor(0);
    this.anchorGroup = anchor.group;

    anchor.onTargetFound = () => {
      this.hintEl.textContent = 'Imagem reconhecida.';
    };
    anchor.onTargetLost = () => {
      this.hintEl.textContent = 'Aponte a câmera para a imagem de referência';
    };

    try {
      const model = await this.modelLoader.load(MODEL_URL);
      normalizeModel(model, TARGET_MODEL_SIZE);
      this.anchorGroup.add(model);
    } catch (error) {
      console.error('Falha ao carregar o modelo GLB para o MindAR:', error);
    }

    if (loadingEl) loadingEl.style.display = 'none';

    await this.mindarThree.start();
    renderer.setAnimationLoop(() => {
      renderer.render(scene, camera);
    });
  }

  unmount() {
    this.mindarThree?.renderer.setAnimationLoop(null);
    this.mindarThree?.stop();
    this.hintEl?.remove();
    this.mindarThree = null;
  }
}
