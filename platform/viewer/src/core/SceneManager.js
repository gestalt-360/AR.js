import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Infraestrutura Three.js do viewer: cena, câmera, renderer e um ambiente
// de teste (grid + luzes) para validar modelos fora de um dispositivo AR.
//
// Duas decisões da Etapa 1 prepararam o WebXR Hit-Test da Etapa 2:
//   - `renderer.xr.enabled = true` e `renderer.setAnimationLoop(...)`: é o
//     que o WebXR exige para rodar o loop de renderização dentro de uma
//     sessão imersiva.
//   - `placementRoot`: grupo único onde os modelos são colocados. O
//     hit-test apenas reposiciona este grupo (move para o ponto do plano
//     detectado) em vez de mexer na árvore da cena.
export class SceneManager {
  constructor(container) {
    this.container = container;

    this.scene = new THREE.Scene();
    this._defaultBackground = new THREE.Color(0x202025);
    this.scene.background = this._defaultBackground;

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.01,
      100,
    );
    this.camera.position.set(0, 1.6, 3);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.xr.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.placementRoot = new THREE.Group();
    this.scene.add(this.placementRoot);

    this._setupLights();
    this._setupTestEnvironment();

    // Só para testar em desktop/sem device AR. `setARMode()` desliga isto
    // quando uma sessão WebXR está ativa, pois a pose da câmera passa a
    // vir do dispositivo.
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.5, 0);
    this.controls.enableDamping = true;

    this._resizeHandler = () => this._onResize();
    window.addEventListener('resize', this._resizeHandler);
  }

  _setupLights() {
    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
    this.scene.add(hemisphereLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(3, 5, 2);
    this.scene.add(directionalLight);
  }

  _setupTestEnvironment() {
    this.grid = new THREE.GridHelper(10, 20, 0x666666, 0x333333);
    this.scene.add(this.grid);
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // Alterna entre o ambiente de teste (grid + fundo sólido, câmera livre
  // via OrbitControls) e o modo AR (fundo transparente para o feed da
  // câmera aparecer atrás da cena, grid escondido, OrbitControls
  // desligado porque a pose da câmera passa a vir do dispositivo).
  setARMode(active) {
    this.scene.background = active ? null : this._defaultBackground;
    this.grid.visible = !active;
    this.controls.enabled = !active;
  }

  start(onFrame) {
    this.renderer.setAnimationLoop((timestamp, frame) => {
      if (!this.renderer.xr.isPresenting) {
        this.controls.update();
      }
      if (onFrame) onFrame(frame);
      this.renderer.render(this.scene, this.camera);
    });
  }

  // Para o loop de renderização e libera o canvas/listeners. Usado pelos
  // providers (ver src/xr/providers/) ao trocar de tecnologia AR — hoje o
  // ARManager só monta um provider por carregamento de página, mas manter
  // isto simétrico ao mount() evita vazamentos se isso mudar no futuro.
  dispose() {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this._resizeHandler);
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
