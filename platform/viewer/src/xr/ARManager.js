import { isWebXRHitTestSupported, isCameraAvailable } from './capabilities.js';

// Único ponto de decisão de qual tecnologia usar. Ordem de preferência:
//
//   1. WebXR Hit-Test  — ancora em qualquer superfície real (chão, mesa).
//      Hoje só Chrome/Android com ARCore.
//   2. MindAR Image Tracking — ancora numa imagem de referência específica.
//      Funciona em qualquer navegador com câmera, inclusive iPhone/iOS
//      Safari (que não tem WebXR) e Android fora do Chrome.
//   3. Visualizador desktop — sem câmera, só o modelo 3D livre.
//
// Suporta override manual via query string (?ar=webxr|mindar|desktop),
// usado para testar cada provider sem depender do navegador/dispositivo
// atual realmente ter aquela capacidade — foi assim que o caminho do
// MindAR foi exercitado sem iPhone físico disponível.
//
// Os providers são importados dinamicamente (import() em vez de import no
// topo do arquivo): o MindAR sozinho embute TensorFlow.js e passa de
// 2.5MB minificado. Um usuário em WebXR ou no visualizador desktop nunca
// deveria baixar esse peso — só quem efetivamente entra no caminho MindAR
// carrega o chunk dele.
export class ARManager {
  static async selectProvider() {
    const override = new URLSearchParams(window.location.search).get('ar');

    if (override === 'webxr') return ARManager._loadWebXR();
    if (override === 'mindar') return ARManager._loadMindAR();
    if (override === 'desktop') return ARManager._loadDesktop();

    if (await isWebXRHitTestSupported()) return ARManager._loadWebXR();
    if (isCameraAvailable()) return ARManager._loadMindAR();
    return ARManager._loadDesktop();
  }

  static async _loadWebXR() {
    const { WebXRHitTestProvider } = await import(
      './providers/WebXRHitTestProvider.js'
    );
    return new WebXRHitTestProvider();
  }

  static async _loadMindAR() {
    const { MindARImageProvider } = await import(
      './providers/MindARImageProvider.js'
    );
    return new MindARImageProvider();
  }

  static async _loadDesktop() {
    const { DesktopViewerProvider } = await import(
      './providers/DesktopViewerProvider.js'
    );
    return new DesktopViewerProvider();
  }
}
