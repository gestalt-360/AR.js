# AR.js Platform — Viewer

Aplicação independente (não faz parte do build do AR.js) que serve a
experiência AR final. Ainda sem backend nem upload — mas já seleciona
automaticamente a melhor tecnologia de AR disponível no dispositivo.

- **Etapa 1** — infraestrutura Three.js: cena de teste + carregamento de GLB.
- **Etapa 2** — WebXR Hit-Test: detecção de superfície real (Android/Chrome).
- **Etapa 3 (atual)** — `ARManager`: escolhe automaticamente entre WebXR
  Hit-Test, MindAR Image Tracking (fallback para iOS Safari e Android sem
  ARCore) e o visualizador desktop puro.

## Rodar localmente

```bash
cd platform/viewer
npm install
npm run dev
```

Abra a URL impressa pelo Vite (normalmente http://localhost:5173).

> **Nota sobre `npm install`**: este projeto tem `ignore-scripts=true` em
> `.npmrc`. É proposital — o `mind-ar` declara `canvas` (um binding nativo
> C++, usado só pelas ferramentas Node deles) como dependência direta, e
> compilar isso exige Python/build tools que a maioria das máquinas não
> tem. Nós só usamos o bundle de browser do MindAR, que nunca importa
> `canvas`, então pular os scripts de instalação é seguro e evita a
> tentativa de compilação nativa. Já testei instalação limpa
> (`rm -rf node_modules package-lock.json && npm install`) com isso
> ativado — Vite/esbuild continuam funcionando normalmente.

## Como a seleção automática funciona

Todo o roteamento está em [`src/xr/ARManager.js`](src/xr/ARManager.js).
`main.js` só chama `ARManager.selectProvider()` e monta o que ele
devolver — nenhuma outra parte do código sabe qual tecnologia está ativa.

Ordem de preferência, decidida em [`src/xr/capabilities.js`](src/xr/capabilities.js):

1. **WebXR Hit-Test** — se `navigator.xr.isSessionSupported('immersive-ar')`
   resolver `true`. Hoje: Chrome/Android com ARCore.
2. **MindAR Image Tracking** — senão, se `navigator.mediaDevices.getUserMedia`
   existir (câmera disponível). Cobre iOS Safari (sem WebXR) e qualquer
   Android fora do Chrome/ARCore.
3. **Visualizador desktop** — senão (sem WebXR e sem API de câmera).

```
ARManager.selectProvider()
  ├─ ?ar=webxr|mindar|desktop na URL? → usa esse, ignora detecção
  ├─ isWebXRHitTestSupported()? → WebXRHitTestProvider
  ├─ isCameraAvailable()?       → MindARImageProvider
  └─ senão                      → DesktopViewerProvider
```

Cada tecnologia é um **provider** (`src/xr/providers/*.js`) que implementa
o mesmo contrato (`ARProvider`: `mount(container)` / `unmount()`). Trocar
ou adicionar uma tecnologia nova não exige tocar no `ARManager` nem no
`main.js`.

### Override manual para testes (`?ar=...`)

Sem hardware físico não dá pra exercitar de verdade WebXR nem MindAR. Para
isso existe o override de query string, testado neste projeto sem nenhum
dispositivo:

- `http://localhost:5173/?ar=desktop` — força o visualizador puro.
- `http://localhost:5173/?ar=webxr` — força o provider WebXR (em navegador
  sem suporte, o próprio `ARButton` mostra "AR NOT SUPPORTED", sem quebrar
  nada).
- `http://localhost:5173/?ar=mindar` — força o provider MindAR (sem
  câmera real, ele pede permissão, recebe `NotAllowedError`/timeout, e a
  página mostra "Não foi possível iniciar a experiência" em vez de travar).

## O que validei sem hardware (preview automatizado)

- `npm run build` completa sem erros (Rollup consegue resolver todos os
  imports, inclusive o bundle do MindAR).
- Os três providers foram exercitados via `?ar=...` em dev **e** verificados
  quanto a code-splitting no build de produção:
  - `desktop`: idêntico às Etapas 1/2 (grid, modelo, `OrbitControls`, resize).
  - `webxr`: `ARButton` + hit-test intactos, degrada para "AR NOT SUPPORTED"
    sem erros.
  - `mindar`: `MindARThree` inicializa, o modelo GLB carrega e é anexado ao
    `anchor.group`, a chamada de câmera falha graciosamente
    (`NotAllowedError` neste ambiente sem webcam) e é capturada pelo
    `.catch()` do `main.js` — sem exceção não tratada, sem tela branca.
  - Nenhuma requisição de rede falhou em nenhum dos três caminhos; os
    assets `/targets/card.mind` e `/targets/card.png` respondem 200.
- Import dinâmico por provider confirmado no build: o chunk de entrada tem
  ~3.5 kB, o chunk do MindAR (que embute TensorFlow.js) tem ~2 MB e só é
  baixado por quem efetivamente cai no caminho MindAR — usuários WebXR ou
  desktop não pagam esse custo.

**Não validado aqui** (exige hardware real): reconhecimento de imagem de
verdade pelo MindAR, precisão do tracking, e o hit-test real do WebXR — só
dá pra confirmar em Android/iPhone físicos (ver seção abaixo).

## Como testar em Android e iPhone

### Pré-requisito comum: HTTPS

Câmera (`getUserMedia`) e WebXR só funcionam em contexto seguro. Em
`localhost` funciona sem HTTPS; em qualquer outro host, precisa de
certificado válido. Formas simples de expor o servidor local:

- Túnel HTTPS (`ngrok http 5173` ou similar), ou
- Cabo USB + `chrome://inspect` no desktop com port-forward da porta 5173
  (Android) — `http://localhost:5173` no celular passa a ser tratado como
  origem segura.

### Android (Chrome com ARCore) → caminho WebXR

1. Abra a URL no Chrome do Android.
2. Deve cair automaticamente no provider WebXR. Toque em **"START AR"**,
   aceite a permissão de câmera.
3. Aponte para uma superfície plana — deve aparecer o retículo (anel
   ciano). Toque na tela para posicionar o flamingo; toque de novo em
   outro ponto para mover.
4. Saia pelo **✕** no canto superior direito.

### Android fora do Chrome, ou qualquer Android sem ARCore → caminho MindAR

1. Abra a URL num navegador sem `immersive-ar` (ex: Firefox Android, ou
   force com `?ar=mindar`).
2. Aceite a permissão de câmera quando solicitada.
3. Mostre a imagem de referência para a câmera — hoje é
   [`public/targets/card.png`](public/targets/card.png) (pode abrir esse
   arquivo na tela de outro dispositivo, ou imprimir). Ao reconhecer, o
   texto de dica muda para "Imagem reconhecida" e o flamingo aparece sobre
   a imagem.

### iPhone (Safari) → caminho MindAR

iOS Safari **não implementa WebXR** — por isso o MindAR existe nesta
arquitetura. Passos:

1. Abra a URL no Safari (precisa das mesmas condições de HTTPS acima; para
   testar via cabo, use o Web Inspector do macOS: Safari desktop →
   Develop → [seu iPhone] → aponte para o túnel/host local).
2. Deve cair automaticamente no provider MindAR (Safari não suporta
   `navigator.xr`). Aceite a permissão de câmera.
3. Mesmo teste de imagem do passo Android acima.

## Limitações que continuam dependendo de hardware/navegador

- **WebXR Hit-Test** continua exclusivo de Chrome/Android com ARCore — não
  existe em iOS nem em Firefox/Samsung Internet no momento em que isto foi
  escrito. Não há como contornar isso no código; é limite de plataforma.
- **MindAR** exige que a imagem de referência esteja fisicamente visível
  e bem iluminada para a câmera — qualidade do tracking (jitter, distância
  máxima, ângulo) só se avalia em dispositivo real, não em preview headless.
- O aviso de console `THREE.WebGLRenderer: Property .outputEncoding has
  been removed` vem de dentro do bundle do próprio `mind-ar` (ele ainda
  seta essa propriedade legada); é inofensivo — não afeta a renderização
  nem foi possível de eliminar sem modificar o pacote de terceiros.
- `three` está fixado em `^0.161.0` (não `^0.164.0` como no resto do
  repo) porque o bundle publicado do `mind-ar@1.2.5` importa
  `sRGBEncoding`, removido do `three` a partir da 0.162. Isso é só para
  este projeto (`platform/viewer` tem seu próprio `package.json`/
  `node_modules`, independente da raiz do repo) — se um futuro release do
  `mind-ar` atualizar isso, dá pra destravar a versão.
- `isWebXRHitTestSupported()` confia em `isSessionSupported('immersive-ar')`;
  isso não garante a feature `hit-test` especificamente (só descobre ao
  chamar `requestSession`), mas na prática todo navegador que hoje
  responde `true` aqui também suporta hit-test.

## Build de produção

```bash
npm run build
npm run preview
```

## Estrutura

```
src/
  config.js                    URLs de modelo/alvo + tamanho de normalização
  core/
    SceneManager.js             cena, câmera, renderer, luzes, grid, resize,
                                 setARMode(), dispose() — usado por Desktop e WebXR
    ModelLoader.js               wrapper do GLTFLoader
    normalizeModel.js            centraliza/escala um modelo para caber em 1 unidade
    loadModelIntoScene.js        helper compartilhado: carrega+normaliza+anexa
                                  um GLB ao placementRoot de uma SceneManager
  xr/
    ARManager.js                 seleciona e importa dinamicamente o provider certo
    capabilities.js               detecção de WebXR/câmera (sem efeitos colaterais)
    HitTestController.js          retículo + WebXR Hit-Test API (Etapa 2, intacto)
    arOverlay.js                  UI do DOM Overlay do WebXR (Etapa 2, intacto)
    mindArHint.js                 UI mínima (texto) sobre o feed do MindAR
    providers/
      ARProvider.js                contrato comum (mount/unmount)
      WebXRHitTestProvider.js      Etapa 2 encapsulada no contrato de provider
      MindARImageProvider.js       novo: MindARThree + anchor.group + GLB
      DesktopViewerProvider.js     novo: só SceneManager, sem AR nenhum
  main.js                       bootstrap: pede o provider ao ARManager, monta,
                                 trata erro de inicialização (ex: câmera negada)
public/
  models/sample.glb             modelo de teste (Etapa 1)
  targets/card.mind             alvo de imagem compilado (exemplo MIT do mind-ar-js)
  targets/card.png              imagem de referência correspondente ao card.mind
```

## Preparado para o upload de imagem/modelo (arquitetura, não implementação)

Ainda **não existe** upload, autenticação nem banco de dados — só a
estrutura que evita retrabalho quando entrarem:

- `MODEL_URL` e `MIND_TARGET_URL` (`src/config.js`) são os dois únicos
  lugares que hoje apontam para arquivos estáticos. Quando existir um
  backend, esses valores passam a vir dos metadados de uma experiência
  (ex: `GET /api/experiences/:id`) em vez de serem constantes — nenhum
  provider precisa mudar, porque todos já recebem a URL por essa
  indireção, nunca hardcoded internamente.
- O MindAR compila imagens de referência para `.mind` com uma API própria
  em JS (`Compiler`, do próprio pacote `mind-ar`) que roda tanto no
  navegador quanto em Node — ou seja, o futuro endpoint de upload pode
  reaproveitar a mesma lib que já está instalada aqui, sem introduzir
  outra dependência de compilação de imagem.
- `ModelLoader` e `normalizeModel` já tratam modelos de escala/origem
  arbitrária (não só o flamingo de exemplo) — é exatamente o que um GLB
  enviado por um usuário qualquer vai precisar.

## O que NÃO existe ainda (propositalmente)

Autenticação, banco de dados, backend de upload e geração de QR Code —
entram nas próximas etapas.
