// Gera o texto da query de detalhes dos campos (padrão MySQL/MariaDB). Nada é executado.
function montarQuery(schema, tabela) {
    return `SELECT 
    column_name AS Nome_da_Coluna,
    data_type AS Tipo_Geral,
    COALESCE(character_maximum_length, numeric_precision) AS Tamanho_Maximo,
    column_type AS Tipo_Completo_e_Valores,
    is_nullable AS Permite_Nulo
FROM 
    INFORMATION_SCHEMA.COLUMNS
WHERE 
    table_schema = '${schema}' 
    AND table_name = '${tabela}';`;
}

const NOME = '[`"\\[]?([\\p{L}\\p{N}_$]+)[`"\\]]?';
const TABELA = new RegExp(`\\b(?:from|join)\\s+(?:${NOME}\\s*\\.\\s*)?${NOME}(\\s*[.,(])?`, 'giu');

/** Recebe um SELECT simples e devolve uma query de detalhes para cada tabela de FROM e JOIN. */
export default function gerarQuery(select) {
    const sql = (select ?? '')
        .replace(/--.*$/gm, ' ')
        .replace(/\/\*[\s\S]*?\*\//g, ' ')
        .replace(/'(?:''|[^'])*'/g, "''")
        .trim()
        .replace(/;\s*$/, '');

    if (!/^select\b/i.test(sql)) throw new Error('Informe uma query que comece com SELECT.');
    if (sql.includes(';')) throw new Error('Informe apenas uma query.');

    const tabelas = new Map();
    for (const [, schema = 'schema', tabela, resto] of sql.matchAll(TABELA)) {
        if (resto) throw new Error('Use FROM e JOIN com nomes no formato schema.tabela ou tabela.');
        tabelas.set(`${schema}.${tabela}`, montarQuery(schema, tabela));
    }
    // FROM a, b ou FROM a x, b y
    if (/\bfrom\s+[^\s(]+(\s+(as\s+)?\w+)?\s*,/i.test(sql)) {
        throw new Error('Troque a lista de tabelas separadas por vírgula por JOIN.');
    }
    if (!tabelas.size) throw new Error('Não encontrei a tabela depois do FROM.');

    return [...tabelas.values()].join('\n\n');
}
