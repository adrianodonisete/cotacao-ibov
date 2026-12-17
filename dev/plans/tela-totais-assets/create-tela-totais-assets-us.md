# Plan: Telas "Totais por Stocks US" e "Totais por REITs US"

Spec: `dev/telas/tela-totais-assets-us.txt`.

Base visual e de dados: `src/app/total-assets/[category]/page.tsx` (Ações e FIIs). O caminho `total-assets-us` citado no spec como tela existente é a rota nova.

**Não alterar** `src/app/total-assets/[category]/page.tsx`, `src/lib/total-asset-categories.ts` nem `src/app/api/total-assets/route.ts`. O helper BR só aceita `acao` | `fii`. Expandir esse helper faria `/total-assets/stock` passar a ser válido na tela BR.

Sem testes novos e sem commit.

## Goal

Exibir os totais de `stock` e `reit` em US$, com uma segunda linha convertida para BRL pela cotação `cotacoes.code = 'USD_BRL'`.

## Rotas

- `/total-assets-us/stock` — título **Totais por Stocks US**
- `/total-assets-us/reit` — título **Totais por REITs US**
- Qualquer outro segmento: "Categoria inválida" e a lista `stock, reit`

## Dados

Mesma origem da tela BR:

- `total_assets_cache` filtrado por `category_name`
- `ativos.info` e `ativos.weight` (o spec cita `descricao`; a coluna real é `info`)
- totais de `total_categories_cache`
- `cotacoes.value` onde `code = 'USD_BRL'`

Valores de stock/reit no cache já estão em USD (cotação Twelve Data × quantidade; aportes em USD).

`GET /api/total-assets-us?category=stock|reit` devolve `totals`, `category`, `categoryTotals` e `usdBrl: number | null`. Cotação ausente ou `<= 0` vira `null`. Erros: `{ error: string }`.

## Cabeçalho

Linha 1 (US$), números `pt-BR`:

- Total Aportado: `US$ x,xx`
- Total Atual: `US$ x,xx`
- Lucro: `US$ x,xx` (`text-success` se `>= 0`, `text-error` se negativo)
- % Lucro: `x,xx%` (mesmas cores)
- Total Peso: `x,xx%`

Linha 2 (R$): Total Aportado e Total Atual = valor USD × `usdBrl`, mais Dólar `R$ x,xx`. Sem cotação válida, os três valores da linha BRL ficam `—` e a tabela USD continua.

## Colunas (18)

Código, Categoria (`category_name`), Informações, Peso, % Objetivo, US$ Objetivo, Quantidade, Cotação, US$ Aportado, % Aportado, US$ Montante Atual, % Montante Atual, US$ Lucro, % Lucro, US$ Montante Falta, % Montante Falta, Primeiro Aporte, Último Aporte.

Sem as colunas de dividendos da tela BR. Cores de célula de lucro, objetivo e falta iguais às da tela BR. Ordenação reusa `sortTotalAssets`.

Largura: wrapper `w-full`, tabela `min-w-max` com o visual do card, sem `<Card>` e sem `overflow-x-auto`. A exceção está em `DESIGN.md` e `AGENTS.md` para as duas rotas.

## Menu

Dropdown novo **Totais por Categorias** em `src/components/Navbar.tsx`. O dropdown **Totais por Categoria** permanece só com Ações e FIIs.

- `/total-assets-us/stock` — Totais por Stocks US
- `/total-assets-us/reit` — Totais por REITs US

Footer inalterado.

## Arquivos

| Ação | Arquivo |
| --- | --- |
| CRIAR | `src/lib/total-asset-us-categories.ts` |
| CRIAR | `src/app/api/total-assets-us/route.ts` |
| CRIAR | `src/app/total-assets-us/[category]/page.tsx` |
| MODIFICAR | `src/types/total-asset.ts` (`TotalAssetsUsApiResponse`) |
| MODIFICAR | `src/components/Navbar.tsx` (somente `navItems`) |
| MODIFICAR | `DESIGN.md`, `AGENTS.md` (exceção de largura) |
