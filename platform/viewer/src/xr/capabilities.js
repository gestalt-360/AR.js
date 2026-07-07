// Detecção de capacidades do navegador/dispositivo, isolada num módulo só
// de leitura (sem efeitos colaterais) para poder testar/depurar a decisão
// do ARManager sem precisar montar nenhum provider.

// `isSessionSupported('immersive-ar')` não garante especificamente a
// feature 'hit-test' (só saberíamos ao tentar `requestSession`), mas na
// prática todo navegador que hoje reporta suporte a immersive-ar (Chrome
// + ARCore) também suporta hit-test.
export async function isWebXRHitTestSupported() {
  if (!('xr' in navigator)) return false;
  try {
    return (await navigator.xr.isSessionSupported('immersive-ar')) === true;
  } catch {
    return false;
  }
}

export function isCameraAvailable() {
  return Boolean(navigator.mediaDevices?.getUserMedia);
}
