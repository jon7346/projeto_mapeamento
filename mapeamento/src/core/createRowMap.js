import RowMap from '../entity/rowMap.js';

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor);

function tipoDe(valor) {
    if (valor === null) return '';
    if (Array.isArray(valor)) return 'Array';
    if (typeof valor === 'number') return Number.isInteger(valor) ? 'Integer' : 'Decimal';
    if (typeof valor === 'boolean') return 'Boolean';
    if (typeof valor === 'object') return 'Object';
    return 'String';
}

// Quando o mesmo campo aparece mais de uma vez (itens de uma lista), fica o tipo mais abrangente.
function juntarTipos(a, b) {
    if (!a || a === b) return b || a;
    if (!b) return a;
    const numeros = ['Integer', 'Decimal'];
    if (numeros.includes(a) && numeros.includes(b)) return 'Decimal';
    return 'String';
}

/**
 * Transforma um JSON em uma lista plana de RowMap, uma por campo,
 * mantendo o caminho completo. Listas são percorridas por inteiro.
 */
export default function createRowMap(json) {
    const linhas = new Map();

    function registrar(caminho, valor, emLista) {
        const campo = caminho.join('.');
        const tipo = tipoDe(valor);
        const temTamanho = ['String', 'Integer', 'Decimal'].includes(tipo);
        const tamanho = temTamanho ? String(valor).length : '';
        const linha = linhas.get(campo);

        if (!linha) {
            linhas.set(campo, new RowMap({
                campo,
                nome: caminho[caminho.length - 1],
                entidade: caminho.slice(0, -1).join('.'),
                tipo,
                tamanho,
                ocorrencia: emLista ? 'N' : '1',
            }));
            return;
        }
        linha.tipo = juntarTipos(linha.tipo, tipo);
        if (tamanho !== '') linha.tamanho = Math.max(linha.tamanho || 0, tamanho);
        if (emLista) linha.ocorrencia = 'N';
    }

    function percorrer(valor, caminho, emLista) {
        if (Array.isArray(valor)) {
            if (valor.length === 0 && caminho.length) registrar(caminho, valor, true);
            valor.forEach((item) => percorrer(item, caminho, caminho.length ? true : emLista));
            return;
        }
        if (ehObjeto(valor)) {
            const chaves = Object.keys(valor);
            if (chaves.length === 0 && caminho.length) registrar(caminho, valor, emLista);
            chaves.forEach((chave) => percorrer(valor[chave], [...caminho, chave], emLista));
            return;
        }
        if (caminho.length) registrar(caminho, valor, emLista);
    }

    percorrer(json, [], false);

    // Um campo que veio nulo ou vazio em um item e preenchido em outro não deve sobrar como linha solta.
    const lista = [...linhas.values()];
    return lista.filter((linha) => !lista.some((outra) => outra.campo.startsWith(linha.campo + '.')));
}
