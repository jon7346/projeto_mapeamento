class OpcaoLevenshtein {
    constructor(index, campoDestino, distancia, similaridade) {
        this.index = index;
        this.campoDestino = campoDestino;
        this.distancia = distancia;
        this.similaridade = similaridade; // 0 a 1
    }

    forJSON() {
        return { ...this };
    }
}

export default OpcaoLevenshtein;
