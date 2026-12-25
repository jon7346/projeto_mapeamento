# Mapeamento CLI

Ferramenta só de front-end (React + Vite) que ajuda a montar a planilha de mapeamento entre dois sistemas.

## Como rodar

Precisa do Node.js (versão LTS).

```
npm ci
npm run dev
```

Outros comandos: `npm test` (Vitest), `npm run build`, `npm run lint`.

## Como usar

1. Cole o JSON de origem e o de destino.
2. Informe o nome dos dois sistemas e clique em **Pré-visualizar**.
3. Confira cada relação e troque o que for preciso.
4. Clique em **Gerar xlsx**.

Para obter os campos direto do banco, informe um `SELECT` em **Query para obter os detalhes dos campos**,
rode a query gerada (MySQL/MariaDB), exporte o resultado em JSON e cole em uma das caixas.
O site não se conecta a nenhum banco.

## Organização

- `src/core`: regras (leitura do JSON, Levenshtein, Excel, query)
- `src/hooks`: ponte entre a tela e o `core`
- `src/components`: partes visuais reutilizáveis
- `tests`: testes unitários

## Regras do relacionamento

A sugestão usa a distância de Levenshtein sobre o nome do campo e o caminho completo, sem repetir destino.
Abaixo de 35% de similaridade o campo fica sem correspondência (`SIMILARIDADE_MINIMA` em `src/core/levenshtein.js`).
A comparação é só de escrita, não de significado: confira sempre as sugestões com similaridade baixa.
