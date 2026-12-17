export interface TotalAsset {
  code: string;
  category_name: string;
  percentual_objetivo: number;
  montante_objetivo: number;
  total_qtd: number;
  cotacao: number;
  total_aportado: number;
  percentual_aportado: number;
  montante_atual: number;
  percentual_montante_atual: number;
  lucro: number;
  percentual_lucro: number;
  montante_falta: number;
  percentual_falta: number;
  total_dividends: number | null;
  dividend_yield: number | null;
  primeiro_aporte: string | null;
  ultimo_aporte: string | null;
}

export interface TotalAssetWithInfo extends TotalAsset {
  info: string;
  weight: number;
}

export interface TotalCategoryTotals {
  totalAportado: number;
  totalAtual: number;
  totalPeso: number;
}

export interface TotalAssetsApiResponse {
  totals?: TotalAssetWithInfo[];
  category?: string;
  categoryTotals?: TotalCategoryTotals;
  error?: string;
}

export interface TotalAssetsUsApiResponse {
  totals?: TotalAssetWithInfo[];
  category?: string;
  categoryTotals?: TotalCategoryTotals;
  usdBrl?: number | null;
  error?: string;
}
