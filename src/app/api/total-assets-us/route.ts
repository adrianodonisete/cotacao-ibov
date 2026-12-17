import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";
import {
  isTotalAssetUsCategory,
  TOTAL_ASSET_US_CATEGORIES,
} from "@/lib/total-asset-us-categories";
import { normalizeTotalCategoryTotals } from "@/lib/total-assets";
import type {
  TotalAssetWithInfo,
  TotalAssetsUsApiResponse,
  TotalCategoryTotals,
} from "@/types/total-asset";

function toUsdBrl(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

export async function GET(
  request: NextRequest,
): Promise<NextResponse<TotalAssetsUsApiResponse>> {
  const category = request.nextUrl.searchParams.get("category")?.trim();

  if (!category) {
    return NextResponse.json(
      { error: 'Parâmetro "category" é obrigatório.' },
      { status: 400 },
    );
  }

  if (!isTotalAssetUsCategory(category)) {
    return NextResponse.json(
      { error: `Categoria inválida. Aceitas: ${TOTAL_ASSET_US_CATEGORIES.join(", ")}` },
      { status: 400 },
    );
  }

  const supabase = getSupabaseServer();

  const { data: cacheRows, error: cacheError } = await supabase
    .from("total_assets_cache")
    .select("*")
    .eq("category_name", category)
    .order("code", { ascending: true });

  if (cacheError) {
    return NextResponse.json({ error: cacheError.message }, { status: 500 });
  }

  const { data: categoryRow, error: categoryError } = await supabase
    .from("total_categories_cache")
    .select("total_assets_value_aported, total_assets_value_current, total_assets_weight")
    .eq("category", category)
    .maybeSingle();

  if (categoryError) {
    return NextResponse.json({ error: categoryError.message }, { status: 500 });
  }

  const { data: usdRow, error: usdError } = await supabase
    .from("cotacoes")
    .select("value")
    .eq("code", "USD_BRL")
    .maybeSingle();

  if (usdError) {
    return NextResponse.json({ error: usdError.message }, { status: 500 });
  }

  const categoryTotals = normalizeTotalCategoryTotals(categoryRow);
  const usdBrl = toUsdBrl(usdRow?.value);

  const rows = cacheRows ?? [];

  if (rows.length === 0) {
    return NextResponse.json({
      totals: [],
      category,
      categoryTotals: categoryTotals as TotalCategoryTotals,
      usdBrl,
    });
  }

  const codes = rows.map((r) => r.code);

  const { data: ativosRows, error: ativosError } = await supabase
    .from("ativos")
    .select("code, info, weight")
    .in("code", codes);

  if (ativosError) {
    return NextResponse.json({ error: ativosError.message }, { status: 500 });
  }

  const ativosByCode = new Map<string, { info: string; weight: number }>();
  for (const a of ativosRows ?? []) {
    ativosByCode.set(a.code, {
      info: a.info ?? "",
      weight: Number(a.weight ?? 0),
    });
  }

  const totals: TotalAssetWithInfo[] = rows.map((row) => {
    const ativo = ativosByCode.get(row.code);
    return {
      code: row.code,
      category_name: row.category_name,
      percentual_objetivo: Number(row.percentual_objetivo),
      montante_objetivo: Number(row.montante_objetivo),
      total_qtd: Number(row.total_qtd),
      cotacao: Number(row.cotacao),
      total_aportado: Number(row.total_aportado),
      percentual_aportado: Number(row.percentual_aportado),
      montante_atual: Number(row.montante_atual),
      percentual_montante_atual: Number(row.percentual_montante_atual),
      lucro: Number(row.lucro),
      percentual_lucro: Number(row.percentual_lucro),
      montante_falta: Number(row.montante_falta),
      percentual_falta: Number(row.percentual_falta),
      total_dividends: row.total_dividends != null ? Number(row.total_dividends) : null,
      dividend_yield: row.dividend_yield != null ? Number(row.dividend_yield) : null,
      primeiro_aporte: row.primeiro_aporte,
      ultimo_aporte: row.ultimo_aporte,
      info: ativo?.info ?? "",
      weight: ativo?.weight ?? 0,
    };
  });

  return NextResponse.json({
    totals,
    category,
    categoryTotals: categoryTotals as TotalCategoryTotals,
    usdBrl,
  });
}
