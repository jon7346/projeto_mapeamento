class DistanciaLevenshtein {
    constructor(campoOrigem, melhorOpcao, alternativas) {
        this.campoOrigem = campoOrigem;
        this.melhorOpcao = melhorOpcao;   // null quando não há campo parecido
        this.alternativas = alternativas;
    }

    forJSON() {
        return {
            campoOrigem: this.campoOrigem,
            melhorOpcao: this.melhorOpcao?.forJSON() ?? null,
            alternativas: this.alternativas.map((opcao) => opcao.forJSON()),
        };
    }
}

export default DistanciaLevenshtein;
