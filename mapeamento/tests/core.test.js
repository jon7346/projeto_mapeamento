import { readFileSync } from 'node:fs';
import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import createRowMap from '../src/core/createRowMap.js';
import leitorJson from '../src/core/leitorJson.js';
import relacionarCampos from '../src/core/levenshtein.js';
import transformar, { montarPares, trocarDestino } from '../src/core/transformar.js';
import exportadorExcel from '../src/core/exportadorExcel.js';
import gerarQuery from '../src/core/geradorQuery.js';

describe('leitura do JSON', () => {
    it('mantém o caminho completo em uma lista única', () => {
        const linhas = createRowMap({ cliente: { endereco: { rua: 'X' } }, itens: [{ produto: { sku: 'ABC' } }], tags: ['a'] });
        expect(linhas.map((l) => [l.campo, l.ocorrencia])).toEqual([
            ['cliente.endereco.rua', '1'], ['itens.produto.sku', 'N'], ['tags', 'N'],
        ]);
    });

    it('considera todos os itens da lista para tipo e tamanho', () => {
        const [v, o] = createRowMap({ i: [{ v: 1, o: null }, { v: 2.5, o: 'abcd' }] });
        expect([v.tipo, v.tamanho, o.tipo, o.tamanho]).toEqual(['Decimal', 3, 'String', 4]);
    });

    it('aceita lista na raiz e o resultado da query de colunas', () => {
        expect(createRowMap([{ a: 1 }, { b: 2 }]).map((l) => l.campo)).toEqual(['a', 'b']);
        const [coluna] = leitorJson('[{"Nome_da_Coluna":"id","Tipo_Geral":"int","Tamanho_Maximo":10,"Permite_Nulo":"NO"}]');
        expect([coluna.campo, coluna.tipo, coluna.tamanho, coluna.descricao]).toEqual(['id', 'int', 10, 'Permite nulo: NO']);
    });

    it('avisa quando o JSON é inválido ou vazio', () => {
        expect(() => leitorJson('{', 'origem')).toThrow('origem é inválido');
        expect(() => leitorJson('{}')).toThrow('não tem campos');
    });
});

describe('relacionamento', () => {
    const relacionar = (a, b) => relacionarCampos(createRowMap(a), createRowMap(b)).map((r) => r.melhorOpcao?.campoDestino ?? null);

    it('não repete destino e deixa sem correspondência o que não se parece', () => {
        expect(relacionar({ id: 1, nome: 'a', zzz: 2 }, { nome_cliente: 'a', id: 1 })).toEqual(['id', 'nome_cliente', null]);
    });

    it('usa o caminho para separar campos com o mesmo nome', () => {
        expect(relacionar({ pedido: { id: 1 }, cliente: { id: 2 } }, { cliente: { id: 1 }, pedido: { id: 2 } }))
            .toEqual(['pedido.id', 'cliente.id']);
    });

    it('a troca manual libera o destino do campo anterior', () => {
        expect(trocarDestino([0, 1], 0, 1)).toEqual([1, null]);
    });
});

describe('planilha', () => {
    it('preenche as colunas do modelo, inclusive além das linhas prontas', async () => {
        const campos = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`campo${i}`, 'x']));
        const previa = transformar(JSON.stringify({ cliente: { id: 1 }, ...campos }), '{"client":{"id":2},"extra":true}');
        const modelo = readFileSync(new URL('../src/assets/Template_Mapeamento.xlsx', import.meta.url));
        const saida = await exportadorExcel(modelo, montarPares(previa), 'SAP', 'Salesforce');

        const livro = new ExcelJS.Workbook();
        await livro.xlsx.load(saida);
        const aba = livro.worksheets[0];
        const ler = (...celulas) => celulas.map((c) => aba.getCell(c).value);

        expect(ler('N1')[0]).toBe('Estrutura do sistema de DESTINO\nSalesforce');
        expect(ler('C4', 'D4', 'F4', 'O4', 'P4')).toEqual(['cliente', 'id', 'Integer', 'client', 'id']);
        expect(ler('A65', 'P65')).toEqual([62, 'extra']);
        expect(aba.getCell('D65').border).toEqual(aba.getCell('D4').border);
    });
});

describe('gerador de query', () => {
    it('gera uma query por tabela', () => {
        const query = gerarQuery('SELECT * FROM loja.pedido p JOIN loja.`cliente` c ON c.id = p.id;');
        expect(query).toContain("table_schema = 'loja' \n    AND table_name = 'pedido';");
        expect(query).toContain("table_name = 'cliente';");
    });

    it('recusa o que não é um SELECT simples', () => {
        expect(() => gerarQuery('DELETE FROM a')).toThrow('SELECT');
        expect(() => gerarQuery('SELECT 1 FROM a; DROP TABLE a')).toThrow('apenas uma');
        expect(() => gerarQuery('SELECT * FROM a x, b y')).toThrow('JOIN');
        expect(() => gerarQuery('SELECT 1')).toThrow('tabela');
    });
});
