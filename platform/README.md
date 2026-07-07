# AR.js Platform (em construção incremental)

Aplicação nova, separada do core da biblioteca AR.js (`aframe/`, `three.js/`
na raiz do repo permanecem intocados). Objetivo final: usuário faz upload de
um GLB, ancora numa superfície (WebXR Hit-Test) ou numa imagem de referência
(MindAR, fallback para iOS/Android sem ARCore) e recebe um QR Code para abrir
a experiência no celular.

## Progresso

- [x] **Etapa 1 — `viewer/`**: infraestrutura Three.js (cena, câmera,
      renderer, luzes) + carregamento de um GLB de exemplo. Ver
      [`viewer/README.md`](./viewer/README.md).
- [x] **Etapa 2 — `viewer/`**: WebXR Hit-Test real (Android/Chrome) —
      detecção de superfície + toque para posicionar o modelo.
- [x] **Etapa 3 — `viewer/`**: `ARManager` seleciona automaticamente entre
      WebXR Hit-Test, MindAR Image Tracking (fallback para iOS Safari e
      Android sem ARCore) e o visualizador desktop puro. Testado sem
      hardware via preview automatizado e overrides `?ar=webxr|mindar|desktop`
      (ver [`viewer/README.md`](./viewer/README.md)); teste em Android/iPhone
      reais ainda pendente do usuário.
- [ ] Etapa 4: backend de upload de GLB + imagem de referência + storage.
- [ ] Etapa 5: geração de QR Code apontando para a experiência.
