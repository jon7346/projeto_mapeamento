import leitorJson from './leitorJson.js';
import relacionarCampos from './levenshtein.js';

/** Lê os dois JSONs e sugere os relacionamentos. escolhas[i] é o índice do destino da origem i, ou null. */
export default function transformar(textoOrigem, textoDestino) {
    const origem = leitorJson(textoOrigem, 'origem');
    const destino = leitorJson(textoDestino, 'destino');
    const escolhas = relacionarCampos(origem, destino).map((r) => r.melhorOpcao?.index ?? null);
    return { origem, destino, escolhas };
}

/** Monta as linhas da planilha: cada origem com seu destino e, no fim, os destinos sem origem. */
export function montarPares({ origem, destino, escolhas }) {
    const usados = new Set(escolhas);
    return [
        ...origem.map((linha, i) => ({ origem: linha, destino: escolhas[i] === null ? null : destino[escolhas[i]] })),
        ...destino.filter((_, j) => !usados.has(j)).map((linha) => ({ origem: null, destino: linha })),
    ];
}

/** Troca o destino de um campo de origem; um destino só pode estar em um campo por vez. */
export function trocarDestino(escolhas, indiceOrigem, indiceDestino) {
    return escolhas.map((atual, i) => {
        if (i === indiceOrigem) return indiceDestino;
        return atual === indiceDestino ? null : atual;
    });
}
