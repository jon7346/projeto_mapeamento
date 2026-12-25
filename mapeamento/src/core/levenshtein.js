import OpcaoLevenshtein from '../entity/opcaoLevenshtein.js';
import DistanciaLevenshtein from '../entity/distanciaLevenshtein.js';

// Abaixo disso o campo fica "sem correspondência".
export const SIMILARIDADE_MINIMA = 0.35;

function limparNomeCampo(nome) {
    return String(nome).replace(/[ .\-_]|\[\]/g, '').toLowerCase();
}

export function calcularLevenshtein(a, b) {
    let anterior = Array.from({ length: b.length + 1 }, (_, j) => j);

    for (let i = 1; i <= a.length; i++) {
        const atual = [i];
        for (let j = 1; j <= b.length; j++) {
            const custo = a[i - 1] === b[j - 1] ? 0 : 1;
            atual[j] = Math.min(anterior[j] + 1, atual[j - 1] + 1, anterior[j - 1] + custo);
        }
        anterior = atual;
    }
    return anterior[b.length];
}

function medir(a, b) {
    const x = limparNomeCampo(a);
    const y = limparNomeCampo(b);
    const distancia = calcularLevenshtein(x, y);
    return { distancia, similaridade: 1 - distancia / (Math.max(x.length, y.length) || 1) };
}

/** Compara o nome do campo e o caminho completo e fica com o mais parecido. */
export function compararCampos(a, b) {
    const nome = medir(a.nome, b.nome);
    const caminho = medir(a.campo, b.campo);
    return { ...(caminho.similaridade > nome.similaridade ? caminho : nome), desempate: caminho.similaridade };
}

/**
 * Sugere no máximo um campo de destino para cada campo de origem, sem repetir destino.
 * Os pares mais parecidos são atendidos primeiro. Compara o nome do campo e, no empate,
 * o caminho completo.
 */
export default function relacionarCampos(origem, destino) {
    const pares = [];
    const rankings = origem.map((a, i) => {
        const opcoes = destino.map((b, j) => {
            const melhor = compararCampos(a, b);
            const opcao = new OpcaoLevenshtein(j, b.campo, melhor.distancia, melhor.similaridade);
            pares.push({ i, opcao, desempate: melhor.desempate });
            return opcao;
        });
        return opcoes.sort((p, q) => q.similaridade - p.similaridade);
    });

    pares.sort((p, q) => q.opcao.similaridade - p.opcao.similaridade || q.desempate - p.desempate);

    const escolhidas = new Map();
    const usados = new Set();
    for (const { i, opcao } of pares) {
        if (opcao.similaridade < SIMILARIDADE_MINIMA) break;
        if (escolhidas.has(i) || usados.has(opcao.index)) continue;
        escolhidas.set(i, opcao);
        usados.add(opcao.index);
    }

    return origem.map((a, i) =>
        new DistanciaLevenshtein(a.campo, escolhidas.get(i) ?? null, rankings[i].slice(0, 5)));
}
