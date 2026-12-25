class RowMap {
    constructor({ campo, nome, entidade = '', tipo = '', tamanho = '', ocorrencia = '1', nomeFuncional = '', descricao = '' }) {
        this.campo = campo;               // caminho completo: cliente.endereco.rua
        this.nome = nome;                 // último trecho: rua
        this.entidade = entidade;         // caminho do pai: cliente.endereco
        this.tipo = tipo;
        this.tamanho = tamanho;
        this.ocorrencia = ocorrencia;     // '1' ou 'N' (dentro de lista)
        this.nomeFuncional = nomeFuncional;
        this.descricao = descricao;       // coluna "Comentários"
    }

    forJSON() {
        return { ...this };
    }
}

export default RowMap;
