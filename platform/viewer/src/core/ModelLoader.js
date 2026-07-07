import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Encapsula o carregamento de GLB. Hoje recebe uma URL estática; na etapa
// de upload, a URL virá do backend, mas a interface (load -> Promise<Object3D>)
// não muda.
export class ModelLoader {
  constructor() {
    this.loader = new GLTFLoader();
  }

  load(url, { onProgress } = {}) {
    return new Promise((resolve, reject) => {
      this.loader.load(
        url,
        (gltf) => resolve(gltf.scene),
        onProgress,
        (error) => reject(error),
      );
    });
  }
}
