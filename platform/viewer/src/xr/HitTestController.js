import * as THREE from 'three';

const RETICLE_GEOMETRY = new THREE.RingGeometry(0.07, 0.09, 32).rotateX(
  -Math.PI / 2,
);
const RETICLE_MATERIAL = new THREE.MeshBasicMaterial({ color: 0x00e5ff });

// Detecção de superfície via WebXR Hit-Test API + posicionamento do
// modelo. Padrão oficial do three.js (mesma lógica do exemplo
// "webxr_ar_hittest"): a cada frame, dispara um raio a partir da câmera do
// dispositivo contra as superfícies reais detectadas pelo runtime AR
// (ARCore/ARKit por baixo do WebXR) e usa o resultado para posicionar um
// retículo. Um toque na tela mexe o `placementRoot` (o mesmo grupo já
// usado pelo viewer de desktop) para o ponto detectado.
export class HitTestController {
  constructor({ renderer, scene, placementRoot, onPlace }) {
    this.renderer = renderer;
    this.scene = scene;
    this.placementRoot = placementRoot;
    this.onPlace = onPlace;

    this.reticle = new THREE.Mesh(RETICLE_GEOMETRY, RETICLE_MATERIAL);
    this.reticle.matrixAutoUpdate = false;
    this.reticle.visible = false;
    this.scene.add(this.reticle);

    this.hitTestSource = null;
    this.hitTestSourceRequested = false;

    this._onSelect = this._onSelect.bind(this);
  }

  onSessionStart() {
    const session = this.renderer.xr.getSession();
    session.addEventListener('select', this._onSelect);

    this.hitTestSource = null;
    this.hitTestSourceRequested = false;
    this.reticle.visible = false;

    // Esconde o modelo até o usuário tocar num ponto detectado; evita
    // mostrá-lo "flutuando" na pose antiga (origem do viewer de desktop).
    this.placementRoot.visible = false;
  }

  onSessionEnd() {
    const session = this.renderer.xr.getSession();
    if (session) session.removeEventListener('select', this._onSelect);

    this.hitTestSource = null;
    this.hitTestSourceRequested = false;
    this.reticle.visible = false;

    // Restaura exatamente o estado do viewer de desktop (Etapa 1).
    this.placementRoot.visible = true;
    this.placementRoot.position.set(0, 0, 0);
    this.placementRoot.quaternion.identity();
  }

  _onSelect() {
    if (!this.reticle.visible) return;

    this.reticle.matrix.decompose(
      this.placementRoot.position,
      this.placementRoot.quaternion,
      this.placementRoot.scale,
    );
    this.placementRoot.visible = true;

    if (this.onPlace) this.onPlace();
  }

  // Chamado a cada frame do loop de renderização com o XRFrame atual
  // (`undefined` fora de uma sessão XR — ver SceneManager.start()).
  update(frame) {
    if (!frame) return;

    const session = this.renderer.xr.getSession();
    const referenceSpace = this.renderer.xr.getReferenceSpace();

    if (!this.hitTestSourceRequested) {
      this.hitTestSourceRequested = true;

      session.requestReferenceSpace('viewer').then((viewerSpace) => {
        session.requestHitTestSource({ space: viewerSpace }).then((source) => {
          this.hitTestSource = source;
        });
      });

      session.addEventListener('end', () => {
        this.hitTestSourceRequested = false;
        this.hitTestSource = null;
      });
    }

    if (!this.hitTestSource) return;

    const hitTestResults = frame.getHitTestResults(this.hitTestSource);
    if (hitTestResults.length > 0) {
      const pose = hitTestResults[0].getPose(referenceSpace);
      this.reticle.visible = true;
      this.reticle.matrix.fromArray(pose.transform.matrix);
    } else {
      this.reticle.visible = false;
    }
  }
}
