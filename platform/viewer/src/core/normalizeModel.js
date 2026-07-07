import * as THREE from 'three';

// Escala o modelo para que sua maior dimensão vire `targetSize` e o
// reposiciona para ficar centralizado em X/Z e apoiado no plano Y=0.
// Necessário porque modelos GLB chegam em escalas/origens arbitrárias
// (esta função também será reaproveitada quando modelos enviados por
// usuários passarem a ser carregados dinamicamente).
export function normalizeModel(model, targetSize = 1) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.y, size.z);

  if (maxDimension > 0) {
    model.scale.setScalar(targetSize / maxDimension);
  }

  const scaledBox = new THREE.Box3().setFromObject(model);
  const center = scaledBox.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= scaledBox.min.y;

  return model;
}
