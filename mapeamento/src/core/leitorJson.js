import createRowMap from './createRowMap.js';
import RowMap from '../entity/rowMap.js';

// Aceita o resultado da query do INFORMATION_SCHEMA exportado em JSON:
// uma lista de colunas, ou um objeto com uma única lista dentro.
function lerColunas(json) {
    const valores = Array.isArray(json) ? null : Object.values(json);
    const lista = Array.isArray(json) ? json : valores.length === 1 ? valores[0] : null;
    if (!Array.isArray(lista) || !lista.length) return null;
    if (!lista.every((c) => c && typeof c.Nome_da_Coluna === 'string')) return null;

    return lista.map((c) => new RowMap({
        campo: c.Nome_da_Coluna,
        nome: c.Nome_da_Coluna,
        tipo: c.Tipo_Geral ?? '',
        tamanho: c.Tamanho_Maximo ?? '',
        descricao: [
            c.Tipo_Completo_e_Valores,
            c.Permite_Nulo && `Permite nulo: ${c.Permite_Nulo}`,
        ].filter(Boolean).join(' | '),
    }));
}

/** Lê o texto de um JSON e devolve as linhas do mapeamento. Lança Error com mensagem para o usuário. */
export default function leitorJson(texto, rotulo = '') {
    const de = rotulo ? ` de ${rotulo}` : '';
    if (!texto || !texto.trim()) throw new Error(`Cole o JSON${de}.`);

    let json;
    try {
        json = JSON.parse(texto);
    } catch (erro) {
        throw new Error(`O JSON${de} é inválido: ${erro.message}`);
    }
    if (typeof json !== 'object' || json === null) {
        throw new Error(`O JSON${de} precisa ser um objeto ou uma lista.`);
    }

    const linhas = lerColunas(json) ?? createRowMap(json);
    if (!linhas.length) throw new Error(`O JSON${de} não tem campos.`);
    return linhas;
}
