import ExcelJS from 'exceljs';

const PRIMEIRA_LINHA = 4;
const ULTIMA_COLUNA = 20; // T

// Primeira coluna de cada bloco: origem em B, destino em N.
const BLOCOS = { origem: 2, destino: 14 };

// Ordem das colunas do modelo: Nome Funcional, Entidade, Campo, Ocorrência, Tipo, Tamanho, Comentários.
const COLUNAS = ['nomeFuncional', 'entidade', 'nome', 'ocorrencia', 'tipo', 'tamanho', 'descricao'];

/** Escreve um campo no bloco do sistema indicado ('origem' ou 'destino'). */
export function criarRegistro(planilha, numeroLinha, sistema, registro) {
    COLUNAS.forEach((chave, i) => {
        planilha.getCell(numeroLinha, BLOCOS[sistema] + i).value = registro[chave] === '' ? null : registro[chave];
    });
}

// Linhas além das formatadas no modelo recebem o mesmo estilo da primeira.
function prepararLinha(planilha, numeroLinha, indice) {
    const numero = planilha.getCell(numeroLinha, 1);
    if (numero.value === null) {
        for (let coluna = 1; coluna <= ULTIMA_COLUNA; coluna++) {
            planilha.getCell(numeroLinha, coluna).style = { ...planilha.getCell(PRIMEIRA_LINHA, coluna).style };
        }
    }
    numero.value = indice + 1;
}

/**
 * Preenche o modelo e devolve o arquivo xlsx.
 * pares: [{ origem: RowMap | null, destino: RowMap | null }], um por linha.
 */
export default async function exportadorExcel(modelo, pares, sistemaOrigem, sistemaDestino) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(modelo);
    const planilha = workbook.worksheets[0];

    planilha.getCell('B1').value = `Estrutura do sistema de ORIGEM\n${sistemaOrigem}`;
    planilha.getCell('N1').value = `Estrutura do sistema de DESTINO\n${sistemaDestino}`;

    pares.forEach(({ origem, destino }, indice) => {
        const numeroLinha = PRIMEIRA_LINHA + indice;
        prepararLinha(planilha, numeroLinha, indice);
        if (origem) criarRegistro(planilha, numeroLinha, 'origem', origem);
        if (destino) criarRegistro(planilha, numeroLinha, 'destino', destino);
    });

    return workbook.xlsx.writeBuffer();
}

export function nomeDoArquivo(sistemaOrigem, sistemaDestino) {
    return `Mapeamento ${sistemaOrigem} para ${sistemaDestino}.xlsx`.replace(/[\\/:*?"<>|]/g, '-');
}
