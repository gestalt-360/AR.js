// URL do modelo carregado nesta etapa. Nas próximas etapas isto será
// substituído pelo id da experiência lido da query string (?id=...) e
// resolvido via API do backend.
export const MODEL_URL = '/models/sample.glb';

// Tamanho alvo (maior dimensão, em metros) para o qual todo modelo
// carregado é normalizado. Modelos de origem têm escalas arbitrárias
// (este exemplo, por ex., vem em unidades de dezenas); normalizar agora
// evita ter que ajustar escala manualmente depois, inclusive quando
// modelos enviados por usuários entrarem no fluxo de upload.
export const TARGET_MODEL_SIZE = 1;

// Alvo de imagem (.mind, formato compilado do MindAR) usado pelo fallback
// de rastreamento de imagem quando WebXR Hit-Test não está disponível
// (todo iPhone/iOS Safari, por exemplo). Reaproveita um exemplo MIT do
// próprio mind-ar-js só para validar a integração.
//
// Quando o upload de imagem de referência existir, este valor deixa de
// ser um caminho estático: o backend vai compilar o .mind a partir da
// imagem enviada pelo usuário (o compilador do MindAR roda em JS, no
// navegador ou em Node, sem precisar reescrever o provider) e a URL virá
// dos metadados da experiência, do mesmo jeito que MODEL_URL vai passar a
// vir de lá.
export const MIND_TARGET_URL = '/targets/card.mind';
