// Contrato comum a toda tecnologia de visualização/AR (WebXR Hit-Test,
// MindAR Image Tracking, viewer desktop puro). O ARManager só conhece esta
// interface — trocar ou adicionar uma tecnologia nova nunca deve exigir
// mudar o ARManager nem o main.js, só implementar mais uma subclasse.
export class ARProvider {
  constructor(name) {
    this.name = name;
  }

  // Recebe o elemento DOM onde a experiência deve ser montada. Deve
  // resolver depois que a cena/sessão estiver pronta para renderizar (o
  // carregamento do modelo pode continuar acontecendo em segundo plano).
  async mount(_container) {
    throw new Error(`${this.name}: mount() não implementado`);
  }

  // Desfaz tudo que mount() criou (loop de renderização, DOM, listeners).
  unmount() {
    throw new Error(`${this.name}: unmount() não implementado`);
  }
}
